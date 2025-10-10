import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote without tax fields in Acumatica...')
    
    // Create a quote payload without any tax-related fields
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC - real customer
      ExternalRef: { value: `CRM-NOTAX-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote without tax fields - let Acumatica calculate' },
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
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
        DiscountPct: { value: 0 }
      }]
    }
    
    logger.info('Sending no-tax quote to Acumatica', { payload: quotePayload })
    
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
    logger.error('Failed to create no-tax quote in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
