import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating final quote in Acumatica...')
    
    // Try with different warehouse and fix IsSpecialOrder
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      ExternalRef: { value: `CRM-FINAL-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Final Test Quote' },
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      // Try different field names for IsSpecialOrder
      IsSpecialOrder: false,
      TaxZone: { value: 'AVALARA' },
      TaxCalculationMode: { value: 'Line' },
      CuryOpenTaxTotal: { value: 0 },
      CuryOrderTotal: { value: 100 },
      CuryMarginAmt: { value: 50 },
      CuryTaxTotal: { value: 0 },
      CuryLineTotal: { value: 100 },
      OrderNbr: { value: `QT${Date.now()}` },
      BillToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' }
      },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Los Angeles' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      ShipToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' }
      },
      ShipToAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Los Angeles' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      Details: [{
        InventoryID: { value: 'TEST-ITEM' },
        Description: { value: 'Final Test Product' },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 },
        DiscountPct: { value: 0 },
        UnitCost: { value: 50.00 },
        CuryUnitCost: { value: 50.00 },
        CuryMarginAmt: { value: 50.00 },
        CuryLineTotal: { value: 100.00 },
        CuryExtPrice: { value: 100.00 },
        TaxZone: { value: 'AVALARA' },
        TaxCategory: { value: 'TAXABLE' },
        // Try different warehouse names
        WarehouseID: { value: 'LOSOLIVOS' }
      }]
    }
    
    logger.info('Sending final quote to Acumatica', { payload: quotePayload })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Final quote created successfully in Acumatica!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create final quote in Acumatica',
        error: response.error,
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create final quote in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
