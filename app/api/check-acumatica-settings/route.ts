import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Checking Acumatica system settings...')
    
    const endpoints = [
      '/entity/Default/20.200.001/Branch?$top=10',
      '/entity/Default/20.200.001/CustomerTerms?$top=10',
      '/entity/Default/20.200.001/Currency?$top=10',
      '/entity/Default/20.200.001/TaxZone?$top=10',
      '/entity/Default/20.200.001/InventoryItem?$top=5'
    ]
    
    const results = []
    
    for (const endpoint of endpoints) {
      try {
        logger.info(`Checking endpoint: ${endpoint}`)
        const response = await acumaticaClient.makeRequest(endpoint, 'GET')
        
        let items = []
        if (Array.isArray(response)) {
          items = response
        } else if (response.value && Array.isArray(response.value)) {
          items = response.value
        } else if (response.BranchID || response.TermsID || response.CurrencyID || response.TaxZoneID || response.InventoryID) {
          items = [response]
        }
        
        const simplifiedItems = items.map((item: any) => {
          if (item.BranchID) {
            return {
              id: item.BranchID?.value,
              description: item.Description?.value,
              active: item.Active?.value
            }
          } else if (item.TermsID) {
            return {
              id: item.TermsID?.value,
              description: item.Description?.value,
              active: item.Active?.value
            }
          } else if (item.CurrencyID) {
            return {
              id: item.CurrencyID?.value,
              description: item.Description?.value,
              active: item.Active?.value
            }
          } else if (item.TaxZoneID) {
            return {
              id: item.TaxZoneID?.value,
              description: item.Description?.value,
              active: item.Active?.value
            }
          } else if (item.InventoryID) {
            return {
              id: item.InventoryID?.value,
              description: item.Description?.value,
              active: item.Active?.value,
              basePrice: item.BasePrice?.value
            }
          }
          return item
        })
        
        results.push({
          endpoint,
          count: simplifiedItems.length,
          items: simplifiedItems
        })
        
        logger.info(`Found ${simplifiedItems.length} items in ${endpoint}`)
      } catch (error) {
        logger.warn(`Failed to check ${endpoint}`, { error: error instanceof Error ? error.message : 'Unknown error' })
        results.push({
          endpoint,
          count: 0,
          items: [],
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Acumatica settings check completed',
      results
    })
  } catch (error) {
    logger.error('Failed to check Acumatica settings', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
