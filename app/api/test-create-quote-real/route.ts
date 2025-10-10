import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating real-structure test quote in Acumatica...')
    
    // Create a quote payload that mimics the real QT1042884 structure
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC - real customer
      ExternalRef: { value: `CRM-REAL-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote using real structure' },
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      TaxZone: { value: 'AVALARA' },
      TaxCalculationMode: { value: 'Line' },
      CuryOpenTaxTotal: { value: 0 },
      CuryOrderTotal: { value: 100.00 },
      CuryMarginAmt: { value: 0 },
      CuryTaxTotal: { value: 0 },
      CuryLineTotal: { value: 100.00 },
      BillToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' }
      },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Test City' },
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
        City: { value: 'Test City' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      Details: [{
        InventoryID: { value: 'TEST-ITEM' },
        Description: { value: 'Test Product from CRM' },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 },
        DiscountPct: { value: 0 },
        TaxZone: { value: 'AVALARA' },
        TaxCategory: { value: 'TAXABLE' },
        CuryLineTotal: { value: 100.00 },
        CuryExtPrice: { value: 100.00 },
        CuryUnitCost: { value: 50.00 },
        CuryMarginAmt: { value: 50.00 }
      }]
    }
    
    logger.info('Sending real-structure quote to Acumatica', { payload: quotePayload })
    
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    logger.info('Acumatica response', { result })

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully in Acumatica!',
        quoteNumber: result.quoteNumber,
        orderNumber: result.orderNumber,
        result: result
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote in Acumatica',
        error: result.error,
        result: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create real-structure quote in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
