import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('🔍 Extracting inventory items from existing quotes...')
    
    // Get quotes with line items to extract inventory data
    const quotesResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20&$expand=Details', 'GET')
    
    let quotes = []
    if (Array.isArray(quotesResponse)) {
      quotes = quotesResponse
    } else if (quotesResponse.value && Array.isArray(quotesResponse.value)) {
      quotes = quotesResponse.value
    }
    
    const inventoryItems = new Map()
    
    // Extract unique inventory items from all quotes
    quotes.forEach(quote => {
      if (quote.Details && Array.isArray(quote.Details)) {
        quote.Details.forEach(detail => {
          if (detail.InventoryID?.value) {
            const inventoryId = detail.InventoryID.value
            if (!inventoryItems.has(inventoryId)) {
              inventoryItems.set(inventoryId, {
                inventoryId: inventoryId,
                description: detail.LineDescription?.value || 'No description',
                unitPrice: detail.UnitPrice?.value || 0,
                uom: detail.UOM?.value || 'EA',
                taxCategory: detail.TaxCategory?.value || 'Unknown',
                taxZone: detail.TaxZone?.value || 'Unknown',
                warehouseId: detail.WarehouseID?.value || 'Unknown',
                lineType: detail.LineType?.value || 'Unknown',
                fromQuotes: []
              })
            }
            
            // Add quote reference
            inventoryItems.get(inventoryId).fromQuotes.push({
              quoteNumber: quote.OrderNbr?.value || 'Unknown',
              quantity: detail.OrderQty?.value || 0,
              amount: detail.Amount?.value || 0,
              date: quote.Date?.value || 'Unknown'
            })
          }
        })
      }
    })
    
    const inventoryList = Array.from(inventoryItems.values())
    
    // Sort by inventory ID
    inventoryList.sort((a, b) => a.inventoryId.localeCompare(b.inventoryId))
    
    logger.info(`Found ${inventoryList.length} unique inventory items from quotes`)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Inventory items extracted from quotes',
      inventoryItems: inventoryList,
      totalFound: inventoryList.length,
      source: 'Existing quotes with line items'
    })
    
  } catch (error) {
    logger.error('Failed to extract inventory from quotes', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
