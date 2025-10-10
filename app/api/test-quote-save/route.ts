import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    logger.info('Testing quote creation and save process', { quoteNumber })
    
    // Step 1: Create quote with existing customer
    const quotePayload = {
      CustomerID: { value: '1094924' },
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Save test quote ${quoteNumber}` },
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
    
    logger.info('Step 1: Creating quote', { quotePayload })
    const createResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response', { createResponse })
    
    if (createResponse.error) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote creation failed',
        error: createResponse.error,
        result: createResponse
      }, { status: 500 })
    }
    
    const createdQuoteNumber = createResponse.OrderNbr || createResponse.QuoteNbr
    logger.info('Quote created successfully', { createdQuoteNumber })
    
    // Step 2: Try to "save" the quote using POST method
    logger.info('Step 2: Trying to save the quote using POST method')
    try {
      const savePayload = {
        OrderNbr: { value: createdQuoteNumber },
        Status: { value: 'Draft' },
        Hold: { value: false }, // Try to remove hold
        Approved: { value: false }
      }
      
      const saveResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'POST', savePayload)
      logger.info('Save response', { saveResponse })
    } catch (saveError) {
      logger.warn('Save attempt failed', { error: saveError instanceof Error ? saveError.message : 'Unknown error' })
    }
    
    // Step 3: Try to "commit" the quote using PATCH method
    logger.info('Step 3: Trying to commit the quote using PATCH method')
    try {
      const commitPayload = {
        OrderNbr: { value: createdQuoteNumber },
        Status: { value: 'Draft' },
        Hold: { value: false },
        Approved: { value: false }
      }
      
      const commitResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PATCH', commitPayload)
      logger.info('Commit response', { commitResponse })
    } catch (commitError) {
      logger.warn('Commit attempt failed', { error: commitError instanceof Error ? commitError.message : 'Unknown error' })
    }
    
    // Step 4: Wait and try to fetch
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Step 5: Try to fetch the quote
    logger.info('Step 4: Trying to fetch the quote after save/commit attempts')
    const fetchResponse = await acumaticaClient.getQuoteByNumber(createdQuoteNumber)
    logger.info('Fetch response after save/commit', { fetchResponse })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Quote save test completed',
      createdQuote: {
        number: createdQuoteNumber,
        response: createResponse
      },
      fetchResult: fetchResponse ? 'Found' : 'Not found',
      error: createResponse.error || null
    })
  } catch (error) {
    logger.error('Quote save test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Quote save test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
