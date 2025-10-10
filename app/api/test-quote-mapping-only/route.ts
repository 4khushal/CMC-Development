import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { mapAcumaticaQuoteToCRM } from '@/lib/acumatica-mapping'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    if (!quoteNumber) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number is required' 
      }, { status: 400 })
    }

    logger.info('Testing quote mapping from Acumatica', { quoteNumber })

    // Fetch the quote from Acumatica
    const acumaticaQuote = await acumaticaClient.getQuoteByNumber(quoteNumber)

    if (!acumaticaQuote) {
      return NextResponse.json({ error: 'Acumatica quote not found' }, { status: 404 })
    }

    logger.info('Fetched quote from Acumatica', { 
      orderNbr: acumaticaQuote.OrderNbr?.value,
      orderTotal: acumaticaQuote.OrderTotal?.value,
      detailsCount: acumaticaQuote.Details?.length || 0
    })

    // Map Acumatica quote to CRM format
    const crmQuoteData = mapAcumaticaQuoteToCRM(acumaticaQuote)

    logger.info('Mapped quote data', { 
      number: crmQuoteData.number,
      amount: crmQuoteData.amount,
      lineItemsCount: crmQuoteData.lineItems?.length || 0
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Quote mapping completed successfully',
      acumaticaQuote: {
        orderNbr: acumaticaQuote.OrderNbr?.value,
        orderTotal: acumaticaQuote.OrderTotal?.value,
        status: acumaticaQuote.Status?.value,
        customerId: acumaticaQuote.CustomerID?.value,
        detailsCount: acumaticaQuote.Details?.length || 0,
        details: acumaticaQuote.Details?.map((d: any) => ({
          inventoryId: d.InventoryID?.value,
          description: d.LineDescription?.value,
          qty: d.OrderQty?.value,
          unitPrice: d.UnitPrice?.value,
          amount: d.Amount?.value
        }))
      },
      crmQuoteData: {
        number: crmQuoteData.number,
        amount: crmQuoteData.amount,
        status: crmQuoteData.status,
        billTo: crmQuoteData.billTo,
        shipTo: crmQuoteData.shipTo,
        lineItemsCount: crmQuoteData.lineItems?.length || 0,
        lineItems: crmQuoteData.lineItems?.map((line: any) => ({
          inventoryId: line.inventoryId,
          description: line.lineDescription,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.lineTotal
        }))
      }
    })
  } catch (error) {
    logger.error('Failed to map quote from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
