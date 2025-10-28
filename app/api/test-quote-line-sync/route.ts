import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// POST /api/test-quote-line-sync - Test quote line item sync with provided JSON
export async function POST(req: NextRequest) {
  try {
    console.log('[TEST_LINE_SYNC] Starting test with provided JSON format')

    // Step 1: Create a new quote first (without line items) with tax fields
    const quotePayload = {
      "CustomerID": { "value": "1133961" },
      "OrderType": { "value": "QT" },
      "IsSpecialOrder": { "value": false },
      "Approved": { "value": false },
      "BillToAddressOverride": { "value": true },
      "BillToContactOverride": { "value": true },
      "CurrencyID": { "value": "USD" },
      "TaxZone": { "value": "AVALARA" },
      "CuryOpenTaxTotal": { "value": 0.00 },
      "TaxTotal": { "value": 0.00 },
      "ControlTotal": { "value": 0.00 }
    }

    console.log('[TEST_LINE_SYNC] Step 1: Creating quote first...')
    const quoteResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    
    if (!quoteResponse.OrderNbr) {
      return NextResponse.json({
        success: false,
        error: 'Failed to create quote',
        details: quoteResponse
      }, { status: 500 })
    }

    const createdQuoteNumber = quoteResponse.OrderNbr
    console.log('[TEST_LINE_SYNC] Step 1 successful, quote created:', createdQuoteNumber)

    // Step 2: Add line items to the created quote
    const lineItemPayload = {
      "OrderNbr": { "value": createdQuoteNumber },
      "CustomerID": { "value": "1133961" },
      "OrderType": { "value": "QT" },
      "Details": [
        {
          "id": null,
          "OrderType": { "value": "QT" },
          "InventoryID": { "value": "PROD-001" },
          "LineDescription": { "value": "Widget Model X" },
          "LineNbr": { "value": 1 },
          "OrderQty": { "value": 3 },
          "UnitPrice": { "value": 500.00 },
          "UOM": { "value": "EA" },
          "Branch": { "value": "PU" },
          "Commissionable": { "value": true },
          "ManualPrice": { "value": true },
          "DiscountPercent": { "value": 10.0 },
          "DiscountedUnitPrice": { "value": 450.00 },
          "Amount": { "value": 1500.00 },
          "note": { "value": "Special instructions for this line item" },
          "CustomerOrderNbr": { "value": "PO-789" },
          "SchedOrderDate": { "value": "2024-10-15" },
          "ShipToLocation": { "value": "CA" },
          "TaxZone": { "value": "AVALARA" },
          "SalespersonID": { "value": "CMC-BM" },
          "UnitCost": { "value": 500.00 },
          "SalesforceId": { "value": "product_1761546881182_4xmmwq" }
        }
      ]
    }

    console.log('[TEST_LINE_SYNC] Step 2: Adding line items to quote:', JSON.stringify(lineItemPayload, null, 2))

    // Sync with Acumatica using the Default endpoint
    const lineItemResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', lineItemPayload)

    console.log('[TEST_LINE_SYNC] Line item response:', lineItemResponse)

    if (lineItemResponse.OrderNbr || lineItemResponse.QuoteNbr) {
      return NextResponse.json({
        success: true,
        message: 'Test quote line sync successful!',
        quoteNumber: createdQuoteNumber,
        lineItemCount: 1,
        quoteResponse: quoteResponse,
        lineItemResponse: lineItemResponse
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Quote created but line items failed to sync',
        quoteNumber: createdQuoteNumber,
        details: lineItemResponse
      }, { status: 500 })
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[TEST_LINE_SYNC] Error:', error)

    return NextResponse.json({
      success: false,
      error: `Test sync failed: ${errorMessage}`,
      details: error
    }, { status: 500 })
  }
}
