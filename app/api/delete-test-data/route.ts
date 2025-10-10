import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function DELETE(req: NextRequest) {
  try {
    logger.info('Cleaning up test data from production Acumatica')
    
    const testQuotes = [
      'QT1138616',
      'QT1043194', 
      'QT1043193',
      'QTEXACT',
      'QTMATCH',
      'QTCOMMIT',
      'QTPERSIST',
      'QTDEBUG'
    ]
    
    const testCustomer = '1138616' // API Test Customer Final
    
    const results = {
      deletedQuotes: [],
      deletedCustomers: [],
      errors: []
    }
    
    // Delete test quotes
    for (const quoteNumber of testQuotes) {
      try {
        logger.info(`Attempting to delete quote ${quoteNumber}`)
        
        // First try to get the quote to get its ID
        const quoteResponse = await acumaticaClient.getQuoteByNumber(quoteNumber)
        
        if (quoteResponse && quoteResponse.id) {
          // Try to delete using the ID
          const deleteResponse = await acumaticaClient.makeRequest(`/entity/Default/20.200.001/SalesOrder/${quoteResponse.id}`, 'DELETE')
          logger.info(`Delete response for ${quoteNumber}`, { deleteResponse })
          
          if (deleteResponse.error) {
            results.errors.push(`Failed to delete quote ${quoteNumber}: ${deleteResponse.error}`)
          } else {
            results.deletedQuotes.push(quoteNumber)
            logger.info(`Successfully deleted quote ${quoteNumber}`)
          }
        } else {
          logger.info(`Quote ${quoteNumber} not found or already deleted`)
          results.deletedQuotes.push(`${quoteNumber} (not found)`)
        }
      } catch (error) {
        const errorMsg = `Error deleting quote ${quoteNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`
        logger.error(errorMsg)
        results.errors.push(errorMsg)
      }
    }
    
    // Delete test customer
    try {
      logger.info(`Attempting to delete customer ${testCustomer}`)
      
      // Try to get the customer first
      const customerResponse = await acumaticaClient.makeRequest(`/entity/Default/20.200.001/Customer/${testCustomer}`, 'GET')
      
      if (customerResponse && customerResponse.id) {
        // Try to delete the customer
        const deleteResponse = await acumaticaClient.makeRequest(`/entity/Default/20.200.001/Customer/${customerResponse.id}`, 'DELETE')
        logger.info(`Delete response for customer ${testCustomer}`, { deleteResponse })
        
        if (deleteResponse.error) {
          results.errors.push(`Failed to delete customer ${testCustomer}: ${deleteResponse.error}`)
        } else {
          results.deletedCustomers.push(testCustomer)
          logger.info(`Successfully deleted customer ${testCustomer}`)
        }
      } else {
        logger.info(`Customer ${testCustomer} not found or already deleted`)
        results.deletedCustomers.push(`${testCustomer} (not found)`)
      }
    } catch (error) {
      const errorMsg = `Error deleting customer ${testCustomer}: ${error instanceof Error ? error.message : 'Unknown error'}`
      logger.error(errorMsg)
      results.errors.push(errorMsg)
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Test data cleanup completed',
      results
    })
  } catch (error) {
    logger.error('Test data cleanup failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Test data cleanup failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
