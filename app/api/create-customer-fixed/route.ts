import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { customerName = 'API Test Customer' } = await req.json()
    
    logger.info('Creating new customer in Acumatica with existing settings', { customerName })
    
    // Generate a unique customer ID
    const customerId = `CUST${Date.now().toString().slice(-6)}`
    
    // Use settings from existing customers (based on previous search results)
    const customerPayload = {
      CustomerID: { value: customerId },
      CustomerName: { value: customerName },
      CustomerClass: { value: 'CUSTOMER' }, // Try this first, will adjust if needed
      Status: { value: 'Active' },
      
      // Basic contact information
      MainContact: {
        ContactID: { value: `${customerId}-CONTACT` },
        Email: { value: 'test@example.com' },
        Phone1: { value: '555-123-4567' },
        FirstName: { value: 'Test' },
        LastName: { value: 'Contact' },
        CompanyName: { value: customerName }
      },
      
      // Address information
      MainAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Test City' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      
      // Financial settings - use values that work
      CreditLimit: { value: 10000.00 },
      CreditCheck: { value: false },
      
      // Default settings - try common values
      CurrencyID: { value: 'USD' },
      TaxZone: { value: 'AVALARA' },
      Terms: { value: 'PREPAY' }, // Use PREPAY like in quotes
      Branch: { value: 'PU' }, // Use PU like in quotes
      
      // Additional required fields
      ShippingRule: { value: 'Ship Complete' },
      ShippingTerms: { value: 'SALESORDER' },
      ShipVia: { value: 'GROUND' },
      StatementCycleID: { value: 'EOM' },
      StatementType: { value: 'Open Item' },
      PrintDunningLetters: { value: true },
      PrintInvoices: { value: false },
      PrintStatements: { value: false },
      SendInvoicesbyEmail: { value: true },
      SendStatementsbyEmail: { value: true },
      SendDunningLettersbyEmail: { value: false },
      EnableWriteOffs: { value: true },
      WriteOffLimit: { value: 5.0000 },
      OrderPriority: { value: 0 },
      MultiCurrencyStatements: { value: false },
      EnableCurrencyOverride: { value: false },
      EnableRateOverride: { value: false },
      ResidentialDelivery: { value: false },
      SaturdayDelivery: { value: false },
      BillingAddressOverride: { value: false },
      BillingContactOverride: { value: false },
      ShippingAddressOverride: { value: false },
      ShippingContactOverride: { value: false }
    }
    
    logger.info('Creating customer with payload', { customerPayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
    logger.info('Customer creation response', { createResponse })
    
    if (createResponse.error) {
      // If CUSTOMER class doesn't work, try without specifying class
      logger.info('First attempt failed, trying without customer class')
      const simplifiedPayload = {
        CustomerID: { value: customerId },
        CustomerName: { value: customerName },
        Status: { value: 'Active' },
        MainContact: {
          ContactID: { value: `${customerId}-CONTACT` },
          Email: { value: 'test@example.com' },
          Phone1: { value: '555-123-4567' },
          FirstName: { value: 'Test' },
          LastName: { value: 'Contact' },
          CompanyName: { value: customerName }
        },
        MainAddress: {
          AddressLine1: { value: '123 Test Street' },
          City: { value: 'Test City' },
          State: { value: 'CA' },
          PostalCode: { value: '90210' },
          Country: { value: 'US' }
        },
        CurrencyID: { value: 'USD' },
        TaxZone: { value: 'AVALARA' },
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      }
      
      logger.info('Trying simplified customer creation', { simplifiedPayload })
      const simplifiedResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', simplifiedPayload)
      logger.info('Simplified customer creation response', { simplifiedResponse })
      
      if (simplifiedResponse.error) {
        return NextResponse.json({ 
          success: false, 
          message: 'Customer creation failed with both attempts',
          firstError: createResponse.error,
          secondError: simplifiedResponse.error,
          firstResult: createResponse,
          secondResult: simplifiedResponse
        }, { status: 500 })
      }
      
      const createdCustomerId = simplifiedResponse.CustomerID || simplifiedResponse.CustomerID
      logger.info('Customer created successfully with simplified approach', { createdCustomerId })
      
      return NextResponse.json({ 
        success: true, 
        message: 'Customer created successfully with simplified approach',
        customer: {
          id: createdCustomerId,
          name: customerName,
          response: simplifiedResponse
        }
      })
    }
    
    const createdCustomerId = createResponse.CustomerID || createResponse.CustomerID
    logger.info('Customer created successfully', { createdCustomerId })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Customer created successfully',
      customer: {
        id: createdCustomerId,
        name: customerName,
        response: createResponse
      }
    })
  } catch (error) {
    logger.error('Customer creation failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Customer creation failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
