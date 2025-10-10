import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing search for specific quote', { quoteNumber })
    
    // Try different search approaches
    const searchQueries = [
      `/entity/Default/20.200.001/SalesOrder?$filter=OrderNbr eq '${quoteNumber}'&$top=10`,
      `/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq 'QT'&$top=20`,
      `/entity/Default/20.200.001/SalesOrder?$top=20`,
      `/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderNbr eq '${quoteNumber}'&$top=10`,
      `/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderType eq 'QT'&$top=20`,
      `/entity/Salesforce/20.200.001/SalesOrder?$top=20`
    ]
    
    const results = []
    
    for (const query of searchQueries) {
      try {
        logger.info(`Trying search query: ${query}`)
        const response = await acumaticaClient.makeRequest(query, 'GET')
        
        let quotes = []
        if (Array.isArray(response)) {
          quotes = response
        } else if (response.value && Array.isArray(response.value)) {
          quotes = response.value
        } else if (response.OrderNbr) {
          quotes = [response]
        }
        
        const foundOurQuote = quotes.some((q: any) => 
          (q.OrderNbr?.value === quoteNumber) || 
          (q.QuoteNbr?.value === quoteNumber)
        )
        
        results.push({
          query,
          count: quotes.length,
          foundOurQuote,
          quotes: quotes.map((q: any) => ({
            orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
            status: q.Status?.value,
            date: q.Date?.value,
            customerId: q.CustomerID?.value
          }))
        })
        
        logger.info(`Search query ${query} completed`, { count: quotes.length, foundOurQuote })
      } catch (queryError) {
        logger.warn(`Search query failed for ${query}`, { error: acumaticaClient.parseError(queryError) })
        results.push({
          query,
          count: 0,
          foundOurQuote: false,
          quotes: [],
          error: acumaticaClient.parseError(queryError)
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Search for specific quote completed',
      quoteNumber,
      results
    })
  } catch (error) {
    logger.error('Search for specific quote failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Search for specific quote failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
