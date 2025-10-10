import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { CustomerSyncService } from '@/lib/customer-sync'

// GET /api/accounts-supabase/[id] - Get account by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id

    if (!accountId) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    const { data: account, error } = await supabase
      .from('Account')
      .select('*')
      .eq('id', accountId)
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    // Map the data to include proper counts and handle null arrays
    const mappedAccount = {
      ...account,
      primaryBrand: account.primaryBrand || null, // Use actual value from database
      contacts: [], // No relationship queries for now
      opportunities: [], // No relationship queries for now
      orders: [], // No orders table in current schema
      _count: {
        contacts: 0, // No relationship queries for now
        opportunities: 0, // No relationship queries for now
        orders: 0 // No orders in current schema
      }
    }

    return NextResponse.json({ account: mappedAccount })
  } catch (error) {
    console.error('Error fetching account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/accounts-supabase/[id] - Update existing account
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id

    if (!accountId) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    let body
    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }
    console.log('Updating account:', { accountId, body })

    // Prepare account data, only including fields that exist in the schema
    const updateData = {
      name: body.name,
      type: body.type,
      website: body.website || null,
      email: body.email || null,
      phone: body.phone || null,
      address: body.address || null,
      city: body.city || null,
      state: body.state || null,
      zipCode: body.zipCode || null,
      country: body.country || null,
      industry: body.industry || null,
      annualRevenue: body.annualRevenue || null,
      employeeCount: body.employeeCount || null,
      description: body.description || null,
      taxZone: body.taxZone || 'AVALARA',
      taxRegistrationId: body.taxRegistrationId || null,
      primaryBrand: body.primaryBrand || null,
      updatedAt: new Date().toISOString()
    }
    
    // Update account in local database
    const { data: account, error: updateError } = await supabase
      .from('Account')
      .update(updateData)
      .eq('id', accountId)
      .select()
      .single()

    if (updateError) {
      console.error('Supabase error:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Update customer in Acumatica if account has a customerId
    let acumaticaResult = null
    let acumaticaError = null

    if (account.customerId) {
      try {
        console.log('Updating customer in Acumatica...', { accountId: account.id, customerId: account.customerId })

        acumaticaResult = await CustomerSyncService.updateAccountInAcumatica(account)

        if (acumaticaResult && acumaticaResult.customerId) {
          console.log('Customer updated successfully in Acumatica:', acumaticaResult.customerId)

          // Update account with Acumatica sync status
          const { error: syncUpdateError } = await supabase
            .from('Account')
            .update({
              acumaticaStatus: 'SYNCED',
              acumaticaSyncAt: new Date().toISOString(),
              acumaticaId: acumaticaResult.acumaticaId,
              customerId: acumaticaResult.customerId, // Update with Acumatica Customer ID
              updatedAt: new Date().toISOString()
            })
            .eq('id', account.id)

          if (syncUpdateError) {
            console.error('Error updating account sync status:', syncUpdateError)
          }
        } else {
          throw new Error('Failed to update customer in Acumatica - no CustomerID returned')
        }

      } catch (acumaticaErr) {
        console.error('Error updating customer in Acumatica:', acumaticaErr)
        acumaticaError = acumaticaErr instanceof Error ? acumaticaErr.message : 'Unknown Acumatica error'

        // Update account with error status
        await supabase
          .from('Account')
          .update({
            acumaticaStatus: 'ERROR',
            acumaticaSyncError: acumaticaError,
            updatedAt: new Date().toISOString()
          })
          .eq('id', account.id)
      }
    } else {
      console.log('No customerId found, skipping Acumatica update')
    }

    // Return response with both local and Acumatica results
    return NextResponse.json({
      account,
      acumatica: {
        success: acumaticaResult && acumaticaResult.customerId,
        error: acumaticaError,
        customerId: acumaticaResult?.customerId || account.customerId,
        acumaticaId: acumaticaResult?.acumaticaId || account.acumaticaId
      }
    }, { status: 200 })

  } catch (error) {
    console.error('Error updating account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/accounts-supabase/[id]/sync - Sync account to Acumatica
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id

    if (!accountId) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    // Get the account from database
    const { data: account, error: fetchError } = await supabase
      .from('Account')
      .select('*')
      .eq('id', accountId)
      .single()

    if (fetchError) {
      console.error('Supabase error:', fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    console.log('Syncing account to Acumatica:', { accountId: account.id, name: account.name })

    // Sync account to Acumatica
    let acumaticaResult = null
    let acumaticaError = null

    try {
      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(account)

      if (acumaticaResult && acumaticaResult.customerId) {
        console.log('Account synced successfully to Acumatica:', acumaticaResult.customerId)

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
          .eq('id', account.id)

        if (syncUpdateError) {
          console.error('Error updating account sync status:', syncUpdateError)
          return NextResponse.json({ 
            error: 'Account synced to Acumatica but failed to update local record',
            details: syncUpdateError.message 
          }, { status: 500 })
        }

        return NextResponse.json({
          success: true,
          message: 'Account synced successfully to Acumatica',
          account: {
            id: account.id,
            name: account.name,
            customerId: acumaticaResult.customerId,
            acumaticaId: acumaticaResult.acumaticaId,
            acumaticaStatus: 'SYNCED'
          },
          acumatica: acumaticaResult
        })

      } else {
        throw new Error('Failed to sync account to Acumatica - no CustomerID returned')
      }

    } catch (acumaticaErr) {
      console.error('Error syncing account to Acumatica:', acumaticaErr)
      acumaticaError = acumaticaErr instanceof Error ? acumaticaErr.message : 'Unknown Acumatica error'

      // Update account with error status
      await supabase
        .from('Account')
        .update({
          acumaticaStatus: 'ERROR',
          acumaticaSyncError: acumaticaError,
          updatedAt: new Date().toISOString()
        })
        .eq('id', account.id)

      return NextResponse.json({
        success: false,
        error: 'Failed to sync account to Acumatica',
        details: acumaticaError,
        account: {
          id: account.id,
          name: account.name,
          acumaticaStatus: 'ERROR',
          acumaticaSyncError: acumaticaError
        }
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error syncing account:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}