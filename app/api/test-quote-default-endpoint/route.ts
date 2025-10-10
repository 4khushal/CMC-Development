import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation using Default endpoint instead of Salesforce', { quoteNumber })
    
    // Try using the Default endpoint instead of Salesforce
    const quotePayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Default endpoint test quote ${quoteNumber}` },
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
    
    logger.info('Creating quote using Default endpoint', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response from Default endpoint', { createResponse })
    
    if (!createResponse.OrderNbr && !createResponse.QuoteNbr) {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote using Default endpoint',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully using Default endpoint', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the quote created with Default endpoint')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for Default endpoint quote', { fetchResponse })
    
    // Try to search for it
    logger.info('Searching for the quote in recent quotes')
    try {
      const searchResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=5', 'GET')
      
      let quotes = []
      if (Array.isArray(searchResponse)) {
        quotes = searchResponse
      } else if (searchResponse.value && Array.isArray(searchResponse.value)) {
        quotes = searchResponse.value
      } else if (searchResponse.OrderNbr) {
        quotes = [searchResponse]
      }
      
      const foundOurQuote = quotes.some((q: any) => 
        (q.OrderNbr?.value === createdQuoteNumber) || 
        (q.QuoteNbr?.value === createdQuoteNumber)
      )
      
      logger.info('Search results for Default endpoint quote', { 
        totalQuotes: quotes.length, 
        foundOurQuote,
        recentQuotes: quotes.map((q: any) => ({
          orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
          status: q.Status?.value,
          date: q.Date?.value
        }))
      })
      
      return NextResponse.json({ 
        success: true, 
        message: 'Default endpoint quote test completed',
        createdQuote: {
          number: createdQuoteNumber,
          response: createResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchResult: foundOurQuote ? 'Found in search' : 'Not found in search',
        recentQuotes: quotes.map((q: any) => ({
          orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
          status: q.Status?.value,
          date: q.Date?.value
        }))
      })
    } catch (searchError) {
      logger.error('Search failed for Default endpoint quote', { error: searchError instanceof Error ? searchError.message : 'Unknown error' })
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created with Default endpoint but search failed',
        createdQuote: {
          number: createdQuoteNumber,
          response: createResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchError: searchError instanceof Error ? searchError.message : 'Unknown error'
      })
    }
  } catch (error) {
    logger.error('Default endpoint quote test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Default endpoint quote test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
