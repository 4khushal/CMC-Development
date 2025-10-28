import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Creating quote with proper Acumatica validation handling')

    // Create a quote that will pass Acumatica validation
    const crmQuote = {
      id: `quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customerId: '1000093', // RTMEX INC - known valid customer
      customerName: 'RTMEX INC',
      description: 'Quote from CRM with proper validation',
      totalAmount: 100,
      terms: 'PREPAY', // Use PREPAY which is valid
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'DRAFT',
      opportunityId: 'test-opp-123',
      accountId: 'test-account-123',
      contactId: 'test-contact-123',
      salespersonId: '200105', // Use valid salesperson ID
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      notes: 'Quote created from CRM',
      externalRef: `CRM-VALID-${Date.now()}`,
      acumaticaQuoteId: null,
      acumaticaOrderId: null,
      syncedAt: null,
      syncStatus: 'PENDING'
    }

    const crmLines = [
      {
        id: `line-${Date.now()}-1`,
        quoteId: crmQuote.id,
        inventoryId: '301-20-5.25-5.5RD', // Use valid inventory ID
        description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET',
        quantity: 1,
        unitPrice: 100,
        lineTotal: 100,
        discountPercent: 0,
        taxAmount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]

    // Create Acumatica payload with proper validation handling
    const acumaticaPayload = {
      CustomerID: { value: crmQuote.customerId },
      ExternalRef: { value: crmQuote.externalRef },
      OrderType: { value: 'QT' },
      Description: { value: crmQuote.description },
      FinancialSettings: {
        Terms: { value: crmQuote.terms },
        Branch: { value: 'PU' }, // Use PU branch which is valid
        Owner: { value: crmQuote.salespersonId }
      },
      CuryOrderTotal: { value: crmQuote.totalAmount },
      CuryLineTotal: { value: crmQuote.totalAmount },
      OrderTotal: { value: crmQuote.totalAmount },
      ControlTotal: { value: crmQuote.totalAmount },
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      // Tax validation settings
      IsTaxValid: { value: true },
      TaxTotal: { value: 0 },
      CuryTaxTotal: { value: 0 },
      // Margin calculation settings
      CuryMarginAmt: { value: 0 }, // Set to 0 to avoid margin calculation issues
      // Location and shipping settings
      LocationID: { value: 'MAIN' },
      ShipVia: { value: 'GROUND' },
      // Details with proper settings
      Details: crmLines.map((line, index) => ({
        InventoryID: { value: line.inventoryId },
        Description: { value: line.description },
        Qty: { value: line.quantity },
        OrderQty: { value: line.quantity },
        UOM: { value: 'EA' },
        UnitPrice: { value: line.unitPrice },
        DiscountPct: { value: line.discountPercent },
        CuryLineTotal: { value: line.lineTotal },
        CuryExtPrice: { value: line.lineTotal },
        Branch: { value: 'PU' },
        WarehouseID: { value: 'LOSOLIVOS' },
        LineNbr: { value: index + 1 },
        LineType: { value: 'Goods for Inventory' },
        // Set proper cost to avoid margin calculation issues
        UnitCost: { value: 50 }, // Set a reasonable unit cost
        // Tax settings
        TaxCategory: { value: 'TAXABLE' },
        TaxZone: { value: 'AVALARA' }
      }))
    }

    logger.info('Sending validated payload to Acumatica', { 
      externalRef: crmQuote.externalRef,
      customerId: crmQuote.customerId,
      totalAmount: crmQuote.totalAmount
    })

    // Try to create the quote in Acumatica
    const acumaticaResponse = await acumaticaClient.createOrUpdateQuote(acumaticaPayload, true) // Force Salesforce endpoint

    if (acumaticaResponse.success) {
      logger.info('Quote created successfully in Acumatica', {
        quoteId: crmQuote.id,
        acumaticaQuoteId: acumaticaResponse.id || acumaticaResponse.quoteNumber,
        status: acumaticaResponse.status
      })

      return NextResponse.json({
        success: true,
        message: 'Quote created successfully in Acumatica!',
        crmQuoteId: crmQuote.id,
        acumaticaQuoteId: acumaticaResponse.id || acumaticaResponse.quoteNumber,
        quoteNumber: acumaticaResponse.quoteNumber,
        orderNumber: acumaticaResponse.orderNumber,
        externalRef: crmQuote.externalRef,
        status: acumaticaResponse.status || 'Created',
        totalAmount: crmQuote.totalAmount,
        customerName: crmQuote.customerName,
        linesCount: crmLines.length,
        note: acumaticaResponse.status === 'On Hold' ? 'Quote created but on hold pending approval' : 'Quote created successfully',
        acumaticaResponse: acumaticaResponse
      })
    } else {
      logger.error('Failed to create quote in Acumatica', {
        error: acumaticaResponse.error,
        fullError: acumaticaResponse.fullError
      })

      return NextResponse.json({
        success: false,
        message: 'Failed to create quote in Acumatica',
        error: acumaticaResponse.error,
        fullError: acumaticaResponse.fullError,
        crmQuoteId: crmQuote.id,
        externalRef: crmQuote.externalRef
      }, { status: 400 })
    }

  } catch (error) {
    logger.error('Error creating quote with Acumatica validation', { error })
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
