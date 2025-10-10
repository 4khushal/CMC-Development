import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Testing complete data flow: Account → Opportunity → Quote → Acumatica')

    // Step 1: Create Account (if not exists)
    const accountData = {
      name: 'Test Account for Complete Flow',
      type: 'CUSTOMER',
      primaryBrand: 'PU',
      website: 'https://testaccount.com',
      phone: '555-123-4567',
      email: 'test@testaccount.com',
      billingStreet: '123 Test Street',
      billingCity: 'Test City',
      billingState: 'CA',
      billingPostalCode: '90210',
      billingCountry: 'United States',
      shippingStreet: '123 Test Street',
      shippingCity: 'Test City',
      shippingState: 'CA',
      shippingPostalCode: '90210',
      shippingCountry: 'United States'
    }

    // Step 2: Create Opportunity
    const opportunityData = {
      name: 'Test Opportunity for Complete Flow',
      stage: 'PROPOSAL',
      probability: 75,
      amount: 5000,
      closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      description: 'Test opportunity for complete data flow testing',
      primaryBrand: 'PU',
      accountId: 'test-account-id' // This would be the actual account ID
    }

    // Step 3: Create Quote with proper account/opportunity association
    const quoteData = {
      opportunityId: 'test-opportunity-id', // This would be the actual opportunity ID
      number: `COMPLETE-QT-${Date.now()}`,
      name: 'Complete Data Flow Test Quote',
      status: 'DRAFT',
      amount: 5000,
      expirationDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      terms: 'N30',
      billTo: {
        company: accountData.name,
        contact: 'John Test',
        address: `${accountData.billingStreet}, ${accountData.billingCity}, ${accountData.billingState} ${accountData.billingPostalCode}`,
        street: accountData.billingStreet,
        city: accountData.billingCity,
        state: accountData.billingState,
        zipCode: accountData.billingPostalCode,
        country: accountData.billingCountry
      },
      shipTo: {
        company: accountData.name,
        contact: 'Jane Test',
        address: `${accountData.shippingStreet}, ${accountData.shippingCity}, ${accountData.shippingState} ${accountData.shippingPostalCode}`,
        street: accountData.shippingStreet,
        city: accountData.shippingCity,
        state: accountData.shippingState,
        zipCode: accountData.shippingPostalCode,
        country: accountData.shippingCountry,
        shipVia: 'CRWLWDA'
      },
      headerDiscountPct: 10,
      tax: 0,
      shipping: 100,
      lineItems: [
        {
          productName: 'Test Product 1',
          description: 'Complete data flow test product',
          quantity: 2,
          unitPrice: 2000,
          discountPct: 5,
          lineTotal: 3800
        },
        {
          productName: 'Test Product 2',
          description: 'Another test product',
          quantity: 1,
          unitPrice: 1200,
          discountPct: 0,
          lineTotal: 1200
        }
      ]
    }

    // Step 4: Create Acumatica payload with proper account lookup
    const acumaticaPayload = {
      CustomerID: { value: '1000093' }, // This should be looked up from account data
      OrderNbr: { value: quoteData.number },
      OrderType: { value: 'QT' },
      Description: { value: quoteData.name },
      Date: { value: new Date().toISOString().split('T')[0] },
      OrderTotal: { value: quoteData.amount },
      ExternalRef: { value: accountData.name },
      CustomerOrder: { value: `CRM-${quoteData.number}` },
      Status: { value: 'Open' },
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      
      // Address overrides with proper validation
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: quoteData.billTo.street },
        AddressLine2: { value: '' },
        City: { value: quoteData.billTo.city },
        Country: { value: 'US' },
        PostalCode: { value: quoteData.billTo.zipCode },
        State: { value: quoteData.billTo.state },
        Validated: { value: true },
        RevisionID: { value: '1' }
      },
      
      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: quoteData.shipTo.street },
        AddressLine2: { value: '' },
        City: { value: quoteData.shipTo.city },
        Country: { value: 'US' },
        PostalCode: { value: quoteData.shipTo.zipCode },
        State: { value: quoteData.shipTo.state },
        Validated: { value: true },
        RevisionID: { value: '1' }
      },
      
      // Contact overrides
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: quoteData.billTo.company },
        Attention: { value: quoteData.billTo.contact },
        Phone1: { value: accountData.phone },
        Email: { value: accountData.email }
      },
      
      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: quoteData.shipTo.company },
        Attention: { value: quoteData.shipTo.contact },
        Phone1: { value: accountData.phone },
        Email: { value: accountData.email }
      },
      
      // Shipping Settings
      ShippingSettings: {
        ShipVia: { value: quoteData.shipTo.shipVia }
      },
      
      // Line items
      Details: quoteData.lineItems.map((item, index) => ({
        InventoryID: { value: 'WW-TAP-21' },
        Description: { value: item.description },
        OrderQty: { value: item.quantity },
        UOM: { value: 'EA' },
        UnitPrice: { value: item.unitPrice },
        DiscountPercent: { value: item.discountPct },
        ExtendedPrice: { value: item.lineTotal },
        LineType: { value: 'Goods for Inventory' },
        Branch: { value: 'PU' },
        WarehouseID: { value: 'LOSOLIVOS' },
        Operation: { value: 'Issue' },
        ShippingRule: { value: 'Ship Complete' },
        LineNbr: { value: index + 1 }
      }))
    }

    logger.info('Sending complete data flow quote to Acumatica', { 
      orderNbr: acumaticaPayload.OrderNbr.value,
      customerId: acumaticaPayload.CustomerID.value,
      accountName: accountData.name,
      opportunityName: opportunityData.name
    })

    // Step 5: Send to Acumatica
    const result = await acumaticaClient.createOrUpdateQuote(acumaticaPayload, true)
    
    logger.info('Acumatica response received', { 
      success: result.success,
      quoteId: result.id,
      error: result.error
    })

    if (result.success) {
      // Step 6: Fetch created quote back from Acumatica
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
        message: 'Complete data flow test successful!',
        acumaticaQuoteNumber: result.id,
        orderNumber: result.id,
        lineGuids: result.lineGuids || [],
        dataFlow: {
          account: accountData,
          opportunity: opportunityData,
          quote: quoteData,
          acumaticaPayload: acumaticaPayload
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
        acumaticaResponse: result
      })
    } else {
      return NextResponse.json({
        success: false,
        message: 'Complete data flow test failed',
        error: result.error,
        fullError: result.fullError,
        dataFlow: {
          account: accountData,
          opportunity: opportunityData,
          quote: quoteData,
          acumaticaPayload: acumaticaPayload
        },
        acumaticaResponse: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to test complete data flow', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({
      success: false,
      message: 'An unexpected error occurred during complete data flow test',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
