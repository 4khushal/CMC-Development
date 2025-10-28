import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'

// POST /api/test-simple-line-sync - Simple test for quote line item sync
export async function POST(req: NextRequest) {
  try {
    console.log('[SIMPLE_LINE_SYNC] Starting simple line item sync test')

    // Use an existing quote number from Acumatica
    const existingQuoteNumber = "QT690055"
    
    // Minimal payload - only line items, no header fields
    const lineItemPayload = {
      "OrderNbr": { "value": existingQuoteNumber },
      "CustomerID": { "value": "1133961" },
      "OrderType": { "value": "QT" },
      "Details": [
        {
          "id": null, // null for insert (new line item)
          "note": { "value": "Test line item from simple sync" },
          "ExpirationDate": { "value": "2024-12-31" },
          "OrderType": { "value": "QT" },
          "Amount": { "value": 1000.00 },
          "Branch": { "value": "West" },
          "Commissionable": { "value": true },
          "DiscountedUnitPrice": { "value": 500.00 },
          "DiscountPercent": { "value": 0.0 },
          "InventoryID": { "value": "TEST-PRODUCT-001" },
          "LineDescription": { "value": "Test Product for Line Sync" },
          "SalesforceId": { "value": "test_line_" + Date.now() },
          "OrderQty": { "value": 2 },
          "UOM": { "value": "EA" }, // Required for unit conversion
          "SalespersonID": { "value": "CMC-BM" },
          "UnitCost": { "value": 300.00 },
          "UnitPrice": { "value": 500.00 },
          "CustomerOrderNbr": { "value": "PO-TEST-001" },
          "SchedOrderDate": { "value": "2024-10-28" },
          "ShipToLocation": { "value": "CA" },
          "TaxZone": { "value": "CA-TAX" },
          "ManualPrice": { "value": true }
        }
      ]
    }

    console.log('[SIMPLE_LINE_SYNC] Sending minimal payload:', JSON.stringify(lineItemPayload, null, 2))

    // Use direct makeRequest instead of createOrUpdateQuote to avoid header validation
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', lineItemPayload)

    console.log('[SIMPLE_LINE_SYNC] Acumatica response:', response)

    if (response.OrderNbr || response.QuoteNbr) {
      return NextResponse.json({
        success: true,
        message: 'Simple line item sync successful!',
        quoteNumber: existingQuoteNumber,
        lineItemCount: 1,
        response: response
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Line item sync failed',
        details: response
      }, { status: 500 })
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[SIMPLE_LINE_SYNC] Error:', error)

    return NextResponse.json({
      success: false,
      error: `Simple sync failed: ${errorMessage}`,
      details: error
    }, { status: 500 })
  }
}
