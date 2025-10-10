import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote using Salesforce endpoint with proper address validation...')

    // Create a quote payload specifically for Salesforce endpoint with proper address structure
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `SF-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Salesforce Endpoint Test Quote' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 1500.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-SF-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      
      // Address overrides with proper validation
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: true },
        RevisionID: { value: '1' }
      },
      
      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: '456 Test Avenue' },
        AddressLine2: { value: '' },
        City: { value: 'San Francisco' },
        Country: { value: 'US' },
        PostalCode: { value: '94102' },
        State: { value: 'CA' },
        Validated: { value: true },
        RevisionID: { value: '1' }
      },
      
      // Contact overrides
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: 'Test Billing Company' },
        Attention: { value: 'John Doe' },
        Phone1: { value: '555-123-4567' },
        Email: { value: 'billing@test.com' }
      },
      
      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: 'Test Shipping Company' },
        Attention: { value: 'Jane Smith' },
        Phone1: { value: '555-987-6543' },
        Email: { value: 'shipping@test.com' }
      },
      
      // Line items
      Details: [
        {
          InventoryID: { value: 'WW-TAP-21' },
          Description: { value: 'Salesforce Test Product' },
          OrderQty: { value: 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 1500.00 },
          DiscountPercent: { value: 0 },
          ExtendedPrice: { value: 1500.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'PU' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' }
        }
      ]
    }

    logger.info('Sending Salesforce quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value
    })

    // Force use of Salesforce endpoint
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload, true)
    
    logger.info('Acumatica Salesforce response received', { 
      success: result.success,
      quoteId: result.id,
      error: result.error
    })

    if (result.success) {
      // Try to fetch the created quote back from Acumatica to verify and get full details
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
        message: 'Salesforce quote created successfully in Acumatica!',
        acumaticaQuoteNumber: result.id,
        orderNumber: result.id,
        lineGuids: result.lineGuids || [],
        fetchedQuote: fetchedQuote ? {
          orderNbr: fetchedQuote.OrderNbr?.value,
          orderTotal: fetchedQuote.OrderTotal?.value,
          status: fetchedQuote.Status?.value,
          customerId: fetchedQuote.CustomerID?.value,
          description: fetchedQuote.Description?.value,
          date: fetchedQuote.Date?.value,
          requestedOn: fetchedQuote.RequestedOn?.value,
          terms: fetchedQuote.FinancialSettings?.Terms?.value,
          branch: fetchedQuote.FinancialSettings?.Branch?.value,
          lineItemsCount: fetchedQuote.Details?.length || 0,
          billToAddress: fetchedQuote.BillToAddress ? {
            addressLine1: fetchedQuote.BillToAddress.AddressLine1?.value,
            city: fetchedQuote.BillToAddress.City?.value,
            state: fetchedQuote.BillToAddress.State?.value,
            postalCode: fetchedQuote.BillToAddress.PostalCode?.value,
            country: fetchedQuote.BillToAddress.Country?.value
          } : null,
          shipToAddress: fetchedQuote.ShipToAddress ? {
            addressLine1: fetchedQuote.ShipToAddress.AddressLine1?.value,
            city: fetchedQuote.ShipToAddress.City?.value,
            state: fetchedQuote.ShipToAddress.State?.value,
            postalCode: fetchedQuote.ShipToAddress.PostalCode?.value,
            country: fetchedQuote.ShipToAddress.Country?.value
          } : null
        } : null,
        originalPayload: quotePayload,
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create Salesforce quote in Acumatica',
        error: result.error,
        fullError: result.fullError,
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create Salesforce quote', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating Salesforce quote',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
