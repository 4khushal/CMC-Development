import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote commit - trying to actually save the quote', { quoteNumber })
    
    // Step 1: Create quote with minimal required fields
    const quotePayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Commit test quote ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      // Try different status - maybe Draft gets auto-saved
      Status: { value: 'Draft' },
      
      // Minimal address info
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      
      // Try different financial settings
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      // Try without custom section
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
    }
    
    logger.info('Step 1: Creating quote with minimal fields', { quotePayload })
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
    
    // Step 2: Try to "commit" or "save" the quote using PATCH
    logger.info('Step 2: Trying to commit/save the quote using PATCH')
    try {
      const commitPayload = {
        OrderNbr: { value: createdQuoteNumber },
        Status: { value: 'Draft' }, // Keep as Draft
        Hold: { value: false }, // Try to remove hold
        // Add any other fields that might trigger a save
      }
      
      const commitResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PATCH', commitPayload)
      logger.info('Commit response', { commitResponse })
    } catch (commitError) {
      logger.warn('Commit attempt failed', { error: commitError instanceof Error ? commitError.message : 'Unknown error' })
    }
    
    // Step 3: Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Step 4: Try to fetch the quote
    logger.info('Step 3: Trying to fetch the quote after commit attempt')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response after commit', { fetchResponse })
    
    // Step 5: Try to search for it
    logger.info('Step 4: Searching for the quote in recent quotes')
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
      
      logger.info('Search results', { 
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
        message: 'Quote commit test completed',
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
      logger.error('Search failed', { error: searchError instanceof Error ? searchError.message : 'Unknown error' })
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created but search failed',
        createdQuote: {
          number: createdQuoteNumber,
          response: createResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchError: searchError instanceof Error ? searchError.message : 'Unknown error'
      })
    }
  } catch (error) {
    logger.error('Quote commit test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote commit test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}