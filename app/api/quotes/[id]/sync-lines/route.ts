import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// POST /api/quotes/[id]/sync-lines - Sync quote line items to Acumatica
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const quoteId = params.id
    const body = await req.json()
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    console.log(`[QUOTE_LINE_SYNC] Starting line sync for quote: ${quoteId}`)

    // Get quote from persistent mock store
    const quote = persistentMockStore.quotes.getById(quoteId)

    if (!quote) {
      console.error(`[QUOTE_LINE_SYNC] Quote not found: ${quoteId}`)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    // Get account information
    const account = persistentMockStore.accounts.getById(quote.accountId)
    if (!account) {
      console.error(`[QUOTE_LINE_SYNC] Account not found: ${quote.accountId}`)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Check if account has customer ID
    if (!account.customerId) {
      console.error(`[QUOTE_LINE_SYNC] Account has no customer ID: ${account.id}`)
      return NextResponse.json(
        { error: 'Account has no customer ID. Please sync account with Acumatica first.' },
        { status: 400 }
      )
    }

    // Get the quote number from Acumatica or use the local quote number
    const acumaticaQuoteNumber = quote.acumaticaQuoteId || quote.number

    console.log(`[QUOTE_LINE_SYNC] Found quote: ${quote.number}, Customer ID: ${account.customerId}, Acumatica Quote: ${acumaticaQuoteNumber}`)

    // Get line items from the request body or from the quote
    const lineItems = body.lineItems || quote.lineItems || []

    if (!lineItems || lineItems.length === 0) {
      return NextResponse.json(
        { error: 'No line items found to sync' },
        { status: 400 }
      )
    }

    // Create bulletproof Acumatica payload with ALL required fields
    const acumaticaPayload = {
      OrderNbr: { value: acumaticaQuoteNumber },
      CustomerID: { value: account.customerId },
      OrderType: { value: 'QT' },
      IsSpecialOrder: { value: false }, // Required field
      Approved: { value: false }, // Required field
      BillToAddressOverride: { value: false }, // Set to false to avoid address validation
      BillToContactOverride: { value: false }, // Set to false to avoid contact validation
      CurrencyID: { value: 'USD' }, // Required field
      TaxZone: { value: 'CA-TAX' }, // Required field
      CuryOpenTaxTotal: { value: 0.00 }, // Required field
      TaxTotal: { value: 0.00 }, // Required field
      ControlTotal: { value: lineItems.reduce((sum, item) => sum + (item.lineTotal || (item.unitPrice * item.quantity * (1 - (item.discountPct || 0) / 100))), 0) }, // Required field
      Details: lineItems.map((item: any, index: number) => ({
        id: null, // null for insert (new line item)
        note: { value: item.note || item.description || '' },
        ExpirationDate: { value: quote.expirationDate ? new Date(quote.expirationDate).toISOString().split('T')[0] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
        OrderType: { value: 'QT' },
        Amount: { value: item.lineTotal || (item.unitPrice * item.quantity * (1 - (item.discountPct || 0) / 100)) },
        Branch: { value: item.branch || 'West' },
        Commissionable: { value: item.commissionable !== false },
        DiscountedUnitPrice: { value: item.unitPrice * (1 - (item.discountPct || 0) / 100) },
        DiscountPercent: { value: item.discountPct || 0 },
        InventoryID: { value: item.inventoryId || item.productSku || item.productName || 'DEFAULT' },
        LineDescription: { value: item.description || item.productName || 'Product' },
        SalesforceId: { value: item.id || `product_${Date.now()}_${index}` },
        OrderQty: { value: item.quantity || 1 },
        UOM: { value: item.uom || 'EA' }, // Required for unit conversion
        SalespersonID: { value: item.salespersonId || 'CMC-BM' },
        UnitCost: { value: item.unitCost || item.unitPrice * 0.6 },
        UnitPrice: { value: item.unitPrice },
        CustomerOrderNbr: { value: item.customerOrderNbr || `PO-${quote.number}` },
        SchedOrderDate: { value: item.schedOrderDate || new Date().toISOString().split('T')[0] },
        ShipToLocation: { value: item.shipToLocation || 'CA' },
        TaxZone: { value: item.taxZone || 'CA-TAX' },
        ManualPrice: { value: item.manualPrice !== false },
        TaxCategory: { value: item.taxCategory || 'TAXABLE' },
        TaxAmount: { value: 0.00 },
        IsSpecialOrder: { value: false } // Required at line level to prevent validation errors
      }))
    }

    console.log(`[QUOTE_LINE_SYNC] Sending payload to Acumatica:`, JSON.stringify(acumaticaPayload, null, 2))

    // Sync with Acumatica using Default endpoint for better validation handling
    const acumaticaResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', acumaticaPayload)

    if (acumaticaResponse.OrderNbr || acumaticaResponse.QuoteNbr) {
      // Update quote with success status
      const returnedQuoteNumber = acumaticaResponse.OrderNbr || acumaticaResponse.QuoteNbr || acumaticaQuoteNumber
      persistentMockStore.quotes.update(quoteId, {
        syncStatus: 'SUCCESS',
        acumaticaSyncError: null,
        acumaticaQuoteId: returnedQuoteNumber,
        updatedAt: new Date().toISOString()
      })

      logger.info('Quote line items synced successfully to Acumatica', { 
        quoteId,
        acumaticaQuoteId: returnedQuoteNumber,
        lineItemCount: lineItems.length
      })

      return NextResponse.json({
        success: true,
        message: `Successfully synced ${lineItems.length} line item(s) to Acumatica`,
        acumaticaQuoteId: returnedQuoteNumber,
        lineItemCount: lineItems.length,
        details: acumaticaResponse
      })
    } else {
      // Update quote with error status
      persistentMockStore.quotes.update(quoteId, {
        syncStatus: 'ERROR',
        acumaticaSyncError: 'Line sync failed - no quote number returned',
        updatedAt: new Date().toISOString()
      })

      logger.error('Quote line items sync failed', { 
        quoteId,
        response: acumaticaResponse,
        lineItemCount: lineItems.length
      })

      return NextResponse.json({
        success: false,
        error: 'Failed to sync line items to Acumatica - no quote number returned',
        details: acumaticaResponse
      }, { status: 500 })
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[QUOTE_LINE_SYNC] Error syncing line items:`, error)

    logger.error('Quote line items sync error', { 
      quoteId: params.id,
      error: errorMessage
    })

    return NextResponse.json({
      success: false,
      error: `Failed to sync line items: ${errorMessage}`
    }, { status: 500 })
  }
}
