import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    logger.info('🧪 Testing quote creation in SANDBOX environment...')

    const now = new Date();
    const futureDate = new Date();
    futureDate.setMonth(now.getMonth() + 1);
    const testQuoteNumber = `QTSANDBOX${Math.floor(Math.random() * 1000)}`

    // Create a simple quote in sandbox
    const testQuotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: testQuoteNumber },
      OrderTotal: { value: 100 },
      CustomerOrder: { value: `CRM-${testQuoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: now.toISOString().split('T')[0] },
      Description: { value: `Sandbox test quote ${testQuoteNumber}` },
      OrderType: { value: 'QT' },
      Status: { value: 'Draft' },
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      BillToContactOverride: { value: false },
      ShipToContactOverride: { value: false },
      RequestedOn: { value: now.toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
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
          AttributeCLOSEDATE: { value: futureDate.toISOString().split('T')[0] },
          AttributeDFASENT: { value: false },
          AttributeDRAWRQDATE: { value: null },
          AttributePONUMBER: { value: `CRM-${testQuoteNumber}` }
        }
      },
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 100 },
      CuryPremiumFreightAmt: { value: 0 },
      UsrCCRequestedTransferDate: { value: now.toISOString().split('T')[0] },
    }

    logger.info('Creating sandbox test quote', { payload: testQuotePayload })
    const createdQuoteResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', testQuotePayload)

    if (!createdQuoteResponse.id) {
      logger.error('Failed to create sandbox test quote', { error: createdQuoteResponse.error })
      return NextResponse.json({ success: false, message: 'Failed to create sandbox test quote', error: createdQuoteResponse.error }, { status: 500 })
    }

    logger.info('Sandbox test quote created successfully!', { createdQuoteResponse })

    // Try to fetch the created quote
    const fetchedQuote = await acumaticaClient.getQuoteByNumber(testQuoteNumber)
    const fetchResult = fetchedQuote ? 'Found' : 'Not found'

    return NextResponse.json({
      success: true,
      message: 'Sandbox quote creation test completed',
      quoteNumber: testQuoteNumber,
      createdQuote: {
        number: createdQuoteResponse.OrderNbr,
        id: createdQuoteResponse.id,
        status: createdQuoteResponse.Status?.value,
        total: createdQuoteResponse.OrderTotal?.value
      },
      fetchResult: fetchResult,
      environment: 'SANDBOX'
    })

  } catch (error) {
    logger.error('Sandbox quote creation test failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Sandbox quote creation test failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
