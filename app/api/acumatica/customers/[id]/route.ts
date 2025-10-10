import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// GET /api/acumatica/customers/[id] - Fetch a specific customer from Acumatica
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = params.id
    
    if (!customerId) {
      return NextResponse.json({ 
        success: false,
        error: 'Customer ID is required' 
      }, { status: 400 })
    }

    logger.info('Fetching customer from Acumatica', { customerId })
    
    // Try to get the specific customer from Acumatica
    // First, let's try to get all customers and filter by ID
    const customers = await acumaticaClient.getCustomers()
    
    // Find the customer with matching ID (try both CustomerID and internal ID)
    const customer = customers.find(c => 
      c.CustomerID?.value === customerId || 
      c.id === customerId ||
      c.CustomerID === customerId ||
      c.id === customerId
    )
    
    // If not found by CustomerID, try to fetch directly by ID
    if (!customer) {
      try {
        logger.info('Customer not found in list, trying direct fetch', { customerId })
        const directResponse = await acumaticaClient.makeRequest(`/entity/Default/20.200.001/Customer/${customerId}`, 'GET')
        
        if (directResponse && directResponse.CustomerID) {
          logger.info('Found customer via direct fetch', { customerId })
          return NextResponse.json({ 
            success: true,
            customer: directResponse
          })
        }
      } catch (directError) {
        logger.warn('Direct fetch failed', { customerId, error: directError })
      }
    }
    
    if (!customer) {
      logger.warn('Customer not found in Acumatica', { customerId, availableCustomers: customers.length })
      return NextResponse.json({ 
        success: false,
        error: 'Customer not found in Acumatica',
        customerId,
        availableCustomers: customers.length
      }, { status: 404 })
    }
    
    logger.info('Found customer in Acumatica', { 
      customerId,
      customerName: customer.CustomerName?.value,
      hasBillingAddress: !!customer.BillToAddress,
      hasShippingAddress: !!customer.ShipToAddress
    })
    
    return NextResponse.json({ 
      success: true,
      customer: customer
    })
    
  } catch (error) {
    logger.error('Failed to fetch customer from Acumatica', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      customerId: params.id
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
