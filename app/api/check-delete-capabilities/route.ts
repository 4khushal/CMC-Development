import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    logger.info('Checking Acumatica delete capabilities')
    
    const results = {
      salesOrderDelete: null,
      customerDelete: null,
      errors: []
    }
    
    // Check if we can delete a sales order
    try {
      logger.info('Testing Sales Order delete capability')
      const testResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'DELETE')
      results.salesOrderDelete = testResponse
    } catch (error) {
      results.errors.push(`Sales Order DELETE test: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
    
    // Check if we can delete a customer
    try {
      logger.info('Testing Customer delete capability')
      const testResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'DELETE')
      results.customerDelete = testResponse
    } catch (error) {
      results.errors.push(`Customer DELETE test: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Delete capabilities check completed',
      results
    })
  } catch (error) {
    logger.error('Delete capabilities check failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Delete capabilities check failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
