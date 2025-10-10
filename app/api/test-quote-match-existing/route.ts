import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation matching existing quote structure', { quoteNumber })
    
    // Try to match the structure of existing quotes exactly
    const quotePayload = {
      CustomerID: { value: '1094924' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100.00 }, // Non-zero total
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: '2024-12-31' }, // Use 2024 date instead of 2025
      Description: { value: `Match existing structure ${quoteNumber}` },
      OrderType: { value: 'QT' },
      
      Status: { value: 'Draft' }, // Start as Draft, not On Hold
      
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      
      RequestedOn: { value: '2024-12-31' },
      ShipVia: { value: 'GROUND' },
      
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
    
    logger.info('Creating quote matching existing structure', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response matching existing structure', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote creation failed matching existing structure',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully matching existing structure', { createdQuoteNumber })
    
    // Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Try to fetch the quote
    logger.info('Trying to fetch the quote matching existing structure')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response for existing structure quote', { fetchResponse })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote creation matching existing structure completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      fetchResult: fetchResponse ? 'Found' : 'Not found',
      error: createResponse.error || null
    })
  } catch (error) {
    logger.error('Quote creation matching existing structure failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote creation matching existing structure failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
