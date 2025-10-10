import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Verifying customer ID 1000093 exists and is accessible...')
    
    // Try to fetch the specific customer
    const customerResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer/1000093', 'GET')
    logger.info('Customer fetch response', { customerResponse })
    
    if (customerResponse.CustomerID) {
      return NextResponse.json({ 
        success: true, 
        message: 'Customer found successfully',
        customer: {
          id: customerResponse.CustomerID?.value,
          name: customerResponse.CustomerName?.value,
          status: customerResponse.Status?.value,
          active: customerResponse.Active?.value,
          currency: customerResponse.CurrencyID?.value,
          terms: customerResponse.Terms?.value,
          branch: customerResponse.Branch?.value
        }
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Customer not found',
        response: customerResponse
      }, { status: 404 })
    }
  } catch (error) {
    logger.error('Failed to verify customer', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to verify customer',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
