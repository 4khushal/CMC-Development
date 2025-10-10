import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote using Salesforce two-step approach in Acumatica...')
    
    // Step 1: Create the main quote (without line items) - exactly like Salesforce
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `QT${Date.now()}` },
      OrderTotal: { value: 0 }, // Start with 0, will be updated when line items are added
      CustomerOrder: { value: `CRM-${Date.now()}` },
      ExternalRef: { value: 'RTMEX INC' }, // Using account name like Salesforce
      Date: { value: new Date().toISOString().split('T')[0] }, // Note: Salesforce uses 'Date' not 'AccQuoteDate'
      Description: { value: 'Test Quote using Salesforce two-step approach' },
      OrderType: { value: 'QT' },
      
      // Address overrides like Salesforce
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
      
      // Contact overrides like Salesforce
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
      Status: { value: 'Draft' },
      
      ShippingSettings: {
        ShipVia: { value: 'GROUND' }
      },
      
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      // Custom section like Salesforce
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
          AttributePONUMBER: { value: `CRM-${Date.now()}` }
        }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 0 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
      
      // NO Details array - Salesforce creates quote first, then adds line items separately
    }
    
    logger.info('Step 1: Creating main quote in Acumatica', { payload: quotePayload })
    
    const quoteResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response', { quoteResponse })

    if (!quoteResponse.QuoteNbr && !quoteResponse.OrderNbr) {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create main quote',
        error: quoteResponse.error,
        result: quoteResponse
      }, { status: 500 })
    }

    const quoteNumber = quoteResponse.QuoteNbr || quoteResponse.OrderNbr
    logger.info('Step 1 successful, quote created', { quoteNumber })

    // Step 2: Add line items using the exact Salesforce structure
    const lineItemPayload = {
      OrderNbr: { value: quoteNumber },
      CustomerID: { value: '1000093' },
      OrderType: { value: 'QT' },
      Details: [{
        id: null, // For insert
        note: { value: '' },
        ExpirationDate: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
        OrderType: { value: 'QT' },
        Amount: { value: 100.00 },
        Branch: { value: 'PU' },
        Commissionable: { value: true },
        DiscountedUnitPrice: { value: 100.00 },
        DiscountPercent: { value: 0 },
        InventoryID: { value: 'TEST-ITEM' },
        LineDescription: { value: 'Test Product using Salesforce two-step approach' },
        LineNbr: { value: 1 },
        OrderQty: { value: 1 },
        SalespersonID: { value: 'CMC-BM' },
        UnitCost: { value: 50.00 },
        UnitPrice: { value: 100.00 },
        CustomerOrderNbr: { value: `CRM-${Date.now()}` },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipToLocation: { value: 'CA' },
        TaxZone: { value: 'AVALARA' },
        ManualPrice: { value: true },
        SalesforceId: { value: 'test-salesforce-id' }
      }]
    }
    
    logger.info('Step 2: Adding line items to quote', { payload: lineItemPayload })
    
    const lineItemResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', lineItemPayload)
    logger.info('Line item addition response', { lineItemResponse })

    if (lineItemResponse.QuoteNbr || lineItemResponse.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully using Salesforce two-step approach!',
        quoteNumber: quoteNumber,
        lineItemResult: lineItemResponse,
        result: { quote: quoteResponse, lineItems: lineItemResponse }
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Main quote created but failed to add line items',
        quoteNumber: quoteNumber,
        error: lineItemResponse.error,
        result: { quote: quoteResponse, lineItems: lineItemResponse }
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote using Salesforce two-step approach in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
