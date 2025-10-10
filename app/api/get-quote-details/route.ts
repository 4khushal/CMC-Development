import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const quoteNumber = searchParams.get('quoteNumber')
    
    if (!quoteNumber) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number is required' 
      }, { status: 400 })
    }
    
    logger.info('Fetching full details for quote', { quoteNumber })
    
    // Get the full quote details
    const quoteDetails = await acumaticaClient.getQuoteByNumber(quoteNumber)
    
    if (!quoteDetails) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote not found' 
      }, { status: 404 })
    }
    
    logger.info('Quote details fetched successfully', { quoteNumber, details: quoteDetails })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote details fetched successfully',
      quoteNumber,
      details: quoteDetails
    })
  } catch (error) {
    logger.error('Failed to fetch quote details', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to fetch quote details',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
