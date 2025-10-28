import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Creating complete quote with all necessary Acumatica fields')

    // Create a comprehensive quote with all required fields
    const crmQuote = {
      id: `quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customerId: '1000093', // RTMEX INC - known valid customer
      customerName: 'RTMEX INC',
      description: 'Complete Quote from CRM with all fields',
      totalAmount: 150,
      terms: 'PREPAY',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'DRAFT',
      opportunityId: 'test-opp-123',
      accountId: 'test-account-123',
      contactId: 'test-contact-123',
      salespersonId: '200105',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Complete quote with all necessary fields',
      externalRef: `CRM-COMPLETE-${Date.now()}`,
      acumaticaQuoteId: null,
      acumaticaOrderId: null,
      syncedAt: null,
      syncStatus: 'PENDING'
    }

    const crmLines = [
      {
        id: `line-${Date.now()}-1`,
        quoteId: crmQuote.id,
        inventoryId: '301-20-5.25-5.5RD',
        description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET - TAPERED ROUND POLE',
        quantity: 1,
        unitPrice: 150,
        lineTotal: 150,
        discountPercent: 0,
        taxAmount: 0,
        unitCost: 75, // Set proper unit cost
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]

    // Create comprehensive Acumatica payload with ALL necessary fields
    const acumaticaPayload = {
      // Basic quote information
      CustomerID: { value: crmQuote.customerId },
      ExternalRef: { value: crmQuote.externalRef },
      OrderType: { value: 'QT' },
      Description: { value: crmQuote.description },
      
      // Financial settings with all required fields
      FinancialSettings: {
        Terms: { value: crmQuote.terms },
        Branch: { value: 'PU' },
        Owner: { value: crmQuote.salespersonId },
        CustomerTaxZone: { value: 'AVALARA' },
        EntityUsageType: { value: 'Default' },
        OverrideTaxZone: { value: false },
        BillSeparately: { value: false }
      },
      
      // Order totals and calculations
      CuryOrderTotal: { value: crmQuote.totalAmount },
      CuryLineTotal: { value: crmQuote.totalAmount },
      OrderTotal: { value: crmQuote.totalAmount },
      ControlTotal: { value: crmQuote.totalAmount },
      OrderedQty: { value: crmLines.reduce((sum, line) => sum + line.quantity, 0) },
      
      // Tax settings - comprehensive
      IsTaxValid: { value: true },
      TaxTotal: { value: 0 },
      CuryTaxTotal: { value: 0 },
      CuryOpenTaxTotal: { value: 0 },
      TaxZone: { value: 'AVALARA' },
      TaxCalculationMode: { value: 'Line' },
      
      // Margin calculations
      CuryMarginAmt: { value: crmLines.reduce((sum, line) => sum + (line.unitPrice - line.unitCost) * line.quantity, 0) },
      
      // Address settings
      BillToAddressOverride: { value: false },
      BillToAddressValidated: { value: true },
      BillToContactOverride: { value: false },
      ShipToAddressOverride: { value: false },
      ShipToAddressValidated: { value: true },
      ShipToContactOverride: { value: false },
      
      // Location and shipping
      LocationID: { value: 'MAIN' },
      ShipVia: { value: 'GROUND' },
      ShippingRule: { value: 'Ship Complete' },
      
      // Dates
      Date: { value: new Date().toISOString().split('T')[0] },
      EffectiveDate: { value: new Date().toISOString().split('T')[0] },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Status and hold settings
      Status: { value: 'Open' },
      Hold: { value: false },
      HoldReason: { value: '' },
      Approved: { value: false },
      
      // Currency settings
      CurrencyID: { value: 'USD' },
      BaseCurrencyID: { value: 'USD' },
      CurrencyRate: { value: 1.0 },
      ReciprocalRate: { value: 1.0 },
      
      // Additional settings
      CreditHold: { value: false },
      DisableAutomaticDiscountUpdate: { value: false },
      
      // Line items with comprehensive details
      Details: crmLines.map((line, index) => ({
        // Basic line information
        InventoryID: { value: line.inventoryId },
        Description: { value: line.description },
        LineDescription: { value: line.description },
        Qty: { value: line.quantity },
        OrderQty: { value: line.quantity },
        UOM: { value: 'EA' },
        LineNbr: { value: index + 1 },
        LineType: { value: 'Goods for Inventory' },
        
        // Pricing
        UnitPrice: { value: line.unitPrice },
        DiscountPct: { value: line.discountPercent },
        DiscountAmount: { value: 0 },
        DiscountedUnitPrice: { value: line.unitPrice },
        CuryLineTotal: { value: line.lineTotal },
        CuryExtPrice: { value: line.lineTotal },
        ExtendedPrice: { value: line.lineTotal },
        Amount: { value: line.lineTotal },
        
        // Cost and margin
        UnitCost: { value: line.unitCost },
        CuryUnitCost: { value: line.unitCost },
        CuryMarginAmt: { value: (line.unitPrice - line.unitCost) * line.quantity },
        AverageCost: { value: line.unitCost },
        
        // Tax settings
        TaxCategory: { value: 'TAXABLE' },
        TaxZone: { value: 'AVALARA' },
        
        // Branch and warehouse
        Branch: { value: 'PU' },
        WarehouseID: { value: 'LOSOLIVOS' },
        Location: { value: 'MAIN' },
        
        // Order settings
        Operation: { value: 'Issue' },
        ShippingRule: { value: 'Ship Complete' },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipOn: { value: new Date().toISOString().split('T')[0] },
        RequestedOn: { value: new Date().toISOString().split('T')[0] },
        
        // Inventory settings
        FreeItem: { value: false },
        ManualDiscount: { value: false },
        MarkForPO: { value: false },
        AutoCreateIssue: { value: false },
        
        // Quantities
        OpenQty: { value: 0 },
        QtyOnShipments: { value: 0 },
        OvershipThreshold: { value: 100.0 },
        UndershipThreshold: { value: 100.0 },
        
        // Financial
        Commissionable: { value: true },
        Completed: { value: false },
        UnbilledAmount: { value: line.lineTotal },
        
        // Additional fields
        CustomerOrderNbr: { value: '' },
        POSource: { value: '' },
        ReasonCode: { value: '' },
        SalespersonID: { value: crmQuote.salespersonId },
        Account: { value: '40017' } // Default revenue account
      }))
    }

    logger.info('Sending complete payload to Acumatica', { 
      externalRef: crmQuote.externalRef,
      customerId: crmQuote.customerId,
      totalAmount: crmQuote.totalAmount,
      linesCount: crmLines.length
    })

    // Try to create the quote in Acumatica
    const acumaticaResponse = await acumaticaClient.createOrUpdateQuote(acumaticaPayload, true) // Force Salesforce endpoint

    if (acumaticaResponse.success) {
      logger.info('Complete quote created successfully in Acumatica', {
        quoteId: crmQuote.id,
        acumaticaQuoteId: acumaticaResponse.id || acumaticaResponse.quoteNumber,
        status: acumaticaResponse.status
      })

      return NextResponse.json({
        success: true,
        message: 'Complete quote created successfully in Acumatica!',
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
        acumaticaResponse: acumaticaResponse,
        // Include the complete payload for reference
        payload: acumaticaPayload
      })
    } else {
      logger.error('Failed to create complete quote in Acumatica', {
        error: acumaticaResponse.error,
        fullError: acumaticaResponse.fullError
      })

      return NextResponse.json({
        success: false,
        message: 'Failed to create complete quote in Acumatica',
        error: acumaticaResponse.error,
        fullError: acumaticaResponse.fullError,
        crmQuoteId: crmQuote.id,
        externalRef: crmQuote.externalRef,
        payload: acumaticaPayload
      }, { status: 400 })
    }

  } catch (error) {
    logger.error('Error creating complete quote', { error })
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
