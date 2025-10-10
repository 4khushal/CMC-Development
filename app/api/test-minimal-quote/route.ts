import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing minimal quote creation - absolute minimum fields', { quoteNumber })
    
    // Try with absolute minimum fields
    const minimalPayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: quoteNumber },
      OrderType: { value: 'QT' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Minimal test quote ${quoteNumber}` }
    }
    
    logger.info('Creating minimal quote', { minimalPayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', minimalPayload)
    logger.info('Minimal quote creation response', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Minimal quote creation failed',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Minimal quote created successfully', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the minimal quote')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for minimal quote', { fetchResponse })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Minimal quote test completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      fetchResult: fetchResponse ? 'Found' : 'Not found',
      error: createResponse.error || null
    })
  } catch (error) {
    logger.error('Minimal quote test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Minimal quote test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
