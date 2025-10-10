import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Searching for quotes in Acumatica with different approaches...')
    
    // Try different search approaches
    const searchQueries = [
      '/entity/Default/20.200.001/SalesOrder?$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'SO\'&$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=contains(OrderNbr,\'QT\')&$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=contains(OrderNbr,\'104\')&$top=20',
      '/entity/Salesforce/20.200.001/SalesOrder?$top=20',
      '/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20'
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
        
        if (quotes.length > 0) {
          results.push({
            query,
            count: quotes.length,
            quotes: quotes.map(q => ({
              orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value || 'Unknown',
              orderType: q.OrderType?.value || 'Unknown',
              status: q.Status?.value || 'Unknown',
              customerId: q.CustomerID?.value || 'Unknown',
              orderTotal: q.OrderTotal?.value || 0,
              date: q.Date?.value || 'Unknown'
            }))
          })
        }
      } catch (error) {
        logger.warn(`Search query failed: ${query}`, { error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Search completed',
      results: results,
      totalFound: results.reduce((sum, r) => sum + r.count, 0)
    })
  } catch (error) {
    logger.error('Failed to search quotes in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
