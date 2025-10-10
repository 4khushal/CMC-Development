import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// GET /api/acumatica/items - Fetch inventory items from Acumatica
export async function GET(req: NextRequest) {
  try {
    logger.info('Fetching inventory items from Acumatica')
    
    // Try to get inventory items from Acumatica
    const items = await acumaticaClient.getInventoryItems()
    
    logger.info('Fetched inventory items from Acumatica', { count: items.length })
    
    return NextResponse.json({ 
      success: true,
      items: items.slice(0, 10) // Return first 10 items
    })
    
  } catch (error) {
    logger.error('Failed to fetch inventory items from Acumatica', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}



