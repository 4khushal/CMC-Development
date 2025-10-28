import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'

// POST /api/test-quote-line-simple - Simple test for syncing line item to existing quote
export async function POST(req: NextRequest) {
  try {
    console.log('[SIMPLE_QUOTE_LINE] Starting simple quote line sync test')

    // Use the existing quote QT690055
    const existingQuoteNumber = "QT690055"
    const customerId = "1133961"
    
    // Minimal payload - only the essential fields for line item sync
    const lineItemPayload = {
      "OrderNbr": { "value": existingQuoteNumber },
      "CustomerID": { "value": customerId },
      "OrderType": { "value": "QT" },
      "IsSpecialOrder": { "value": false }, // Required field
      "Details": [
        {
          "id": null, // null for insert (new line item)
          "note": { "value": "Test line item sync - " + new Date().toISOString() },
          "ExpirationDate": { "value": "2024-12-31" },
          "OrderType": { "value": "QT" },
          "Amount": { "value": 500.00 },
          "Branch": { "value": "West" },
          "Commissionable": { "value": true },
          "DiscountedUnitPrice": { "value": 500.00 },
          "DiscountPercent": { "value": 0.0 },
          "InventoryID": { "value": "TEST-SYNC-001" },
          "LineDescription": { "value": "Test Product for Quote Line Sync" },
          "SalesforceId": { "value": "test_sync_" + Date.now() },
          "OrderQty": { "value": 1 },
          "UOM": { "value": "EA" },
          "SalespersonID": { "value": "CMC-BM" },
          "UnitCost": { "value": 300.00 },
          "UnitPrice": { "value": 500.00 },
          "CustomerOrderNbr": { "value": "PO-TEST-SYNC" },
          "SchedOrderDate": { "value": "2024-10-28" },
          "ShipToLocation": { "value": "CA" },
          "TaxZone": { "value": "CA-TAX" },
          "ManualPrice": { "value": true }
        }
      ]
    }

    console.log('[SIMPLE_QUOTE_LINE] Sending payload to Acumatica:', JSON.stringify(lineItemPayload, null, 2))

    // Use direct makeRequest to avoid header validation issues
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', lineItemPayload)

    console.log('[SIMPLE_QUOTE_LINE] Acumatica response:', response)

    if (response.OrderNbr || response.QuoteNbr) {
      return NextResponse.json({
        success: true,
        message: 'Quote line item sync successful!',
        quoteNumber: existingQuoteNumber,
        customerId: customerId,
        lineItemCount: 1,
        response: response
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Line item sync failed - no quote number returned',
        details: response
      }, { status: 500 })
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[SIMPLE_QUOTE_LINE] Error:', error)

    return NextResponse.json({
      success: false,
      error: `Quote line sync failed: ${errorMessage}`,
      details: error
    }, { status: 500 })
  }
}
