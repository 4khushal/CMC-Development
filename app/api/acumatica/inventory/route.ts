import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Fetching inventory items from Acumatica...')
    
    // Try different endpoints to find inventory items
    const endpoints = [
      '/entity/Default/20.200.001/InventoryItem?$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'BUILD\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'ITEM\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'WW\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'ABRANCH\')&$top=20'
    ]
    
    const results = []
    
    for (const endpoint of endpoints) {
      try {
        logger.info(`Trying inventory endpoint: ${endpoint}`)
        const response = await acumaticaClient.makeRequest(endpoint, 'GET')
        
        let items = []
        if (Array.isArray(response)) {
          items = response
        } else if (response.value && Array.isArray(response.value)) {
          items = response.value
        } else if (response.InventoryID) {
          items = [response]
        }
        
        if (items.length > 0) {
          results.push({
            endpoint,
            count: items.length,
            items: items.map(item => ({
              inventoryId: item.InventoryID?.value || 'Unknown',
              description: item.Description?.value || 'No description',
              basePrice: item.BasePrice?.value || 0,
              uom: item.UOM?.value || 'EA',
              itemClass: item.ItemClass?.value || 'Unknown',
              itemStatus: item.ItemStatus?.value || 'Unknown',
              isActive: item.Active?.value || false
            }))
          })
        }
      } catch (error) {
        logger.warn(`Inventory endpoint failed: ${endpoint}`, { error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Inventory search completed',
      results: results,
      totalFound: results.reduce((sum, r) => sum + r.count, 0)
    })
  } catch (error) {
    logger.error('Failed to fetch inventory from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
