import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { CustomerSyncService } from '@/lib/customer-sync'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const { accountId } = await request.json()

    if (!accountId) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    // Get the account from Supabase
    const { data: account, error: fetchError } = await supabase
      .from('Account')
      .select('*')
      .eq('id', accountId)
      .single()

    if (fetchError || !account) {
      logger.error('Account not found for sync', { 
        accountId, 
        error: fetchError?.message 
      })
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    logger.info('Starting manual Acumatica sync', { 
      accountId: account.id,
      name: account.name
    })

    // Update account status to syncing
    await supabase
      .from('Account')
      .update({
        acumaticaStatus: 'SYNCING',
        acumaticaSyncError: null,
        updatedAt: new Date().toISOString()
      })
      .eq('id', accountId)

    try {
      // Attempt to sync with Acumatica
      const syncResult = await CustomerSyncService.syncAccountToAcumatica(account)

      if (syncResult && syncResult.customerId) {
        // Update account with successful sync
        const { error: updateError } = await supabase
          .from('Account')
          .update({
            acumaticaStatus: 'SYNCED',
            acumaticaSyncAt: new Date().toISOString(),
            acumaticaId: syncResult.acumaticaId,
            customerId: syncResult.customerId,
            acumaticaSyncError: null,
            updatedAt: new Date().toISOString()
          })
          .eq('id', accountId)

        if (updateError) {
          logger.error('Error updating account after successful sync', { 
            accountId, 
            error: updateError.message 
          })
        }

        logger.info('Manual Acumatica sync successful', { 
          accountId: account.id,
          customerId: syncResult.customerId
        })

        return NextResponse.json({
          success: true,
          message: 'Account synced successfully to Acumatica',
          customerId: syncResult.customerId,
          acumaticaId: syncResult.acumaticaId
        })
      } else {
        throw new Error('No customer ID returned from Acumatica sync')
      }
    } catch (syncError) {
      const errorMessage = syncError instanceof Error ? syncError.message : 'Unknown sync error'
      
      // Update account with error status
      await supabase
        .from('Account')
        .update({
          acumaticaStatus: 'ERROR',
          acumaticaSyncError: errorMessage,
          updatedAt: new Date().toISOString()
        })
        .eq('id', accountId)

      logger.error('Manual Acumatica sync failed', { 
        accountId: account.id,
        error: errorMessage
      })

      return NextResponse.json({
        success: false,
        error: errorMessage,
        message: 'Failed to sync account to Acumatica'
      }, { status: 500 })
    }

  } catch (error) {
    logger.error('Error in manual Acumatica sync endpoint', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    })

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const accountId = searchParams.get('accountId')

    if (!accountId) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    // Get the account from Supabase
    const { data: account, error: fetchError } = await supabase
      .from('Account')
      .select('*')
      .eq('id', accountId)
      .single()

    if (fetchError || !account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      accountId: account.id,
      name: account.name,
      acumaticaStatus: account.acumaticaStatus,
      customerId: account.customerId,
      acumaticaId: account.acumaticaId,
      acumaticaSyncAt: account.acumaticaSyncAt,
      acumaticaSyncError: account.acumaticaSyncError
    })

  } catch (error) {
    logger.error('Error getting account sync status', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    })

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
