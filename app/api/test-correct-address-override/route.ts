import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Testing correct address override approach using SetValueExt pattern...')

    // Create a quote payload using the correct address override pattern
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `CORRECT-ADDR-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Correct Address Override Test Quote' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 1500.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-CORRECT-ADDR-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      
      // Correct address override pattern - using SetValueExt approach
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: '123 Correct Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: true },
        // Don't set RevisionID - let Acumatica handle it
      },
      
      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: '456 Correct Avenue' },
        AddressLine2: { value: '' },
        City: { value: 'San Francisco' },
        Country: { value: 'US' },
        PostalCode: { value: '94102' },
        State: { value: 'CA' },
        Validated: { value: true },
        // Don't set RevisionID - let Acumatica handle it
      },
      
      // Contact overrides
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: 'Correct Test Billing Company' },
        Attention: { value: 'John Correct' },
        Phone1: { value: '555-123-4567' },
        Email: { value: 'billing@correcttest.com' }
      },
      
      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: 'Correct Test Shipping Company' },
        Attention: { value: 'Jane Correct' },
        Phone1: { value: '555-987-6543' },
        Email: { value: 'shipping@correcttest.com' }
      },
      
      // Shipping Settings
      ShippingSettings: {
        ShipVia: { value: 'CRWLWDA' }
      },
      
      // Line items
      Details: [
        {
          InventoryID: { value: 'WW-TAP-21' },
          Description: { value: 'Correct Address Override Test Product' },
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

    logger.info('Sending correct address override quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value,
      billToOverride: quotePayload.BillToAddressOverride.value,
      shipToOverride: quotePayload.ShipToAddressOverride.value
    })

    // Try both endpoints
    let result
    try {
      // Try Default endpoint first
      result = await acumaticaClient.createOrUpdateQuote(quotePayload, false)
    } catch (error) {
      logger.warn('Default endpoint failed, trying Salesforce', { error })
      result = await acumaticaClient.createOrUpdateQuote(quotePayload, true)
    }
    
    logger.info('Acumatica response received', { 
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
        message: 'Quote created successfully with correct address override approach!',
        acumaticaQuoteNumber: result.id,
        orderNumber: result.id,
        lineGuids: result.lineGuids || [],
        addressOverrideApproach: {
          usedSetValueExtPattern: true,
          billToOverride: quotePayload.BillToAddressOverride.value,
          shipToOverride: quotePayload.ShipToAddressOverride.value,
          removedRevisionID: true,
          setValidatedTrue: true
        },
        fetchedQuote: fetchedQuote ? {
          orderNbr: fetchedQuote.OrderNbr?.value,
          orderTotal: fetchedQuote.OrderTotal?.value,
          status: fetchedQuote.Status?.value,
          customerId: fetchedQuote.CustomerID?.value,
          description: fetchedQuote.Description?.value,
          date: fetchedQuote.Date?.value,
          terms: fetchedQuote.FinancialSettings?.Terms?.value,
          branch: fetchedQuote.FinancialSettings?.Branch?.value,
          shipVia: fetchedQuote.ShipVia?.value,
          lineItemsCount: fetchedQuote.Details?.length || 0,
          billToAddress: fetchedQuote.BillToAddress ? {
            addressLine1: fetchedQuote.BillToAddress.AddressLine1?.value,
            city: fetchedQuote.BillToAddress.City?.value,
            state: fetchedQuote.BillToAddress.State?.value,
            postalCode: fetchedQuote.BillToAddress.PostalCode?.value,
            country: fetchedQuote.BillToAddress.Country?.value,
            validated: fetchedQuote.BillToAddress.Validated?.value,
            revisionId: fetchedQuote.BillToAddress.RevisionID?.value
          } : null,
          shipToAddress: fetchedQuote.ShipToAddress ? {
            addressLine1: fetchedQuote.ShipToAddress.AddressLine1?.value,
            city: fetchedQuote.ShipToAddress.City?.value,
            state: fetchedQuote.ShipToAddress.State?.value,
            postalCode: fetchedQuote.ShipToAddress.PostalCode?.value,
            country: fetchedQuote.ShipToAddress.Country?.value,
            validated: fetchedQuote.ShipToAddress.Validated?.value,
            revisionId: fetchedQuote.ShipToAddress.RevisionID?.value
          } : null
        } : null,
        originalPayload: quotePayload,
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create quote with correct address override approach',
        error: result.error,
        fullError: result.fullError,
        addressOverrideApproach: {
          usedSetValueExtPattern: true,
          billToOverride: quotePayload.BillToAddressOverride.value,
          shipToOverride: quotePayload.ShipToAddressOverride.value,
          removedRevisionID: true,
          setValidatedTrue: true
        },
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error({
      stage: 'API',
      userFriendly: 'Failed to create quote with correct address override',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: false
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating quote with correct address override',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
