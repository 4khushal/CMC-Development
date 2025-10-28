import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'

// POST /api/test-quote-line-bulletproof - Bulletproof test for quote line sync
export async function POST(req: NextRequest) {
  try {
    console.log('[BULLETPROOF_LINE_SYNC] Starting bulletproof quote line sync test')

    // Use the existing quote QT690055
    const existingQuoteNumber = "QT690055"
    const customerId = "1133961"
    
    // Complete payload with ALL required fields based on Acumatica documentation
    const bulletproofPayload = {
      "OrderNbr": { "value": existingQuoteNumber },
      "CustomerID": { "value": customerId },
      "OrderType": { "value": "QT" },
      "IsSpecialOrder": { "value": false },
      "Approved": { "value": false },
      "BillToAddressOverride": { "value": false }, // Set to false to avoid address validation
      "BillToContactOverride": { "value": false }, // Set to false to avoid contact validation
      "CurrencyID": { "value": "USD" },
      "TaxZone": { "value": "CA-TAX" },
      "CuryOpenTaxTotal": { "value": 0.00 },
      "TaxTotal": { "value": 0.00 },
      "ControlTotal": { "value": 500.00 },
      "Details": [
        {
          "id": null, // null for insert (new line item)
          "note": { "value": "Bulletproof test line item - " + new Date().toISOString() },
          "ExpirationDate": { "value": "2024-12-31" },
          "OrderType": { "value": "QT" },
          "Amount": { "value": 500.00 },
          "Branch": { "value": "West" },
          "Commissionable": { "value": true },
          "DiscountedUnitPrice": { "value": 500.00 },
          "DiscountPercent": { "value": 0.0 },
          "InventoryID": { "value": "BULLETPROOF-001" },
          "LineDescription": { "value": "Bulletproof Test Product" },
          "SalesforceId": { "value": "bulletproof_" + Date.now() },
          "OrderQty": { "value": 1 },
          "UOM": { "value": "EA" },
          "SalespersonID": { "value": "CMC-BM" },
          "UnitCost": { "value": 300.00 },
          "UnitPrice": { "value": 500.00 },
          "CustomerOrderNbr": { "value": "PO-BULLETPROOF" },
          "SchedOrderDate": { "value": "2024-10-28" },
          "ShipToLocation": { "value": "CA" },
          "TaxZone": { "value": "CA-TAX" },
          "ManualPrice": { "value": true },
          "TaxCategory": { "value": "TAXABLE" },
          "TaxAmount": { "value": 0.00 },
          "IsSpecialOrder": { "value": false } // Required at line level
        }
      ]
    }

    console.log('[BULLETPROOF_LINE_SYNC] Sending bulletproof payload:', JSON.stringify(bulletproofPayload, null, 2))

    // Use direct makeRequest with Default endpoint for better validation handling
    const response = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', bulletproofPayload)

    console.log('[BULLETPROOF_LINE_SYNC] Acumatica response:', response)

    if (response.OrderNbr || response.QuoteNbr) {
      return NextResponse.json({
        success: true,
        message: 'Bulletproof quote line item sync successful!',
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
    console.error('[BULLETPROOF_LINE_SYNC] Error:', error)

    return NextResponse.json({
      success: false,
      error: `Bulletproof sync failed: ${errorMessage}`,
      details: error
    }, { status: 500 })
  }
}
