import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote with IsSpecialOrder field in Acumatica...')
    
    // Use the exact same structure as Salesforce but add IsSpecialOrder
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `QT${Date.now()}` },
      OrderTotal: { value: 100.00 },
      CustomerOrder: { value: `CRM-${Date.now()}` },
      ExternalRef: { value: 'RTMEX INC' }, // Using account name like Salesforce
      Date: { value: new Date().toISOString().split('T')[0] }, // Note: Salesforce uses 'Date' not 'AccQuoteDate'
      Description: { value: 'Test Quote with IsSpecialOrder field' },
      OrderType: { value: 'QT' },
      
      // Add IsSpecialOrder field that Acumatica requires
      IsSpecialOrder: { value: false },
      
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
      UsrCCSubTotal: { value: 100.00 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] },
      
      // Line items using Salesforce structure with required fields
      Details: [{
        id: null, // For insert
        note: { value: '' },
        ExpirationDate: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
        OrderType: { value: 'QT' },
        Amount: { value: 100.00 },
        Branch: { value: 'PU' }, // Using opportunity brand
        Commissionable: { value: true },
        DiscountedUnitPrice: { value: 100.00 },
        DiscountPercent: { value: 0 },
        InventoryID: { value: 'TEST-ITEM' }, // Using a simple test item
        LineDescription: { value: 'Test Product with IsSpecialOrder field' },
        SalesforceId: { value: 'test-salesforce-id' },
        OrderQty: { value: 1 },
        SalespersonID: { value: 'CMC-BM' }, // Default salesperson like Salesforce
        UnitCost: { value: 50.00 },
        UnitPrice: { value: 100.00 },
        CustomerOrderNbr: { value: `CRM-${Date.now()}` },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipToLocation: { value: 'CA' },
        TaxZone: { value: 'AVALARA' },
        ManualPrice: { value: true },
        // Add required fields
        UOM: { value: 'EA' },
        WarehouseID: { value: 'MAIN' }
      }]
    }
    
    logger.info('Sending quote with IsSpecialOrder to Acumatica', { payload: quotePayload })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully with IsSpecialOrder field!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote with IsSpecialOrder field',
        error: response.error,
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote with IsSpecialOrder field in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
