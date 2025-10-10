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

    logger.info('Fetching specific quote from Acumatica', { quoteNumber })
    
    const quote = await acumaticaClient.getQuoteByNumber(quoteNumber)
    
    if (quote) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote found successfully',
        quote: quote
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote not found',
        quoteNumber: quoteNumber
      }, { status: 404 })
    }
  } catch (error) {
    logger.error('Failed to fetch specific quote from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
