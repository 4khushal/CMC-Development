import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation with exact match to existing quotes', { quoteNumber })
    
    // Use a customer ID that exists in the system (from the search results)
    const existingCustomerId = '1094924' // This customer has multiple quotes in the system
    
    // Try to match the exact structure of existing quotes
    const quotePayload = {
      CustomerID: { value: existingCustomerId },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100.00 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: '2024-12-31' }, // Use 2024 date like existing quotes
      Description: { value: `Exact match test quote ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      // Try different status - existing quotes have "Completed", "Canceled", "On Hold"
      Status: { value: 'Draft' },
      
      // Don't override addresses - let Acumatica use customer defaults
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: '2024-12-31' },
      ShipVia: { value: 'GROUND' },
      
      // Use the same financial settings as existing quotes
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100.00 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: '2024-12-31' },
      
      // Try to match the custom section from existing quotes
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
    
    logger.info('Creating quote with exact match to existing structure', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response with exact match', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote creation failed with exact match',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully with exact match', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the quote with exact match')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for exact match quote', { fetchResponse })
    
    // Also try to search for it in recent quotes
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
        (q.OrderNbr?.value === (typeof createdQuoteNumber === 'string' ? createdQuoteNumber : createdQuoteNumber.value)) || 
        (q.QuoteNbr?.value === (typeof createdQuoteNumber === 'string' ? createdQuoteNumber : createdQuoteNumber.value))
      )
      
      logger.info('Search results for exact match quote', { 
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
        message: 'Quote creation with exact match completed',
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
      logger.error('Search failed for exact match quote', { error: searchError instanceof Error ? searchError.message : 'Unknown error' })
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created with exact match but search failed',
        createdQuote: {
          number: createdQuoteNumber,
          response: createResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchError: searchError instanceof Error ? searchError.message : 'Unknown error'
      })
    }
  } catch (error) {
    logger.error('Quote creation with exact match failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation with exact match failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
