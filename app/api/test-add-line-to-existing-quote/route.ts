import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'

// POST /api/test-add-line-to-existing-quote - Add line item to existing quote QT690055
export async function POST(req: NextRequest) {
  try {
    console.log('[ADD_LINE_TO_QUOTE] Starting to add line item to existing quote')
    
    // Ultra-minimal payload - only absolute essentials
    const ultraMinimalPayload = {
      OrderNbr: { value: "QT690055" },
      CustomerID: { value: "1133961" },
      OrderType: { value: "QT" },
      IsSpecialOrder: { value: true }, // Use true as suggested
      Details: [{
        id: null, // null for insert
        InventoryID: { value: "TEST-MINIMAL-001" },
        OrderQty: { value: 1 },
        UnitPrice: { value: 100.00 },
        LineDescription: { value: "Minimal Test Product" },
        UOM: { value: "EA" } // Required for unit conversion
      }]
    }

    console.log('[ADD_LINE_TO_QUOTE] Ultra-minimal payload:', JSON.stringify(ultraMinimalPayload, null, 2))

    // Use Default endpoint instead of Salesforce
    const response = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', ultraMinimalPayload)

    console.log('[ADD_LINE_TO_QUOTE] Acumatica response:', response)

    if (response.OrderNbr || response.QuoteNbr) {
      return NextResponse.json({
        success: true,
        message: 'Line item added successfully to quote QT690055!',
        quoteNumber: "QT690055",
        response: response
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to add line item - no quote number returned',
        details: response
      }, { status: 500 })
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[ADD_LINE_TO_QUOTE] Error:', error)

    return NextResponse.json({
      success: false,
      error: `Failed to add line item: ${errorMessage}`,
      details: error
    }, { status: 500 })
  }
}

