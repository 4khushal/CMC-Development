import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Searching for quotes in both Default and Salesforce endpoints...')

    const endpoints = [
      '/entity/Default/20.200.001/SalesOrder?$top=10',
      '/entity/Salesforce/20.200.001/SalesOrder?$top=10',
      '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=10',
      '/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=10',
    ]

    const results = []

    for (const endpoint of endpoints) {
      try {
        logger.info(`Searching endpoint: ${endpoint}`)
        const response = await acumaticaClient.makeRequest(endpoint, 'GET')
        
        let quotes = []
        if (Array.isArray(response)) {
          quotes = response
        } else if (response.value && Array.isArray(response.value)) {
          quotes = response.value
        } else if (response.OrderNbr) {
          quotes = [response]
        }

        const simplifiedQuotes = quotes.map((q: any) => ({
          orderNbr: q.OrderNbr?.value,
          orderType: q.OrderType?.value,
          status: q.Status?.value,
          customerId: q.CustomerID?.value,
          orderTotal: q.OrderTotal?.value,
          date: q.Date?.value,
          description: q.Description?.value,
          hold: q.Hold?.value,
          lastModified: q.LastModified?.value
        }))

        results.push({
          endpoint,
          count: simplifiedQuotes.length,
          quotes: simplifiedQuotes
        })

        logger.info(`Found ${simplifiedQuotes.length} quotes in ${endpoint}`)
      } catch (error) {
        logger.warn(`Failed to search ${endpoint}`, { error: error instanceof Error ? error.message : 'Unknown error' })
        results.push({
          endpoint,
          count: 0,
          quotes: [],
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Search completed for both endpoints',
      results,
      totalFound: results.reduce((sum, r) => sum + r.count, 0)
    })
  } catch (error) {
    logger.error('Failed to search quotes in both endpoints', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
