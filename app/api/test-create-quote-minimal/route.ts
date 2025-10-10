import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating minimal quote in Acumatica...')
    
    // Try with absolute minimal fields - no tax, no margin calculations
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      ExternalRef: { value: `CRM-MIN-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Minimal Test Quote' },
      Details: [{
        InventoryID: { value: 'TEST-ITEM' },
        Description: { value: 'Minimal Test Product' },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 }
      }]
    }
    
    logger.info('Sending minimal quote to Acumatica', { payload: quotePayload })
    
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    logger.info('Acumatica response', { result })

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Minimal quote created successfully in Acumatica!',
        quoteNumber: result.quoteNumber,
        orderNumber: result.orderNumber,
        result: result
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create minimal quote in Acumatica',
        error: result.error,
        result: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create minimal quote in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
