import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    logger.info('🔍 Comprehensive inventory search in Acumatica sandbox...')
    
    // Try multiple inventory endpoints and search patterns
    const searchQueries = [
      // Basic inventory search
      '/entity/Default/20.200.001/InventoryItem?$top=10',
      '/entity/Default/20.200.001/InventoryItem?$top=50',
      
      // Search by specific patterns we know exist
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'WW\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'BUILD\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'ITEM\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'TAP\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(InventoryID,\'ABRANCH\')&$top=20',
      
      // Search by status
      '/entity/Default/20.200.001/InventoryItem?$filter=Active eq true&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=ItemStatus eq \'Active\'&$top=20',
      
      // Search by item class
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(ItemClass,\'STOCK\')&$top=20',
      '/entity/Default/20.200.001/InventoryItem?$filter=contains(ItemClass,\'FINISHED\')&$top=20',
      
      // Try different entity versions
      '/entity/Default/20.200.001/InventoryItem',
      '/entity/Default/20.200.001/StockItem',
      '/entity/Default/20.200.001/Item',
    ]
    
    const results = []
    let totalFound = 0
    
    for (const query of searchQueries) {
      try {
        logger.info(`Trying inventory query: ${query}`)
        const response = await acumaticaClient.makeRequest(query, 'GET')
        
        let items = []
        if (Array.isArray(response)) {
          items = response
        } else if (response.value && Array.isArray(response.value)) {
          items = response.value
        } else if (response.InventoryID || response.StockItemID || response.ItemID) {
          items = [response]
        }
        
        const simplifiedItems = items.map(item => ({
          id: item.InventoryID?.value || item.StockItemID?.value || item.ItemID?.value || 'Unknown',
          description: item.Description?.value || item.ItemDescription?.value || 'No description',
          basePrice: item.BasePrice?.value || item.UnitPrice?.value || 0,
          uom: item.UOM?.value || item.UnitOfMeasure?.value || 'EA',
          itemClass: item.ItemClass?.value || 'Unknown',
          itemStatus: item.ItemStatus?.value || item.Status?.value || 'Unknown',
          isActive: item.Active?.value || item.IsActive?.value || false,
          rawItem: item // Include raw item for debugging
        }))
        
        results.push({
          query,
          count: items.length,
          items: simplifiedItems
        })
        
        totalFound += items.length
        
        if (items.length > 0) {
          logger.info(`Found ${items.length} items with query: ${query}`)
        }
        
      } catch (queryError: any) {
        logger.warn(`Inventory query failed: ${query}`, { 
          error: acumaticaClient.parseError(queryError) 
        })
        results.push({
          query,
          count: 0,
          items: [],
          error: acumaticaClient.parseError(queryError)
        })
      }
    }
    
    // Also try to get inventory from existing quotes to see what items are being used
    logger.info('Checking inventory from existing quotes...')
    try {
      const quotesResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=5&$expand=Details', 'GET')
      let quotes = []
      
      if (Array.isArray(quotesResponse)) {
        quotes = quotesResponse
      } else if (quotesResponse.value && Array.isArray(quotesResponse.value)) {
        quotes = quotesResponse.value
      }
      
      const inventoryFromQuotes = []
      quotes.forEach(quote => {
        if (quote.Details && Array.isArray(quote.Details)) {
          quote.Details.forEach(detail => {
            if (detail.InventoryID?.value) {
              inventoryFromQuotes.push({
                inventoryId: detail.InventoryID.value,
                description: detail.LineDescription?.value || 'No description',
                unitPrice: detail.UnitPrice?.value || 0,
                uom: detail.UOM?.value || 'EA',
                fromQuote: quote.OrderNbr?.value || 'Unknown'
              })
            }
          })
        }
      })
      
      results.push({
        query: 'From existing quotes',
        count: inventoryFromQuotes.length,
        items: inventoryFromQuotes
      })
      
      totalFound += inventoryFromQuotes.length
      
    } catch (quotesError: any) {
      logger.warn('Failed to get inventory from quotes', { 
        error: acumaticaClient.parseError(quotesError) 
      })
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Comprehensive inventory search completed',
      results: results,
      totalFound: totalFound,
      summary: {
        successfulQueries: results.filter(r => r.count > 0).length,
        totalQueries: results.length,
        totalItems: totalFound
      }
    })
    
  } catch (error) {
    logger.error('Comprehensive inventory search failed', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({ 
      success: false, 
      message: 'Comprehensive inventory search failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
