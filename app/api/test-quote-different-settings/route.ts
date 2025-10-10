import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation with different settings', { quoteNumber })
    
    // Try creating with different company/branch settings
    const quotePayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 50 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Test quote ${quoteNumber} with different settings` },
      OrderType: { value: 'QT' },
      
      // Try different status
      Status: { value: 'Draft' },
      
      // Try different branch
      FinancialSettings: {
        Branch: { value: 'MAIN' }, // Try MAIN instead of PU
        Terms: { value: 'NET30' }
      },
      
      // Minimal required fields
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      
      // Try without custom section
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 50 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
    }
    
    logger.info('Creating quote with different settings', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response', { createResponse })
    
    if (!createResponse.OrderNbr && !createResponse.QuoteNbr) {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try multiple ways to fetch the quote
    const fetchAttempts = [
      `/entity/Default/20.200.001/SalesOrder/QT/${createdQuoteNumber}`,
      `/entity/Default/20.200.001/SalesOrder/${createdQuoteNumber}`,
      `/entity/Salesforce/20.200.001/SalesOrder/QT/${createdQuoteNumber}`,
      `/entity/Salesforce/20.200.001/SalesOrder/${createdQuoteNumber}`
    ]
    
    const fetchResults = []
    for (const endpoint of fetchAttempts) {
      try {
        logger.info(`Trying to fetch quote from: ${endpoint}`)
        const fetchResponse = await acumaticaClient.makeRequest(endpoint, 'GET')
        fetchResults.push({
          endpoint,
          success: true,
          found: !!(fetchResponse.OrderNbr || fetchResponse.QuoteNbr),
          response: fetchResponse
        })
      } catch (error) {
        fetchResults.push({
          endpoint,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote creation test completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      fetchAttempts: fetchResults
    })
  } catch (error) {
    logger.error('Quote creation test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
