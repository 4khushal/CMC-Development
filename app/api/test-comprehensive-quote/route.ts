import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating comprehensive quote with opportunity and account lookup...')

    // Create a comprehensive quote payload using the working structure from Apex class
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `COMPREHENSIVE-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Comprehensive Test Quote with All Fields' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 2500.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-COMPREHENSIVE-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'CRWLWDA' },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'N30' }, // Use new terms format
        Branch: { value: 'PU' }
      },
      
      // Shipping Settings
      ShippingSettings: {
        ShipVia: { value: 'CRWLWDA' }
      },
      
      // Custom fields
      UsrCCSubTotal: { value: 2500.00 },
      CuryPremiumFreightAmt: { value: 150.00 },
      LeadTime: { value: '3-4 Weeks' },
      HoldReason: { value: 'Ready to Convert' },
      
      // Custom document attributes
      custom: {
        Document: {
          AttributeRSMCONFIRM: { value: false },
          AttributePONUMBER: { value: `CRM-COMPREHENSIVE-${Date.now()}` },
          AttributePAYMENTEMA: { value: null },
          AttributeHANDEMAIL: { value: false },
          AttributeEMAILDFA: { value: 'test@rtmex.com' },
          AttributeDRAWRQDATE: { value: null },
          AttributeDFASENT: { value: false },
          AttributeCLOSEDATE: { value: new Date().toISOString().split('T')[0] },
          AttributeCCINFO: { value: false }
        }
      },
      
      // Line items with comprehensive data
      Details: [
        {
          InventoryID: { value: '300-BB-BSXL-40-WH' },
          LineDescription: { value: 'Comprehensive Test Product 1' },
          OrderQty: { value: 2 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 1000.00 },
          DiscountPercent: { value: 5 },
          TaxZone: { value: 'AVALARA' },
          TaxCategory: { value: 'TAXABLE' },
          ExtendedPrice: { value: 1900.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'SBS' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' }
        },
        {
          InventoryID: { value: 'WW-TAP-21' },
          LineDescription: { value: 'Comprehensive Test Product 2' },
          OrderQty: { value: 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 600.00 },
          DiscountPercent: { value: 0 },
          TaxZone: { value: 'AVALARA' },
          TaxCategory: { value: 'TAXABLE' },
          ExtendedPrice: { value: 600.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'HL' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' }
        }
      ]
    }

    logger.info('Sending comprehensive quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value,
      lineItemsCount: quotePayload.Details.length
    })

    // Create quote in Acumatica
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    
    logger.info('Acumatica response received', { 
      success: result.success,
      quoteId: result.id,
      error: result.error
    })

    if (result.success) {
      // Try to fetch the created quote back from Acumatica to verify
      let fetchedQuote = null
      try {
        if (result.id) {
          fetchedQuote = await acumaticaClient.getQuoteByNumber(result.id)
          logger.info('Successfully fetched quote back from Acumatica', {
            quoteNumber: result.id,
            orderTotal: fetchedQuote?.OrderTotal?.value,
            status: fetchedQuote?.Status?.value
          })
        }
      } catch (fetchError) {
        logger.warn('Could not fetch quote back from Acumatica', { 
          error: fetchError instanceof Error ? fetchError.message : 'Unknown error' 
        })
      }

      return NextResponse.json({
        success: true,
        message: 'Comprehensive quote created successfully in Acumatica!',
        acumaticaQuoteNumber: result.id,
        orderNumber: result.id,
        lineGuids: result.lineGuids || [],
        fetchedQuote: fetchedQuote ? {
          orderNbr: fetchedQuote.OrderNbr?.value,
          orderTotal: fetchedQuote.OrderTotal?.value,
          status: fetchedQuote.Status?.value,
          customerId: fetchedQuote.CustomerID?.value,
          description: fetchedQuote.Description?.value,
          shipVia: fetchedQuote.ShipVia?.value,
          terms: fetchedQuote.FinancialSettings?.Terms?.value,
          branch: fetchedQuote.FinancialSettings?.Branch?.value,
          lineItemsCount: fetchedQuote.Details?.length || 0
        } : null,
        originalPayload: quotePayload,
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create comprehensive quote in Acumatica',
        error: result.error,
        fullError: result.fullError,
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create comprehensive quote', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating comprehensive quote',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
