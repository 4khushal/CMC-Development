import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    // Fetch all dashboard data in parallel with optimized queries
    const [leadsResult, accountsResult, opportunitiesResult] = await Promise.all([
      // Leads query - only get counts and status
      supabase
        .from('Lead')
        .select('status, convertedToAccountId')
        .then(({ data, error }) => {
          if (error) throw error
          const leads = data || []
          return {
            total: leads.length,
            new: leads.filter(lead => lead.status === 'NEW').length,
            qualified: leads.filter(lead => lead.status === 'QUALIFIED').length,
            converted: leads.filter(lead => lead.convertedToAccountId).length
          }
        }),
      
      // Accounts query - only get counts and type
      supabase
        .from('Account')
        .select('type')
        .then(({ data, error }) => {
          if (error) throw error
          const accounts = data || []
          return {
            total: accounts.length,
            customers: accounts.filter(account => account.type === 'CUSTOMER').length,
            prospects: accounts.filter(account => account.type === 'PROSPECT').length,
            partners: accounts.filter(account => account.type === 'PARTNER').length
          }
        }),
      
      // Opportunities query - only get counts, stage, and amount
      supabase
        .from('Opportunity')
        .select('stage, amount')
        .then(({ data, error }) => {
          if (error) throw error
          const opportunities = data || []
          return {
            total: opportunities.length,
            totalValue: opportunities.reduce((sum, opp) => sum + (opp.amount || 0), 0),
            prospecting: opportunities.filter(opp => opp.stage === 'PROSPECTING').length,
            proposal: opportunities.filter(opp => opp.stage === 'PROPOSAL').length,
            closedWon: opportunities.filter(opp => opp.stage === 'CLOSED_WON').length,
            closedLost: opportunities.filter(opp => opp.stage === 'CLOSED_LOST').length
          }
        })
    ])

    return NextResponse.json({
      leads: leadsResult,
      accounts: accountsResult,
      opportunities: opportunitiesResult,
      lastUpdated: new Date().toISOString()
    })
  } catch (error) {
    logger.error({
      stage: 'API',
      userFriendly: 'Failed to fetch dashboard data',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: false
    })
    
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
