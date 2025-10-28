import { supabase } from './supabase'

/**
 * Database optimization utilities for better performance
 */

// Cache for frequently accessed data
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>()

// Cache TTL in milliseconds
const CACHE_TTL = {
  DASHBOARD: 2 * 60 * 1000, // 2 minutes
  LEADS: 30 * 1000, // 30 seconds
  ACCOUNTS: 60 * 1000, // 1 minute
  OPPORTUNITIES: 60 * 1000, // 1 minute
  QUOTES: 30 * 1000, // 30 seconds
}

/**
 * Get cached data or fetch from database
 */
async function getCachedData<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttl: number = 60 * 1000
): Promise<T> {
  const cached = cache.get(key)
  const now = Date.now()

  if (cached && (now - cached.timestamp) < cached.ttl) {
    return cached.data
  }

  const data = await fetchFn()
  cache.set(key, { data, timestamp: now, ttl })
  return data
}

/**
 * Invalidate cache entries
 */
export function invalidateCache(pattern?: string) {
  if (pattern) {
    for (const key of cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key)
      }
    }
  } else {
    cache.clear()
  }
}

/**
 * Optimized dashboard data fetching with caching
 */
export async function getOptimizedDashboardData() {
  return getCachedData('dashboard-data', async () => {
    const [leadsResult, accountsResult, opportunitiesResult] = await Promise.all([
      // Use more efficient queries with proper indexing
      supabase
        .from('Lead')
        .select('status, convertedToAccountId', { count: 'exact' })
        .then(({ data, error, count }) => {
          if (error) throw error
          const leads = data || []
          return {
            total: count || leads.length,
            new: leads.filter(lead => lead.status === 'NEW').length,
            qualified: leads.filter(lead => lead.status === 'QUALIFIED').length,
            converted: leads.filter(lead => lead.convertedToAccountId).length
          }
        }),
      
      supabase
        .from('Account')
        .select('type', { count: 'exact' })
        .then(({ data, error, count }) => {
          if (error) throw error
          const accounts = data || []
          return {
            total: count || accounts.length,
            customers: accounts.filter(account => account.type === 'CUSTOMER').length,
            prospects: accounts.filter(account => account.type === 'PROSPECT').length,
            partners: accounts.filter(account => account.type === 'PARTNER').length
          }
        }),
      
      supabase
        .from('Opportunity')
        .select('stage, amount', { count: 'exact' })
        .then(({ data, error, count }) => {
          if (error) throw error
          const opportunities = data || []
          return {
            total: count || opportunities.length,
            totalValue: opportunities.reduce((sum, opp) => sum + (opp.amount || 0), 0),
            prospecting: opportunities.filter(opp => opp.stage === 'PROSPECTING').length,
            proposal: opportunities.filter(opp => opp.stage === 'PROPOSAL').length,
            closedWon: opportunities.filter(opp => opp.stage === 'CLOSED_WON').length,
            closedLost: opportunities.filter(opp => opp.stage === 'CLOSED_LOST').length
          }
        })
    ])

    return {
      leads: leadsResult,
      accounts: accountsResult,
      opportunities: opportunitiesResult,
      lastUpdated: new Date().toISOString()
    }
  }, CACHE_TTL.DASHBOARD)
}

/**
 * Optimized leads fetching with pagination and caching
 */
export async function getOptimizedLeads(params: {
  search?: string
  status?: string
  brand?: string
  page?: number
  limit?: number
}) {
  const { search = '', status = '', brand = '', page = 1, limit = 50 } = params
  const cacheKey = `leads-${search}-${status}-${brand}-${page}-${limit}`

  return getCachedData(cacheKey, async () => {
    let query = supabase
      .from('Lead')
      .select('*', { count: 'exact' })
      .order('createdAt', { ascending: false })

    // Apply filters
    if (search) {
      query = query.or(`firstName.ilike.%${search}%,lastName.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`)
    }
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }
    if (brand && brand !== 'all') {
      query = query.eq('brand', brand)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: leads, error, count } = await query

    if (error) throw error

    return {
      leads: leads || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    }
  }, CACHE_TTL.LEADS)
}

/**
 * Optimized accounts fetching with pagination and caching
 */
export async function getOptimizedAccounts(params: {
  search?: string
  type?: string
  page?: number
  limit?: number
}) {
  const { search = '', type = '', page = 1, limit = 50 } = params
  const cacheKey = `accounts-${search}-${type}-${page}-${limit}`

  return getCachedData(cacheKey, async () => {
    let query = supabase
      .from('Account')
      .select('*', { count: 'exact' })
      .order('name', { ascending: true })

    // Apply filters
    if (search) {
      query = query.ilike('name', `%${search}%`)
    }
    if (type) {
      query = query.eq('type', type)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: accounts, error, count } = await query

    if (error) throw error

    return {
      accounts: accounts || [],
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    }
  }, CACHE_TTL.ACCOUNTS)
}

/**
 * Batch operations for better performance
 */
export class BatchOperations {
  private operations: Array<() => Promise<any>> = []

  add(operation: () => Promise<any>) {
    this.operations.push(operation)
  }

  async execute() {
    return Promise.all(this.operations.map(op => op()))
  }

  clear() {
    this.operations = []
  }
}

/**
 * Database connection pooling and optimization
 */
export const dbOptimizations = {
  // Connection settings
  connectionPool: {
    maxConnections: 20,
    minConnections: 5,
    connectionTimeout: 30000,
  },

  // Query optimization
  queryOptimization: {
    enableQueryCache: true,
    cacheSize: 1000,
    cacheTimeout: 300000, // 5 minutes
  },

  // Index recommendations
  recommendedIndexes: [
    'CREATE INDEX IF NOT EXISTS idx_lead_status ON "Lead" (status)',
    'CREATE INDEX IF NOT EXISTS idx_lead_created_at ON "Lead" (createdAt)',
    'CREATE INDEX IF NOT EXISTS idx_account_type ON "Account" (type)',
    'CREATE INDEX IF NOT EXISTS idx_opportunity_stage ON "Opportunity" (stage)',
    'CREATE INDEX IF NOT EXISTS idx_quote_status ON "Quote" (status)',
  ]
}
