import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber, customerId } = await req.json()
    
    logger.info('Testing quote creation with existing customer ID', { quoteNumber, customerId })
    
    // Use an existing customer ID from the search results
    const existingCustomerId = customerId || '1094924' // From the search results
    
    const quotePayload = {
      CustomerID: { value: existingCustomerId },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Quote with existing customer ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      Status: { value: 'Draft' },
      
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
    }
    
    logger.info('Creating quote with existing customer', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response with existing customer', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote creation failed with existing customer',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully with existing customer', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the quote with existing customer')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for existing customer quote', { fetchResponse })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote creation with existing customer completed',
      createdQuote: {
        number: createdQuoteNumber,
        customerId: existingCustomerId,
        response: createResponse
      },
      fetchResult: fetchResponse ? 'Found' : 'Not found',
      error: createResponse.error || null
    })
  } catch (error) {
    logger.error('Quote creation with existing customer failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation with existing customer failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
