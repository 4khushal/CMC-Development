import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { acumaticaClient } from '@/lib/acumatica'
import { mapAcumaticaQuoteToCRM } from '@/lib/acumatica-mapping'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber } = await req.json()
    
    if (!quoteNumber) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number is required' 
      }, { status: 400 })
    }

    logger.info('Importing quote from Acumatica (simple version)', { quoteNumber })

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

    // Try to find an existing opportunity to use
    const existingOpportunity = await prisma.opportunity.findFirst()
    
    if (!existingOpportunity) {
      return NextResponse.json({ 
        success: false, 
        message: 'No existing opportunities found. Please create an opportunity first.' 
      }, { status: 400 })
    }

    logger.info('Using existing opportunity', { opportunityId: existingOpportunity.id })

    // Create the quote in the CRM database
    const newQuote = await prisma.quote.create({
      data: {
        ...crmQuoteData,
        opportunityId: existingOpportunity.id,
        acumaticaQuoteId: quoteNumber,
        syncStatus: 'SUCCESS',
        // Ensure all required fields are present
        number: crmQuoteData.number || `IMPORTED-${quoteNumber}`,
        amount: crmQuoteData.amount || 0,
        billTo: crmQuoteData.billTo || {},
        shipTo: crmQuoteData.shipTo || {},
        headerDiscountPct: crmQuoteData.headerDiscountPct || 0,
        tax: crmQuoteData.tax || 0,
        shipping: crmQuoteData.shipping || 0,
        // Add Acumatica-specific fields
        orderType: crmQuoteData.orderType,
        status: crmQuoteData.status,
        customerIdAcu: crmQuoteData.customerIdAcu,
        externalRef: crmQuoteData.externalRef,
        description: crmQuoteData.description,
        shipVia: crmQuoteData.shipVia,
        locationId: crmQuoteData.locationId,
        approved: crmQuoteData.approved,
        hold: crmQuoteData.hold,
        orderTotal: crmQuoteData.orderTotal,
        taxTotal: crmQuoteData.taxTotal,
        controlTotal: crmQuoteData.controlTotal,
        orderedQty: crmQuoteData.orderedQty,
        currencyId: crmQuoteData.currencyId,
        branch: crmQuoteData.branch,
        salespersonId: crmQuoteData.salespersonId,
        // Handle line items
        lines: {
          create: (crmQuoteData.lineItems || []).map((line: any, index: number) => ({
            productId: line.productId || `IMPORTED-PRODUCT-${index}`,
            quantity: line.quantity || 0,
            unitPrice: line.unitPrice || 0,
            lineTotal: line.lineTotal || 0,
            discountPct: line.discountPct || 0,
            brand: line.brand || 'UNKNOWN',
            // Add Acumatica line item fields
            inventoryId: line.inventoryId,
            lineDescription: line.lineDescription,
            orderQty: line.orderQty,
            extendedPrice: line.extendedPrice,
            taxCategory: line.taxCategory,
            taxZone: line.taxZone,
            uom: line.uom,
            warehouseId: line.warehouseId,
            branch: line.branch,
            salespersonId: line.salespersonId,
            lineNbr: line.lineNbr,
            lineType: line.lineType,
            account: line.account,
            unitCost: line.unitCost,
            averageCost: line.averageCost,
            discountAmount: line.discountAmount,
            discountedUnitPrice: line.discountedUnitPrice,
            completed: line.completed,
            commissionable: line.commissionable,
            freeItem: line.freeItem,
            markForPO: line.markForPO,
            openQty: line.openQty,
            qtyOnShipments: line.qtyOnShipments,
            requestedOn: line.requestedOn,
            schedOrderDate: line.schedOrderDate,
            shipOn: line.shipOn,
            shippingRule: line.shippingRule,
            shipToLocation: line.shipToLocation,
            unbilledAmount: line.unbilledAmount,
            overshipThreshold: line.overshipThreshold,
            undershipThreshold: line.undershipThreshold,
          }))
        }
      },
      include: {
        lines: true,
        opportunity: true
      },
    })

    logger.info('Quote imported successfully', { 
      quoteId: newQuote.id, 
      acumaticaQuoteId: quoteNumber,
      opportunityId: existingOpportunity.id,
      lineItemsCount: newQuote.lines.length
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Quote imported successfully from Acumatica',
      quote: newQuote,
      opportunity: existingOpportunity
    })
  } catch (error) {
    logger.error('Failed to import quote from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
