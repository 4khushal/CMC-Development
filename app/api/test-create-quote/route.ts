import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating test quote in Acumatica...')
    
    // Create quote payload without address overrides to avoid validation errors
    const quotePayload = {
      CustomerID: { value: '1000093' },
      OrderNbr: { value: `TEST-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote from CRM Integration' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 100.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-TEST-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'CCWLNDA' },
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      ShippingSettings: {
        ShipVia: { value: 'CCWLNDA' }
      },
      UsrCCSubTotal: { value: 100.00 },
      CuryPremiumFreightAmt: { value: 0.00 },
      LeadTime: { value: '2-3 Weeks' },
      HoldReason: { value: 'Ready to Convert' },
      custom: {
        Document: {
          AttributeRSMCONFIRM: { value: false },
          AttributePONUMBER: { value: `CRM-TEST-${Date.now()}` },
          AttributePAYMENTEMA: { value: null },
          AttributeHANDEMAIL: { value: false },
          AttributeEMAILDFA: { value: 'test@example.com' },
          AttributeDRAWRQDATE: { value: null },
          AttributeDFASENT: { value: false },
          AttributeCLOSEDATE: { value: new Date().toISOString().split('T')[0] },
          AttributeCCINFO: { value: false }
        }
      },
      Details: [{
        InventoryID: { value: '300-BB-BSXL-40-WH' },
        LineDescription: { value: 'Test Product from CRM' },
        OrderQty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: 100.00 },
        DiscountPercent: { value: 0 },
        TaxZone: { value: 'AVALARA' },
        TaxCategory: { value: 'TAXABLE' },
        ExtendedPrice: { value: 100.00 },
        LineType: { value: 'Goods for Inventory' },
        Branch: { value: 'SBS' },
        WarehouseID: { value: 'LOSOLIVOS' },
        Operation: { value: 'Issue' },
        ShippingRule: { value: 'Ship Complete' }
      }]
    }
    
    logger.info('Sending quote to Acumatica', { payload: quotePayload })
    
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    logger.info('Acumatica response', { result })

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully in Acumatica!',
        quoteNumber: result.id,
        orderNumber: result.id,
        result: result
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote in Acumatica',
        error: result.error,
        fullError: result.fullError,
        result: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error({
      stage: 'API',
      userFriendly: 'Failed to create quote in Acumatica',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: false
    })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
