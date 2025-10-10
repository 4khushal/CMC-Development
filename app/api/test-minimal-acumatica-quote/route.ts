import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating minimal quote in Acumatica to get quote number...')

    // Create a minimal quote payload that should work with Acumatica
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: `MINIMAL-QT-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Minimal Test Quote for Quote Number' },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: 1000.00 },
      ExternalRef: { value: 'RTMEX INC' },
      CustomerOrder: { value: `CRM-MINIMAL-${Date.now()}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings - use simple terms
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      
      // Line items with minimal required fields
      Details: [
        {
          InventoryID: { value: 'WW-TAP-21' },
          Description: { value: 'Minimal Test Product' },
          OrderQty: { value: 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 1000.00 },
          DiscountPercent: { value: 0 },
          ExtendedPrice: { value: 1000.00 },
          LineType: { value: 'Goods for Inventory' },
          Branch: { value: 'PU' },
          WarehouseID: { value: 'LOSOLIVOS' },
          Operation: { value: 'Issue' },
          ShippingRule: { value: 'Ship Complete' }
        }
      ]
    }

    logger.info('Sending minimal quote to Acumatica', { 
      orderNbr: quotePayload.OrderNbr.value,
      customerId: quotePayload.CustomerID.value
    })

    // Create quote in Acumatica
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    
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
        message: 'Minimal quote created successfully in Acumatica!',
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
          lineItemsCount: fetchedQuote.Details?.length || 0
        } : null,
        originalPayload: quotePayload,
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to create minimal quote in Acumatica',
        error: result.error,
        fullError: result.fullError,
        originalPayload: quotePayload,
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create minimal quote', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred while creating minimal quote',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
