import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { customerName = 'Test Customer API', customerClass = 'CUSTOMER' } = await req.json()
    
    logger.info('Creating new customer in Acumatica', { customerName, customerClass })
    
    // Generate a unique customer ID
    const customerId = `CUST${Date.now().toString().slice(-6)}`
    
    const customerPayload = {
      CustomerID: { value: customerId },
      CustomerName: { value: customerName },
      CustomerClass: { value: customerClass },
      Status: { value: 'Active' },
      
      // Basic contact information
      MainContact: {
        ContactID: { value: `${customerId}-CONTACT` },
        Email: { value: 'test@example.com' },
        Phone1: { value: '555-123-4567' },
        FirstName: { value: 'Test' },
        LastName: { value: 'Contact' }
      },
      
      // Address information
      MainAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Test City' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      
      // Financial settings
      CreditLimit: { value: 10000.00 },
      CreditCheck: { value: false },
      
      // Default settings
      CurrencyID: { value: 'USD' },
      TaxZone: { value: 'AVALARA' },
      Terms: { value: 'NET30' },
      Branch: { value: 'PU' }
    }
    
    logger.info('Creating customer with payload', { customerPayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
    logger.info('Customer creation response', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Customer creation failed',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdCustomerId = createResponse.CustomerID || createResponse.CustomerID
    logger.info('Customer created successfully', { createdCustomerId })
    
    // Wait a moment for the customer to be fully created
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Try to fetch the created customer to verify
    logger.info('Verifying customer creation by fetching details')
    try {
      const fetchResponse = await acumaticaClient.makeRequest(`/entity/Default/20.200.001/Customer/${createdCustomerId}`, 'GET')
      logger.info('Customer fetch response', { fetchResponse })
      
      return NextResponse.json({ 
        success: true, 
        message: 'Customer created successfully',
        customer: {
          id: createdCustomerId,
          name: customerName,
          class: customerClass,
          response: createResponse,
          details: fetchResponse
        }
      })
    } catch (fetchError) {
      logger.warn('Customer fetch verification failed', { error: fetchError instanceof Error ? fetchError.message : 'Unknown error' })
      return NextResponse.json({ 
        success: true, 
        message: 'Customer created successfully but verification fetch failed',
        customer: {
          id: createdCustomerId,
          name: customerName,
          class: customerClass,
          response: createResponse
        },
        fetchError: fetchError instanceof Error ? fetchError.message : 'Unknown error'
      })
    }
  } catch (error) {
    logger.error('Customer creation failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Customer creation failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
