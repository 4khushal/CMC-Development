import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { acumaticaClient } from '@/lib/acumatica'

// POST /api/quotes/[id]/sync - Sync quote to Acumatica
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const quoteId = params.id
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    console.log(`[QUOTE_SYNC] Starting sync for quote: ${quoteId}`)

    // Get quote from persistent mock store
    const quote = persistentMockStore.quotes.getById(quoteId)

    if (!quote) {
      console.error(`[QUOTE_SYNC] Quote not found: ${quoteId}`)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    // Get account information
    const account = persistentMockStore.accounts.getById(quote.accountId)
    if (!account) {
      console.error(`[QUOTE_SYNC] Account not found: ${quote.accountId}`)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Check if account has customer ID
    if (!account.customerId) {
      console.error(`[QUOTE_SYNC] Account has no customer ID: ${account.id}`)
      return NextResponse.json(
        { error: 'Account has no customer ID. Please sync account with Acumatica first.' },
        { status: 400 }
      )
    }

    console.log(`[QUOTE_SYNC] Found quote: ${quote.number}, Customer ID: ${account.customerId}`)

    // Update quote status to indicate sync attempt
    persistentMockStore.quotes.update(quoteId, {
      syncStatus: 'PENDING',
      acumaticaSyncError: 'Manual sync in progress...',
      updatedAt: new Date().toISOString()
    })

    // Create Acumatica payload using the correct format
    const acumaticaPayload = {
      header: {
        customerId: account.customerId,
        externalRef: quote.number,
        terms: quote.terms || 'N30',
        billTo: quote.billTo || {},
        shipTo: quote.shipTo || {},
        headerDiscountPct: quote.headerDiscountPct || 0,
        tax: quote.tax || 0,
        shipping: quote.shipping || 0
      },
      lines: quote.lineItems?.map((item: any) => ({
        itemId: item.productName || 'DEFAULT',
        description: item.description || item.productName || 'Product',
        qty: item.quantity || 1,
        uom: 'EA',
        unitPrice: item.unitPrice || 0,
        discountPct: item.discountPct || 0,
        customizations: null,
        brand: 'PU'
      })) || []
    }

    console.log(`[QUOTE_SYNC] Sending payload to Acumatica:`, acumaticaPayload)

    // Sync with Acumatica
    const acumaticaResponse = await acumaticaClient.createOrUpdateQuote(acumaticaPayload, true)

    if (acumaticaResponse.success) {
      // Update quote with success status
      persistentMockStore.quotes.update(quoteId, {
        acumaticaQuoteId: acumaticaResponse.id,
        syncStatus: 'SUCCESS',
        acumaticaSyncAt: new Date().toISOString(),
        acumaticaSyncError: null,
        updatedAt: new Date().toISOString()
      })

      console.log(`[QUOTE_SYNC] Successfully synced quote ${quote.number} to Acumatica`)

      return NextResponse.json({
        success: true,
        message: 'Quote synced successfully to Acumatica',
        acumaticaQuoteId: acumaticaResponse.id,
        quote: {
          id: quote.id,
          number: quote.number,
          name: quote.name,
          syncStatus: 'SUCCESS',
          acumaticaSyncAt: new Date().toISOString()
        }
      })
    } else {
      // Update quote with error status
      persistentMockStore.quotes.update(quoteId, {
        syncStatus: 'ERROR',
        acumaticaSyncError: acumaticaResponse.error || 'Unknown Acumatica error',
        updatedAt: new Date().toISOString()
      })

      console.error(`[QUOTE_SYNC] Failed to sync quote ${quote.number}:`, acumaticaResponse.error)

      return NextResponse.json({
        success: false,
        error: 'Failed to sync quote to Acumatica',
        details: acumaticaResponse.error,
        quote: {
          id: quote.id,
          number: quote.number,
          name: quote.name,
          syncStatus: 'ERROR',
          acumaticaSyncError: acumaticaResponse.error
        }
      }, { status: 500 })
    }

  } catch (error) {
    console.error(`[QUOTE_SYNC] Error syncing quote:`, error)
    
    // Update quote with error status if we have the quote ID
    if (params.id) {
      persistentMockStore.quotes.update(params.id, {
        syncStatus: 'ERROR',
        acumaticaSyncError: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date().toISOString()
      })
    }

    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}