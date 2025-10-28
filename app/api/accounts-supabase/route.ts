import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { CustomerSyncService } from '@/lib/customer-sync'

// Generate unique account ID
function generateAccountId(): string {
  return `acc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// GET /api/accounts-supabase - List accounts from persistent mock store
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || ''

    let filteredAccounts = [...persistentMockStore.accounts.getAll()]

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase()
      filteredAccounts = filteredAccounts.filter(account => 
        account.name.toLowerCase().includes(searchLower) ||
        account.website?.toLowerCase().includes(searchLower) ||
        account.customerId?.toLowerCase().includes(searchLower)
      )
    }

    if (type) {
      filteredAccounts = filteredAccounts.filter(account => account.industry === type)
    }

    // Apply pagination
    const total = filteredAccounts.length
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedAccounts = filteredAccounts.slice(startIndex, endIndex)

    return NextResponse.json({
      accounts: paginatedAccounts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60', // Cache for 1 minute
      }
    })
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch accounts' },
      { status: 500 }
    )
  }
}

// POST /api/accounts-supabase - Create account using persistent mock store with Acumatica sync
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Creating account in mock store:', { 
      name: body.name,
      type: body.type
    })
    
    // Validate required fields
    if (!body.name) {
      return NextResponse.json(
        { error: 'Account name is required' },
        { status: 400 }
      )
    }

    // Generate unique ID
    const accountId = generateAccountId()
    
    // Prepare account data
    const accountData = {
      id: accountId,
      name: body.name,
      type: body.type || 'CUSTOMER',
      email: body.email || null,
      phone: body.phone || null,
      website: body.website || null,
      // Legacy address fields (for backward compatibility)
      address: body.billingAddress?.street || body.address || null,
      city: body.billingAddress?.city || body.city || null,
      state: body.billingAddress?.state || body.state || null,
      zipCode: body.billingAddress?.zipCode || body.zipCode || null,
      country: body.billingAddress?.country || body.country || null,
      // New structured address fields
      billingAddress: body.billingAddress || null,
      shippingAddress: body.shippingAddress || null,
      industry: body.industry || null,
      annualRevenue: body.annualRevenue || null,
      employeeCount: body.employeeCount || null,
      description: body.description || null,
      assignedTo: body.assignedTo || null,
      branch: body.branch || body.primaryBrand || 'PU',
      taxZone: body.taxZone || 'AVALARA',
      taxRegistrationId: body.taxRegistrationId || null,
      // Acumatica fields
      customerId: null, // Will be set after sync
      acumaticaId: null, // Will be set after sync
      acumaticaStatus: 'PENDING',
      acumaticaSyncAt: null,
      acumaticaSyncError: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Add account to persistent mock store
    const newAccount = persistentMockStore.accounts.add(accountData)
    
    if (!newAccount) {
      console.error('Failed to create account in mock store')
      return NextResponse.json(
        { error: 'Failed to create account' },
        { status: 500 }
      )
    }

    console.log('Account created successfully in mock store:', { 
      accountId: newAccount.id,
      name: newAccount.name
    })

    // Attempt Acumatica sync
    let acumaticaResult = null
    let acumaticaError = null

    try {
      console.log('Attempting Acumatica sync', { 
        accountId: newAccount.id,
        name: newAccount.name
      })

      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(newAccount)

      if (acumaticaResult && acumaticaResult.success) {
        console.log('Account synced successfully to Acumatica', { 
          accountId: newAccount.id,
          customerId: acumaticaResult.customerId
        })

        // Update account with Acumatica sync results
        const updatedAccount = persistentMockStore.accounts.update(newAccount.id, {
          acumaticaStatus: 'SYNCED',
          acumaticaSyncAt: new Date().toISOString(),
          acumaticaId: acumaticaResult.acumaticaId,
          customerId: acumaticaResult.customerId,
          acumaticaSyncError: null,
          updatedAt: new Date().toISOString()
        })

        if (updatedAccount) {
          newAccount.acumaticaStatus = 'SYNCED'
          newAccount.acumaticaSyncAt = new Date().toISOString()
          newAccount.acumaticaId = acumaticaResult.acumaticaId
          newAccount.customerId = acumaticaResult.customerId
          newAccount.acumaticaSyncError = null
        }
      } else {
        throw new Error('Acumatica sync failed - no success response')
      }
    } catch (syncError) {
      acumaticaError = syncError instanceof Error ? syncError.message : 'Unknown Acumatica error'
      
      console.error('Acumatica sync failed', { 
        accountId: newAccount.id,
        error: acumaticaError
      })

      // Update account with error status
      const updatedAccount = persistentMockStore.accounts.update(newAccount.id, {
        acumaticaStatus: 'ERROR',
        acumaticaSyncError: acumaticaError,
        updatedAt: new Date().toISOString()
      })

      if (updatedAccount) {
        newAccount.acumaticaStatus = 'ERROR'
        newAccount.acumaticaSyncError = acumaticaError
      }
    }

    // Return response with account and Acumatica sync results
    return NextResponse.json({
      account: newAccount,
      message: 'Account created successfully',
      acumatica: {
        success: acumaticaResult?.success || false,
        error: acumaticaError,
        customerId: acumaticaResult?.customerId || null,
        acumaticaId: acumaticaResult?.acumaticaId || null,
        message: acumaticaResult?.message || acumaticaError
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating account:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json(
      { error: 'Failed to create account', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}