import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing complete UI flow - Customer and Quote creation')

    // Step 1: Create a test customer
    const customerData = {
      name: 'UI Test Customer Corp',
      type: 'CUSTOMER',
      website: 'https://uitestcustomer.com',
      primaryBrand: 'PU',
      email: 'contact@uitestcustomer.com',
      phone: '(555) 999-8888',
      address: '789 UI Test Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'US',
      industry: 'Technology',
      annualRevenue: 10000000,
      employeeCount: 250,
      description: 'Test customer created from UI flow',
      taxZone: 'AVALARA',
      taxRegistrationId: 'TAX999888'
    }

    logger.info('Step 1: Creating customer', { customerName: customerData.name })

    // Create customer in Acumatica
    const customerPayload = {
      CustomerID: { value: '' }, // Will be generated
      CustomerName: { value: customerData.name },
      CustomerClass: { value: 'CUSTOMER' },
      Status: { value: 'Active' },
      MainContact: {
        ContactID: { value: '' },
        Email: { value: customerData.email },
        Phone1: { value: customerData.phone },
        Attention: { value: 'Main Contact' }
      },
      MainAddress: {
        AddressLine1: { value: customerData.address },
        City: { value: customerData.city },
        State: { value: customerData.state },
        PostalCode: { value: customerData.zipCode },
        Country: { value: customerData.country }
      },
      TaxZone: { value: customerData.taxZone },
      CurrencyID: { value: 'USD' }
    }

    const customerResponse = await acumaticaClient.makeRequest(
      '/entity/Default/20.200.001/Customer',
      'PUT',
      customerPayload
    )

    const customerId = customerResponse.CustomerID?.value || customerResponse.CustomerID || 'CUST-' + Date.now()
    
    logger.info('Customer created successfully', { 
      customerId,
      customerName: customerData.name 
    })

    // Step 2: Create a quote for the customer
    const quoteData = {
      quoteName: 'UI Test Quote for New Customer',
      description: 'Comprehensive quote created from UI flow',
      totalAmount: 750,
      terms: 'N30',
      lineItems: [
        {
          productName: 'UI Test Product 1',
          description: 'High-quality test product from UI',
          quantity: 2,
          unitPrice: 200,
          lineTotal: 400
        },
        {
          productName: 'UI Test Product 2',
          description: 'Premium test product from UI',
          quantity: 1,
          unitPrice: 350,
          lineTotal: 350
        }
      ]
    }

    logger.info('Step 2: Creating quote', { 
      quoteName: quoteData.quoteName,
      customerId 
    })

    // Create comprehensive quote payload
    const quotePayload = {
      CustomerID: { value: customerId },
      OrderNbr: { value: '' }, // Will be generated
      OrderTotal: { value: quoteData.totalAmount },
      CustomerOrder: { value: `UI-TEST-${Date.now()}` },
      ExternalRef: { value: customerData.name },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: quoteData.description },
      OrderType: { value: 'QT' },

      // Address settings
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: customerData.address },
        AddressLine2: { value: '' },
        City: { value: customerData.city },
        Country: { value: customerData.country },
        PostalCode: { value: customerData.zipCode },
        State: { value: customerData.state },
        Validated: { value: false }
      },

      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: customerData.address },
        AddressLine2: { value: '' },
        City: { value: customerData.city },
        Country: { value: customerData.country },
        PostalCode: { value: customerData.zipCode },
        State: { value: customerData.state },
        Validated: { value: true }
      },

      // Contact settings
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: customerData.name },
        Attention: { value: 'Billing Department' },
        Email: { value: customerData.email },
        Phone1: { value: customerData.phone }
      },

      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: customerData.name },
        Attention: { value: 'Receiving Department' },
        Email: { value: customerData.email },
        Phone1: { value: customerData.phone }
      },

      // Order settings
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      Status: { value: 'Open' },

      // Financial settings
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: quoteData.terms }
      },

      // Tax and currency settings
      IsTaxValid: { value: true },
      TaxTotal: { value: 0 },
      CuryTaxTotal: { value: 0 },
      TaxZone: { value: 'AVALARA' },
      CurrencyID: { value: 'USD' },
      BaseCurrencyID: { value: 'USD' },
      CurrencyRate: { value: 1.0 },
      ReciprocalRate: { value: 1.0 },

      // Line items
      Details: quoteData.lineItems.map((item, index) => ({
        InventoryID: { value: '301-20-5.25-5.5RD' },
        Description: { value: item.description },
        LineDescription: { value: item.description },
        Qty: { value: item.quantity },
        OrderQty: { value: item.quantity },
        UOM: { value: 'EA' },
        LineNbr: { value: index + 1 },
        LineType: { value: 'Goods for Inventory' },
        UnitPrice: { value: item.unitPrice },
        DiscountPct: { value: 0 },
        DiscountAmount: { value: 0 },
        DiscountedUnitPrice: { value: item.unitPrice },
        CuryLineTotal: { value: item.lineTotal },
        CuryExtPrice: { value: item.lineTotal },
        ExtendedPrice: { value: item.lineTotal },
        Amount: { value: item.lineTotal },
        UnitCost: { value: Math.max(1, item.unitPrice * 0.5) },
        CuryUnitCost: { value: Math.max(1, item.unitPrice * 0.5) },
        TaxCategory: { value: 'TAXABLE' },
        TaxZone: { value: 'AVALARA' },
        Branch: { value: 'PU' },
        WarehouseID: { value: 'LOSOLIVOS' },
        Location: { value: 'MAIN' },
        ShipToLocation: { value: 'MAIN' },
        Operation: { value: 'Issue' },
        ShippingRule: { value: 'Ship Complete' },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipOn: { value: new Date().toISOString().split('T')[0] },
        RequestedOn: { value: new Date().toISOString().split('T')[0] },
        FreeItem: { value: false },
        ManualDiscount: { value: false },
        MarkForPO: { value: false },
        AutoCreateIssue: { value: false },
        CalculateDiscountsOnImport: { value: false },
        OpenQty: { value: 0 },
        QtyOnShipments: { value: 0 },
        OvershipThreshold: { value: 100.0 },
        UndershipThreshold: { value: 100.0 },
        Commissionable: { value: true },
        Completed: { value: false },
        UnbilledAmount: { value: item.lineTotal },
        SalespersonID: { value: '200105' },
        Account: { value: '40017' }
      }))
    }

    // Create quote in Acumatica
    const quoteResponse = await acumaticaClient.createOrUpdateQuote(quotePayload, true)

    if (quoteResponse.success) {
      logger.info('Complete UI flow test successful', {
        customerId,
        customerName: customerData.name,
        quoteId: quoteResponse.id,
        quoteNumber: quoteResponse.quoteNumber,
        status: quoteResponse.status
      })

      return NextResponse.json({
        success: true,
        message: 'Complete UI flow test successful!',
        customer: {
          id: customerId,
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone,
          address: `${customerData.address}, ${customerData.city}, ${customerData.state} ${customerData.zipCode}`
        },
        quote: {
          id: quoteResponse.id,
          quoteNumber: quoteResponse.quoteNumber,
          orderNumber: quoteResponse.orderNumber,
          status: quoteResponse.status,
          externalRef: quoteResponse.externalRef,
          totalAmount: quoteData.totalAmount,
          lineItemsCount: quoteData.lineItems.length
        },
        acumaticaResponse: quoteResponse,
        note: quoteResponse.status === 'On Hold' ? 
          'Quote created successfully but is on hold pending tax validation' : 
          'Quote created and ready for processing'
      })
    } else {
      logger.error('Quote creation failed in UI flow test', {
        error: quoteResponse.error,
        customerId
      })

      return NextResponse.json({
        success: false,
        message: 'Customer created but quote creation failed',
        customer: {
          id: customerId,
          name: customerData.name
        },
        error: quoteResponse.error,
        fullError: quoteResponse.fullError
      }, { status: 400 })
    }

  } catch (error) {
    logger.error('Error in complete UI flow test', { error })
    return NextResponse.json({
      success: false,
      message: 'Internal server error during UI flow test',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
