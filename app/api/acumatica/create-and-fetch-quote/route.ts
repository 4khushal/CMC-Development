import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// POST /api/acumatica/create-and-fetch-quote - Create a test quote and then fetch it to see the structure
export async function POST(req: NextRequest) {
  try {
    logger.info('Creating test quote in Acumatica and fetching its structure')
    
    // First, create a test quote
    const testPayload = {
      CustomerID: { value: '1000093' }, // Real customer ID from Acumatica
      ExternalRef: { value: `STRUCTURE-TEST-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote for Structure Analysis' },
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
      Details: [
        {
          InventoryID: { value: 'ABRANCH' },
          Description: { value: 'Test Product for Structure' },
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
        }
      ]
    }

    logger.info('Creating test quote', { payload: testPayload })
    
    // Try to create the quote
    const createResult = await acumaticaClient.createOrUpdateQuote(testPayload)
    logger.info('Quote creation result', { createResult })

    // If creation failed, let's still try to fetch existing quotes to see structure
    let quotes = []
    try {
      quotes = await acumaticaClient.getQuotes()
      logger.info('Fetched existing quotes', { count: quotes.length })
    } catch (fetchError) {
      logger.warn('Failed to fetch quotes', { error: fetchError })
    }

    return NextResponse.json({ 
      success: true,
      createResult,
      quotes,
      message: 'Test quote creation attempted. Check createResult for success/failure details.'
    })
    
  } catch (error) {
    logger.error('Failed to create and fetch quote', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}



