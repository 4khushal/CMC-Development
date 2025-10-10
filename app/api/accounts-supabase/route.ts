import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'
import { CustomerSyncService } from '@/lib/customer-sync'

// GET /api/accounts-supabase - List accounts from Supabase
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || ''

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.name = { ilike: `%${search}%` }
    }

    if (type) {
      where.type = type
    }

    // Get accounts with pagination
    const { data: accounts, error, count } = await supabase
      .from('Account')
      .select('*', { count: 'exact' })
      .match(where)
      .order('name', { ascending: true })
      .range((page - 1) * limit, page * limit - 1)

    if (error) {
      logger.error({
        stage: 'API',
        userFriendly: 'Failed to fetch accounts from Supabase',
        raw: error instanceof Error ? error.message : 'Unknown error',
        retryable: false
      })
      return NextResponse.json(
        { error: 'Failed to fetch accounts' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      accounts: accounts || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    logger.error({
      stage: 'API',
      userFriendly: 'Failed to fetch accounts from Supabase',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: false
    })
    return NextResponse.json(
      { error: 'Failed to fetch accounts' },
      { status: 500 }
    )
  }
}

// POST /api/accounts-supabase - Create account in Supabase
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Creating account in Supabase', { 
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
    const accountId = `acc-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    
    // Prepare account data
    const accountData = {
      id: accountId,
      name: body.name,
      type: body.type || 'CUSTOMER',
      email: body.email || null,
      phone: body.phone || null,
      website: body.website || null,
      address: body.address || null,
      city: body.city || null,
      state: body.state || null,
      zipCode: body.zipCode || null,
      country: body.country || null,
      industry: body.industry || null,
      annualRevenue: body.annualRevenue || null,
      employeeCount: body.employeeCount || null,
      description: body.description || null,
      assignedTo: body.assignedTo || null,
      primaryBrand: body.primaryBrand || 'PU',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Insert account into Supabase
    const { data: newAccount, error: accountError } = await supabase
      .from('Account')
      .insert([accountData])
      .select('*')
      .single()

    if (accountError) {
      logger.error({
        stage: 'API',
        userFriendly: 'Failed to create account in Supabase',
        raw: accountError instanceof Error ? accountError.message : 'Unknown error',
        retryable: false
      })
      return NextResponse.json(
        { error: 'Failed to create account', details: accountError.message },
        { status: 500 }
      )
    }

    logger.info('Account created successfully in Supabase', { 
      accountId: newAccount.id,
      name: newAccount.name
    })

    // Automatically sync account to Acumatica
    let acumaticaResult = null
    let acumaticaError = null

    try {
      logger.info('Auto-syncing new account to Acumatica', { 
        accountId: newAccount.id,
        name: newAccount.name
      })

      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(newAccount)

      if (acumaticaResult && acumaticaResult.customerId) {
        logger.info('Account auto-synced successfully to Acumatica', { 
          accountId: newAccount.id,
          customerId: acumaticaResult.customerId
        })

        // Update account with Acumatica sync status and customer ID
        const { error: syncUpdateError } = await supabase
          .from('Account')
          .update({
            acumaticaStatus: 'SYNCED',
            acumaticaSyncAt: new Date().toISOString(),
            acumaticaId: acumaticaResult.acumaticaId,
            customerId: acumaticaResult.customerId,
            updatedAt: new Date().toISOString()
          })
          .eq('id', newAccount.id)

        if (syncUpdateError) {
          logger.error({
            stage: 'API',
            userFriendly: 'Error updating account sync status after auto-sync',
            raw: syncUpdateError instanceof Error ? syncUpdateError.message : 'Unknown error',
            retryable: false,
            relatedId: newAccount.id
          })
        } else {
          // Update the newAccount object with sync results
          newAccount.acumaticaStatus = 'SYNCED'
          newAccount.acumaticaSyncAt = new Date().toISOString()
          newAccount.acumaticaId = acumaticaResult.acumaticaId
          newAccount.customerId = acumaticaResult.customerId
        }

      } else {
        throw new Error('Failed to auto-sync account to Acumatica - no CustomerID returned')
      }

    } catch (acumaticaErr) {
      logger.error({
        stage: 'API',
        userFriendly: 'Error auto-syncing account to Acumatica',
        raw: acumaticaErr instanceof Error ? acumaticaErr.message : 'Unknown error',
        retryable: true,
        relatedId: newAccount.id
      })
      acumaticaError = acumaticaErr instanceof Error ? acumaticaErr.message : 'Unknown Acumatica error'

      // Update account with error status
      await supabase
        .from('Account')
        .update({
          acumaticaStatus: 'ERROR',
          acumaticaSyncError: acumaticaError,
          updatedAt: new Date().toISOString()
        })
        .eq('id', newAccount.id)

      // Update the newAccount object with error status
      newAccount.acumaticaStatus = 'ERROR'
      newAccount.acumaticaSyncError = acumaticaError
    }

    return NextResponse.json({
      account: newAccount,
      message: 'Account created successfully',
      acumatica: {
        success: acumaticaResult && acumaticaResult.customerId,
        error: acumaticaError,
        customerId: acumaticaResult?.customerId || null,
        acumaticaId: acumaticaResult?.acumaticaId || null
      }
    }, { status: 201 })
  } catch (error) {
    logger.error({
      stage: 'API',
      userFriendly: 'Error creating account in Supabase',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: false
    })
    return NextResponse.json(
      { error: 'Failed to create account', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}