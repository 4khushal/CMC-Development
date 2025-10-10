import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote with real inventory item in Acumatica...')
    
    // First, let's get a real inventory item
    const items = await acumaticaClient.getInventoryItems()
    logger.info('Available inventory items', { items: items.slice(0, 3) })
    
    let inventoryId = 'TEST-ITEM'
    if (items.length > 0) {
      inventoryId = items[0].InventoryID?.value || items[0].InventoryID || 'TEST-ITEM'
    }
    
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      ExternalRef: { value: `CRM-REAL-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote with real inventory item' },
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
        InventoryID: { value: inventoryId },
        Description: { value: `Test Product using real item: ${inventoryId}` },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 },
        DiscountPct: { value: 0 }
      }]
    }
    
    logger.info('Sending real item quote to Acumatica', { 
      payload: quotePayload,
      inventoryId 
    })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully with real inventory item!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        inventoryId: inventoryId,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote with real inventory item',
        error: response.error,
        inventoryId: inventoryId,
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote with real inventory item in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
