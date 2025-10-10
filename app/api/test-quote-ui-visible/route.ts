import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation that should be visible in Acumatica UI', { quoteNumber })
    
    // Use a customer ID that exists and try to match the exact structure of visible quotes
    const existingCustomerId = '1094924' // This customer has visible quotes
    
    // Try to match the structure of quotes that ARE visible in the UI
    // Looking at the visible quotes, they have specific patterns
    const quotePayload = {
      CustomerID: { value: existingCustomerId },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100.00 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: '2024-12-31' }, // Use 2024 date like visible quotes
      Description: { value: `UI visible test quote ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      // Try to match the status of visible quotes - they are "Completed", "Canceled", "On Hold"
      // Let's try "Draft" first, then we can change it
      Status: { value: 'Draft' },
      
      // Don't override addresses - let Acumatica use customer defaults
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: '2024-12-31' },
      ShipVia: { value: 'GROUND' },
      
      // Use the same financial settings as visible quotes
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100.00 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: '2024-12-31' },
      
      // Try to match the custom section from visible quotes
      custom: {
        Document: {
          AttributeHANDEMAIL: { value: false },
          AttributeCCINFO: { value: false },
          AttributePAYMENTEMA: { value: null },
          AttributeRSMCONFIRM: { value: false },
          AttributeEMAILDFA: { value: 'test@rtmex.com' },
          AttributeCLOSEDATE: { value: '2025-01-31' },
          AttributeDFASENT: { value: false },
          AttributeDRAWRQDATE: { value: null },
          AttributePONUMBER: { value: `CRM-${quoteNumber}` }
        }
      }
    }
    
    logger.info('Creating quote that should be visible in UI', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response for UI visibility', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote creation failed for UI visibility',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully for UI visibility', { createdQuoteNumber })
    
    // Step 2: Try to change the status to make it more visible
    logger.info('Trying to change quote status to make it more visible')
    try {
      const statusUpdatePayload = {
        OrderNbr: { value: createdQuoteNumber },
        Status: { value: 'Draft' }, // Try Draft status
        Hold: { value: false }, // Try to remove hold
        Approved: { value: false }
      }
      
      const statusResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PATCH', statusUpdatePayload)
      logger.info('Status update response', { statusResponse })
    } catch (statusError) {
      logger.warn('Status update failed', { error: statusError instanceof Error ? statusError.message : 'Unknown error' })
    }
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the quote for UI visibility')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for UI visibility quote', { fetchResponse })
    
    // Try different search approaches to see if it's visible
    logger.info('Testing different search approaches for UI visibility')
    const searchTests = [
      {
        name: 'Direct quote search',
        query: `/entity/Default/20.200.001/SalesOrder?$filter=OrderNbr eq '${createdQuoteNumber}'&$top=10`
      },
      {
        name: 'QT quotes with recent date',
        query: `/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq 'QT' and Date ge 2024-12-01&$top=20`
      },
      {
        name: 'All quotes with recent date',
        query: `/entity/Default/20.200.001/SalesOrder?$filter=Date ge 2024-12-01&$top=20`
      },
      {
        name: 'All quotes ordered by date desc',
        query: `/entity/Default/20.200.001/SalesOrder?$orderby=Date desc&$top=20`
      }
    ]
    
    const searchResults = []
    
    for (const test of searchTests) {
      try {
        logger.info(`Testing search: ${test.name}`)
        const response = await acumaticaClient.makeRequest(test.query, 'GET')
        
        let quotes = []
        if (Array.isArray(response)) {
          quotes = response
        } else if (response.value && Array.isArray(response.value)) {
          quotes = response.value
        } else if (response.OrderNbr) {
          quotes = [response]
        }
        
        const foundOurQuote = quotes.some((q: any) => 
          (q.OrderNbr?.value === (typeof createdQuoteNumber === 'string' ? createdQuoteNumber : createdQuoteNumber.value)) || 
          (q.QuoteNbr?.value === (typeof createdQuoteNumber === 'string' ? createdQuoteNumber : createdQuoteNumber.value))
        )
        
        searchResults.push({
          test: test.name,
          query: test.query,
          count: quotes.length,
          foundOurQuote,
          sampleQuotes: quotes.slice(0, 3).map((q: any) => ({
            orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
            status: q.Status?.value,
            date: q.Date?.value,
            customerId: q.CustomerID?.value
          }))
        })
        
        logger.info(`Search test ${test.name} completed`, { count: quotes.length, foundOurQuote })
      } catch (searchError) {
        logger.warn(`Search test ${test.name} failed`, { error: searchError instanceof Error ? searchError.message : 'Unknown error' })
        searchResults.push({
          test: test.name,
          query: test.query,
          count: 0,
          foundOurQuote: false,
          error: searchError instanceof Error ? searchError.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote creation for UI visibility completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      fetchResult: fetchResponse ? 'Found' : 'Not found',
      searchResults: searchResults
    })
  } catch (error) {
    logger.error('Quote creation for UI visibility failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation for UI visibility failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
