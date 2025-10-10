import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    if (!quoteNumber) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number is required' 
      }, { status: 400 })
    }

    logger.info('Adding line items to quote in Acumatica...', { quoteNumber })
    
    // Add line items using the exact Salesforce structure
    const lineItemPayload = {
      OrderNbr: { value: quoteNumber },
      CustomerID: { value: '1000093' },
      OrderType: { value: 'QT' },
      Details: [{
        id: null, // For insert
        note: { value: '' },
        ExpirationDate: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
        OrderType: { value: 'QT' },
        Amount: { value: 100.00 },
        Branch: { value: 'PU' },
        Commissionable: { value: true },
        DiscountedUnitPrice: { value: 100.00 },
        DiscountPercent: { value: 0 },
        InventoryID: { value: 'TEST-ITEM' },
        LineDescription: { value: 'Test Product using Salesforce approach' },
        LineNbr: { value: 1 },
        OrderQty: { value: 1 },
        SalespersonID: { value: 'CMC-BM' },
        UnitCost: { value: 50.00 },
        UnitPrice: { value: 100.00 },
        CustomerOrderNbr: { value: `CRM-${Date.now()}` },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipToLocation: { value: 'CA' },
        TaxZone: { value: 'AVALARA' },
        ManualPrice: { value: true },
        SalesforceId: { value: 'test-salesforce-id' }
      }]
    }
    
    logger.info('Adding line items to quote', { payload: lineItemPayload })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', lineItemPayload)
    logger.info('Line item addition response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Line items added successfully!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to add line items',
        error: response.error,
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to add line items in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
