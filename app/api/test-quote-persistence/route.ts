import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote persistence - creating and then searching for it', { quoteNumber })
    
    // Step 1: Create quote
    const quotePayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Persistence test quote ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: false }
      },
      
      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: '123 Test Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: true }
      },
      
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' },
        Email: { value: 'test@rtmex.com' },
        Phone1: { value: '555-1234' }
      },
      
      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' },
        Email: { value: 'test@rtmex.com' },
        Phone1: { value: '555-1234' }
      },
      
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      Status: { value: 'Draft' }, // Try Draft status
      
      ShippingSettings: {
        ShipVia: { value: 'GROUND' }
      },
      
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      custom: {
        Document: {
          AttributeHANDEMAIL: { value: false },
          AttributeCCINFO: { value: false },
          AttributePAYMENTEMA: { value: null },
          AttributeRSMCONFIRM: { value: false },
          AttributeEMAILDFA: { value: 'test@rtmex.com' },
          AttributeCLOSEDATE: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
          AttributeDFASENT: { value: false },
          AttributeDRAWRQDATE: { value: null },
          AttributePONUMBER: { value: `CRM-${quoteNumber}` }
        }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
    }
    
    logger.info('Step 1: Creating quote', { quotePayload })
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
    
    // Step 2: Wait a moment
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Step 3: Try to fetch the quote directly
    logger.info('Step 2: Fetching quote directly', { createdQuoteNumber })
    const directFetch = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Direct fetch result', { directFetch })
    
    // Step 4: Try to search for quotes with different filters
    logger.info('Step 3: Searching for quotes with different filters')
    const searchQueries = [
      '/entity/Default/20.200.001/SalesOrder?$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20',
      '/entity/Default/20.200.001/SalesOrder?$filter=contains(OrderNbr,\'' + createdQuoteNumber + '\')&$top=20',
      '/entity/Salesforce/20.200.001/SalesOrder?$top=20',
      '/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20',
      '/entity/Salesforce/20.200.001/SalesOrder?$filter=contains(OrderNbr,\'' + createdQuoteNumber + '\')&$top=20'
    ]
    
    const searchResults = []
    for (const query of searchQueries) {
      try {
        logger.info(`Searching: ${query}`)
        const searchResponse = await acumaticaClient.makeRequest(query, 'GET')
        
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
        
        searchResults.push({
          query,
          count: quotes.length,
          foundOurQuote,
          quotes: quotes.map((q: any) => ({
            orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
            orderType: q.OrderType?.value,
            status: q.Status?.value,
            customerId: q.CustomerID?.value,
            orderTotal: q.OrderTotal?.value,
            date: q.Date?.value,
            description: q.Description?.value
          }))
        })
      } catch (error) {
        searchResults.push({
          query,
          count: 0,
          foundOurQuote: false,
          quotes: [],
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote persistence test completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      directFetch: directFetch ? 'Found' : 'Not found',
      searchResults
    })
  } catch (error) {
    logger.error('Quote persistence test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote persistence test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
