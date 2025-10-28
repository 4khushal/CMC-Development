import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { AcumaticaClient } from '@/lib/acumatica'

export async function POST(req: NextRequest) {
  try {
    const { quoteId } = await req.json()
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    console.log(`[SYNC_RETRY] Retrying sync for quote: ${quoteId}`)

    // Fetch the quote from Supabase
    const { data: quote, error: quoteError } = await supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type,
            customerIdAcu,
            acumaticaStatus
          )
        )
      `)
      .eq('id', quoteId)
      .single()

    if (quoteError || !quote) {
      console.error(`[SYNC_RETRY] Quote not found:`, quoteError)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    console.log(`[SYNC_RETRY] Found quote: ${quote.number}, Customer ID: ${quote.customerIdAcu}`)

    // Try to sync with Acumatica using the client directly
    const acumaticaClient = new AcumaticaClient()
    const acumaticaResponse = await acumaticaClient.createOrUpdateQuote(quote)

    if (acumaticaResponse.success) {
      // Update quote with success status
      await supabase
        .from('Quote')
        .update({
          acumaticaQuoteId: acumaticaResponse.id,
          syncStatus: 'SUCCESS',
          acumaticaSyncAt: new Date().toISOString(),
          acumaticaSyncError: null,
          updatedAt: new Date().toISOString()
        })
        .eq('id', quoteId)

      console.log(`[SYNC_RETRY] Quote ${quote.number} synced successfully to Acumatica!`)
      
      return NextResponse.json({
        success: true,
        message: `Quote ${quote.number} synced successfully to Acumatica`,
        acumaticaQuoteId: acumaticaResponse.id
      })
    } else {
      // Update quote with error status
      await supabase
        .from('Quote')
        .update({
          syncStatus: 'ERROR',
          acumaticaSyncError: acumaticaResponse.error,
          updatedAt: new Date().toISOString()
        })
        .eq('id', quoteId)

      console.error(`[SYNC_RETRY] Failed to sync quote ${quote.number}:`, acumaticaResponse.error)
      
      return NextResponse.json({
        success: false,
        error: acumaticaResponse.error,
        message: `Failed to sync quote ${quote.number} to Acumatica`
      }, { status: 500 })
    }

  } catch (error) {
    console.error(`[SYNC_RETRY] Error during sync retry:`, error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error during sync retry',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
