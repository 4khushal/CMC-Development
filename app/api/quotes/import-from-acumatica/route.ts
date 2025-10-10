import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { acumaticaClient } from '@/lib/acumatica'
import { mapAcumaticaQuoteToCRM } from '@/lib/acumatica-mapping'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { acumaticaQuoteNumber, opportunityId } = await req.json()

    if (!acumaticaQuoteNumber || !opportunityId) {
      return NextResponse.json({ error: 'Acumatica quote number and opportunity ID are required' }, { status: 400 })
    }

    logger.info('Attempting to import quote from Acumatica', { acumaticaQuoteNumber, opportunityId })

    // Fetch the quote from Acumatica
    const acumaticaQuote = await acumaticaClient.getQuoteByNumber(acumaticaQuoteNumber)

    if (!acumaticaQuote) {
      return NextResponse.json({ error: 'Acumatica quote not found' }, { status: 404 })
    }

    // Map Acumatica quote to CRM format
    const crmQuoteData = mapAcumaticaQuoteToCRM(acumaticaQuote)

    // Create the quote in the CRM database
    const newQuote = await prisma.quote.create({
      data: {
        ...crmQuoteData,
        opportunityId: opportunityId,
        acumaticaQuoteId: acumaticaQuoteNumber,
        syncStatus: 'SUCCESS', // Mark as successfully imported
        // Ensure all required fields are present or have defaults
        number: crmQuoteData.number || `IMPORTED-${acumaticaQuoteNumber}`,
        amount: crmQuoteData.amount || 0,
        billTo: crmQuoteData.billTo || {},
        shipTo: crmQuoteData.shipTo || {},
        headerDiscountPct: crmQuoteData.headerDiscountPct || 0,
        tax: crmQuoteData.tax || 0,
        shipping: crmQuoteData.shipping || 0,
        // Add other Acumatica-specific fields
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
        // Handle line items separately if needed
        lines: {
          create: crmQuoteData.lineItems.map((line: any) => ({
            productId: line.productId || 'UNKNOWN_PRODUCT', // Placeholder
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
            discountPct: line.discountPct,
            brand: line.brand || 'UNKNOWN', // Placeholder
            // Add other Acumatica line item fields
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
      },
    })

    logger.info('Quote imported successfully', { quoteId: newQuote.id, acumaticaQuoteId: acumaticaQuoteNumber })
    return NextResponse.json({ success: true, quote: newQuote })
  } catch (error) {
    logger.error('Failed to import quote from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}