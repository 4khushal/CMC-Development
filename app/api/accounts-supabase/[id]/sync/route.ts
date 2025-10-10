import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { CustomerSyncService } from '@/lib/customer-sync'

// POST /api/accounts-supabase/[id]/sync - Sync account to Acumatica
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id

    if (!accountId) {
      return NextResponse.json({ error: 'Account ID is required' }, { status: 400 })
    }

    console.log('Syncing account to Acumatica:', { accountId })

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

    console.log('Account found:', { id: account.id, name: account.name, customerId: account.customerId })

    // Sync account to Acumatica
    let acumaticaResult = null
    let acumaticaError = null

    try {
      console.log('Calling CustomerSyncService.syncAccountToAcumatica...')
      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(account)
      console.log('Acumatica sync result:', acumaticaResult)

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
