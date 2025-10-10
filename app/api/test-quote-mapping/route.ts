import { NextRequest, NextResponse } from 'next/server'
import { createTestQuoteFromAcumaticaData } from '@/lib/acumatica-mapping'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    logger.info('Testing Acumatica quote mapping...')
    
    // Create a test quote from your provided Acumatica data
    const mappedQuote = createTestQuoteFromAcumaticaData()
    
    logger.info('Quote mapping successful', { 
      quoteNumber: mappedQuote.number,
      status: mappedQuote.status,
      lineItemCount: mappedQuote.lineItems.length,
      total: mappedQuote.amount
    })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote mapping successful',
      originalAcumaticaData: {
        orderNumber: 'QT1042884',
        status: 'Closed Won',
        total: 14552.00,
        billToCompany: 'CHARLESTON PLACE PROPCO LLC C/O THE CARDY GROUP',
        shipToCompany: 'CHARLESTON PLACE HOTEL C/O: SMITH DRAY LINE'
      },
      mappedCRMQuote: mappedQuote
    })
    
  } catch (error) {
    logger.error('Quote mapping test failed', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}



