import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { mapCRMQuoteToAcumatica } from '@/lib/acumatica-quote-mapper'
import { logger } from '@/lib/logger'

// POST /api/quotes/sync-test - Test sync to Acumatica
export async function POST(req: NextRequest) {
  try {
    logger.info('Testing quote sync to Acumatica')
    
    // Create a test quote using the real Acumatica structure
    const testQuote = {
      id: 'test-quote',
      opportunityId: 'test-opportunity',
      number: `TEST-${Date.now()}`,
      customerIdAcu: '1000093',
      externalRef: `TEST-${Date.now()}`,
      orderType: 'QT',
      description: 'Test Quote from CRM using real structure',
      terms: 'Net 30',
      branch: 'PU',
      taxZone: 'AVALARA',
      orderTotal: 100.00,
      taxTotal: 0,
      amount: 100.00,
      tax: 0,
      headerDiscountPct: 0,
      shipping: 0,
      billTo: {},
      shipTo: {},
      syncStatus: 'PENDING' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const testLines = [
      {
        id: 'test-line-1',
        quoteId: 'test-quote',
        productId: 'test-product',
        quantity: 1,
        unitPrice: 100.00,
        lineTotal: 100.00,
        discountPct: 0,
        brand: 'UNKNOWN' as const,
        inventoryId: 'ABRANCH',
        lineDescription: 'Test Product using real structure',
        orderQty: 1,
        extendedPrice: 100.00,
        taxCategory: 'TAXABLE',
        taxZone: 'AVALARA',
        uom: 'EA',
        warehouseId: 'LOSOLIVOS',
        branch: 'PU',
        lineNbr: 1,
        lineType: 'Goods for Inventory',
        unitCost: 50.00,
        completed: false,
        commissionable: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]

    // Use the mapper to create the proper Acumatica payload
    const payload = mapCRMQuoteToAcumatica(testQuote as any, testLines as any)
    
    logger.info('Sending payload to Acumatica', { payload })
    
    const syncResult = await acumaticaClient.createOrUpdateQuote(payload)
    logger.info('Acumatica sync result', { syncResult })

    return NextResponse.json({ 
      success: syncResult.success,
      message: syncResult.success ? 'Quote synced successfully!' : 'Sync failed',
      result: syncResult
    })
    
  } catch (error) {
    logger.error('Sync test failed', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
