import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote QT12345 in Acumatica...')
    
    // Create quote with specific number QT12345
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: 'QT12345' }, // Specific quote number
      OrderTotal: { value: 0 }, // Start with 0, will be updated when line items are added
      CustomerOrder: { value: 'CRM-QT12345' },
      ExternalRef: { value: 'RTMEX INC' }, // Using account name like Salesforce
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: 'Quote QT12345 from CRM' },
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
          AttributePONUMBER: { value: 'CRM-QT12345' }
        }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 0 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
      
      // NO Details array - Salesforce creates quote first, then adds line items separately
    }
    
    logger.info('Creating quote QT12345 in Acumatica', { payload: quotePayload })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote QT12345 created successfully!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote QT12345',
        error: response.error,
        result: response
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote QT12345 in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
