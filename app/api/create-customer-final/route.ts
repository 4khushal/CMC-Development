import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { customerName = 'API Test Customer' } = await req.json()
    
    logger.info('Creating new customer in Acumatica with corrected settings', { customerName })
    
    // Generate a unique customer ID
    const customerId = `CUST${Date.now().toString().slice(-6)}`
    
    // Fixed payload with proper email settings
    const customerPayload = {
      CustomerID: { value: customerId },
      CustomerName: { value: customerName },
      Status: { value: 'Active' },
      CurrencyID: { value: 'USD' },
      TaxZone: { value: 'AVALARA' },
      Terms: { value: 'PREPAY' },
      Branch: { value: 'PU' },
      
      // Add contact with email to fix the email requirement
      MainContact: {
        ContactID: { value: `${customerId}-CONTACT` },
        Email: { value: 'test@example.com' },
        Phone1: { value: '555-123-4567' },
        FirstName: { value: 'Test' },
        LastName: { value: 'Contact' },
        CompanyName: { value: customerName }
      },
      
      // Disable email options to avoid email requirement
      SendInvoicesbyEmail: { value: false },
      SendStatementsbyEmail: { value: false },
      SendDunningLettersbyEmail: { value: false }
    }
    
    logger.info('Creating customer with corrected payload', { customerPayload })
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
