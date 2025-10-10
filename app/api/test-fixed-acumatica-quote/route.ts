import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote with fixed Acumatica validation issues...')

    // Create a quote payload that addresses all validation errors
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `FIXED-QT-${Date.now()}` }, // Fixed: Provide OrderNbr
      OrderType: { value: 'QT' },
      Description: { value: 'Fixed Validation Quote' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 1000.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-FIXED-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings - Use valid terms
      FinancialSettings: {
        Terms: { value: 'PREPAY' }, // Fixed: Use valid terms instead of 'NET 30'
        Branch: { value: 'PU' }
      },
      
      // Remove problematic tax fields that cause validation errors
      // CuryOpenTaxTotal, CuryMarginAmt, CuryTaxTotal removed
      
      // Line items with valid inventory ID and proper structure
      Details: [
        {
          InventoryID: { value: 'WW-TAP-21' }, // Fixed: Use valid inventory ID
          Description: { value: 'Fixed Validation Product' },
          OrderQty: { value: 1 }, // Fixed: Provide OrderQty
          UOM: { value: 'EA' },
          UnitPrice: { value: 1000.00 },
          DiscountPercent: { value: 0 },
          ExtendedPrice: { value: 1000.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'PU' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' },
          // Remove problematic fields: CuryUnitCost, CuryMarginAmt, TaxZone, TaxCategory
        }
      ]
    }

    logger.info('Sending fixed quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value,
      inventoryId: quotePayload.Details[0].InventoryID.value,
      terms: quotePayload.FinancialSettings.Terms.value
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
        message: 'Quote created successfully in Acumatica with fixed validation!',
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
        acumaticaResponse: result,
        validationFixes: {
          fixedOrderNbr: true,
          fixedTerms: true,
          fixedInventoryId: true,
          removedTaxFields: true,
          removedMarginFields: true
        }
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create quote in Acumatica with fixed validation',
        error: result.error,
        fullError: result.fullError,
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create fixed quote', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating fixed quote',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
