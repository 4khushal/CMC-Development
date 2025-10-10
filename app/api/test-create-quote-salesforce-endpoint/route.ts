import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote using Salesforce endpoint in Acumatica...')
    
    // Try using the Salesforce-specific endpoint instead of Default
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      ExternalRef: { value: `CRM-SF-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote using Salesforce endpoint' },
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
        Description: { value: 'Test Product using Salesforce endpoint' },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 },
        DiscountPct: { value: 0 }
      }]
    }
    
    logger.info('Sending Salesforce endpoint quote to Acumatica', { payload: quotePayload })
    
    // Try using the Salesforce-specific endpoint
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica Salesforce endpoint response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully using Salesforce endpoint!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote using Salesforce endpoint',
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote using Salesforce endpoint in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
