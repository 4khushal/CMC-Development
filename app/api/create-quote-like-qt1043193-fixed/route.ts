import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Creating quote similar to QT1043193 structure (two-step approach)', { quoteNumber })
    
    // Use the same customer ID as QT1043193
    const customerId = '1052469'
    
    // Step 1: Create main quote with the exact same structure as QT1043193
    const mainQuotePayload = {
      CustomerID: { value: customerId },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 1000.00 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: '' },
      Date: { value: '2025-09-23' },
      Description: { value: '' },
      OrderType: { value: 'QT' },
      
      // Match QT1043193 exactly
      Status: { value: 'On Hold' },
      Hold: { value: true },
      
      // Address overrides like QT1043193
      BillToAddressOverride: { value: true },
      ShipToAddressOverride: { value: true },
      BillToContactOverride: { value: true },
      ShipToContactOverride: { value: true },
      
      RequestedOn: { value: '2025-09-23' },
      ShipVia: { value: 'CCWOLWDA' },
      
      // Financial settings like QT1043193
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 1000.00 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: '2025-09-23' },
      
      // Tax settings like QT1043193
      TaxTotal: { value: 0.00 },
      ControlTotal: { value: 1000.00 },
      OrderedQty: { value: 1 },
      
      // Location settings like QT1043193
      LocationID: { value: 'MAIN' },
      
      // Custom section like QT1043193 (empty)
      custom: {}
    }
    
    logger.info('Step 1: Creating main quote with QT1043193 structure', { mainQuotePayload })
    const mainQuoteResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', mainQuotePayload)
    logger.info('Main quote creation response', { mainQuoteResponse })
    
    if (mainQuoteResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Main quote creation failed',
        error: mainQuoteResponse.error,
        result: mainQuoteResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = mainQuoteResponse.OrderNbr || mainQuoteResponse.QuoteNbr
    logger.info('Main quote created successfully', { createdQuoteNumber })
    
    // Step 2: Add line items using separate call
    logger.info('Step 2: Adding line items similar to QT1043193')
    const lineItemPayload = {
      OrderNbr: { value: createdQuoteNumber },
      CustomerID: { value: customerId },
      OrderType: { value: 'QT' },
      Details: [
        {
          id: null,
          note: { value: '' },
          Account: { value: '40000' },
          Amount: { value: 500.00 },
          Branch: { value: 'PU' },
          Commissionable: { value: true },
          Completed: { value: false },
          DiscountAmount: { value: 0 },
          DiscountPercent: { value: 0 },
          DiscountedUnitPrice: { value: 500.00 },
          ExtendedPrice: { value: 500.00 },
          FreeItem: { value: false },
          InventoryID: { value: 'BUILD-ITEM-1' },
          LineDescription: { value: 'Test Modern Fiberglass Planter' },
          LineNbr: { value: 1 },
          LineType: { value: 'Goods for Inventory' },
          MarkForPO: { value: false },
          OrderQty: { value: 1 },
          SalespersonID: { value: 'CMC-MF' },
          SchedOrderDate: { value: '2025-09-23' },
          ShipOn: { value: '2025-09-23' },
          ShippingRule: { value: 'Ship Complete' },
          ShipToLocation: { value: 'MAIN' },
          TaxCategory: { value: 'TAXABLE' },
          TaxZone: { value: 'AVALARA' },
          UnitCost: { value: 0 },
          UnitPrice: { value: 500.00 },
          UOM: { value: 'EA' },
          WarehouseID: { value: 'LOSOLIVOS' },
          OvershipThreshold: { value: 100 },
          UndershipThreshold: { value: 100 },
          UnbilledAmount: { value: 500.00 }
        }
      ]
    }
    
    logger.info('Adding line items to quote', { lineItemPayload })
    const lineItemResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', lineItemPayload)
    logger.info('Line items response', { lineItemResponse })
    
    if (lineItemResponse.error) {
      logger.warn('Line items addition failed', { error: lineItemResponse.error })
    }
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the created quote')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response', { fetchResponse })
    
    // Test if it's visible in searches
    logger.info('Testing quote visibility in searches')
    try {
      const searchResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=20', 'GET')
      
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
      
      logger.info('Search visibility test', { 
        totalQuotes: quotes.length, 
        foundOurQuote,
        recentQuotes: quotes.slice(0, 5).map((q: any) => ({
          orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
          status: q.Status?.value,
          date: q.Date?.value,
          customerId: q.CustomerID?.value
        }))
      })
      
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created similar to QT1043193',
        createdQuote: {
          number: createdQuoteNumber,
          mainResponse: mainQuoteResponse,
          lineItemResponse: lineItemResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchVisibility: foundOurQuote ? 'Visible in search' : 'Not visible in search',
        recentQuotes: quotes.slice(0, 5).map((q: any) => ({
          orderNbr: q.OrderNbr?.value || q.QuoteNbr?.value,
          status: q.Status?.value,
          date: q.Date?.value,
          customerId: q.CustomerID?.value
        }))
      })
    } catch (searchError) {
      logger.error('Search visibility test failed', { error: searchError instanceof Error ? searchError.message : 'Unknown error' })
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created similar to QT1043193 but search test failed',
        createdQuote: {
          number: createdQuoteNumber,
          mainResponse: mainQuoteResponse,
          lineItemResponse: lineItemResponse
        },
        fetchResult: fetchResponse ? 'Found' : 'Not found',
        searchError: searchError instanceof Error ? searchError.message : 'Unknown error'
      })
    }
  } catch (error) {
    logger.error('Quote creation similar to QT1043193 failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation similar to QT1043193 failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
