import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Debugging Acumatica configuration and permissions...')
    
    // Check what we can access
    const debugEndpoints = [
      '/entity/Default/20.200.001/Customer?$top=1',
      '/entity/Default/20.200.001/Branch?$top=1',
      '/entity/Default/20.200.001/CustomerTerms?$top=1',
      '/entity/Default/20.200.001/Currency?$top=1',
      '/entity/Default/20.200.001/TaxZone?$top=1',
      '/entity/Default/20.200.001/InventoryItem?$top=1',
      '/entity/Default/20.200.001/SalesOrder?$top=1',
      '/entity/Salesforce/20.200.001/SalesOrder?$top=1'
    ]
    
    const results = []
    
    for (const endpoint of debugEndpoints) {
      try {
        logger.info(`Testing endpoint: ${endpoint}`)
        const response = await acumaticaClient.makeRequest(endpoint, 'GET')
        
        let items = []
        if (Array.isArray(response)) {
          items = response
        } else if (response.value && Array.isArray(response.value)) {
          items = response.value
        } else if (response.CustomerID || response.BranchID || response.TermsID || response.CurrencyID || response.TaxZoneID || response.InventoryID || response.OrderNbr) {
          items = [response]
        }
        
        results.push({
          endpoint,
          accessible: true,
          count: items.length,
          sample: items.length > 0 ? items[0] : null
        })
        
        logger.info(`Endpoint ${endpoint} accessible`, { count: items.length })
      } catch (error) {
        results.push({
          endpoint,
          accessible: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
        logger.warn(`Endpoint ${endpoint} not accessible`, { error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }
    
    // Try to get user info
    try {
      logger.info('Trying to get user information...')
      const userResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/UserInfo', 'GET')
      results.push({
        endpoint: '/entity/Default/20.200.001/UserInfo',
        accessible: true,
        userInfo: userResponse
      })
    } catch (error) {
      results.push({
        endpoint: '/entity/Default/20.200.001/UserInfo',
        accessible: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Acumatica configuration debug completed',
      results
    })
  } catch (error) {
    logger.error('Failed to debug Acumatica configuration', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
