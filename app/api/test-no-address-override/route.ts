import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote without address overrides to use customer defaults...')

    // Create a quote payload without address overrides - let Acumatica use customer defaults
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `NO-ADDR-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Quote without address overrides - using customer defaults' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 2000.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-NO-ADDR-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      
      // Shipping Settings
      ShippingSettings: {
        ShipVia: { value: 'CRWLWDA' }
      },
      
      // Line items
      Details: [
        {
          InventoryID: { value: 'WW-TAP-21' },
          Description: { value: 'No Address Override Test Product' },
          OrderQty: { value: 2 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 1000.00 },
          DiscountPercent: { value: 0 },
          ExtendedPrice: { value: 2000.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'PU' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' }
        }
      ]
    }

    logger.info('Sending no-address-override quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value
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
        message: 'Quote created successfully in Acumatica without address overrides!',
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
          shipVia: fetchedQuote.ShipVia?.value,
          lineItemsCount: fetchedQuote.Details?.length || 0,
          // Customer default addresses
          billToAddress: fetchedQuote.BillToAddress ? {
            addressLine1: fetchedQuote.BillToAddress.AddressLine1?.value,
            city: fetchedQuote.BillToAddress.City?.value,
            state: fetchedQuote.BillToAddress.State?.value,
            postalCode: fetchedQuote.BillToAddress.PostalCode?.value,
            country: fetchedQuote.BillToAddress.Country?.value,
            validated: fetchedQuote.BillToAddress.Validated?.value
          } : null,
          shipToAddress: fetchedQuote.ShipToAddress ? {
            addressLine1: fetchedQuote.ShipToAddress.AddressLine1?.value,
            city: fetchedQuote.ShipToAddress.City?.value,
            state: fetchedQuote.ShipToAddress.State?.value,
            postalCode: fetchedQuote.ShipToAddress.PostalCode?.value,
            country: fetchedQuote.ShipToAddress.Country?.value,
            validated: fetchedQuote.ShipToAddress.Validated?.value
          } : null
        } : null,
        originalPayload: quotePayload,
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create quote in Acumatica without address overrides',
        error: result.error,
        fullError: result.fullError,
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote without address overrides', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating quote without address overrides',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
