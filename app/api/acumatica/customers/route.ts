import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// GET /api/acumatica/customers - Fetch customers from Acumatica
export async function GET(req: NextRequest) {
  try {
    logger.info('Fetching customers from Acumatica')
    
    // Try to get customers from Acumatica
    const customers = await acumaticaClient.getCustomers()
    
    logger.info('Fetched customers from Acumatica', { count: customers.length })
    
    return NextResponse.json({ 
      success: true,
      customers: customers.slice(0, 10) // Return first 10 customers
    })
    
  } catch (error) {
    logger.error('Failed to fetch customers from Acumatica', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}



