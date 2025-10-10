import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { account } = await req.json()
    
    if (!account) {
      return NextResponse.json({ 
        success: false, 
        error: 'Account data is required' 
      }, { status: 400 })
    }

    logger.info('Creating customer in Acumatica from CRM account', { 
      accountId: account.id,
      accountName: account.name 
    })

    // Map CRM account to Acumatica customer format
    const customerPayload = {
      CustomerID: { value: account.id.toString() },
      CustomerName: { value: account.name },
      CustomerClass: { value: 'CUSTOMER' }, // Default customer class
      Status: { value: 'Active' },
      CreditLimit: { value: 0 },
      CreditCheck: { value: false },
      CreditHold: { value: false },
      CustomerType: { value: 'Customer' },
      CurrencyID: { value: 'USD' },
      LanguageID: { value: 'en-US' },
      TaxZone: { value: 'AVALARA' }, // Default tax zone
      TaxRegistrationID: { value: account.taxRegistrationId || '' },
      
      // Billing Address
      BillToAddress: {
        AddressLine1: { value: account.billingAddress?.street || '' },
        AddressLine2: { value: account.billingAddress?.street2 || '' },
        City: { value: account.billingAddress?.city || '' },
        Country: { value: account.billingAddress?.country || 'US' },
        PostalCode: { value: account.billingAddress?.postalCode || '' },
        State: { value: account.billingAddress?.state || '' },
        Validated: { value: false }
      },
      
      // Shipping Address (same as billing if not provided)
      ShipToAddress: {
        AddressLine1: { value: account.shippingAddress?.street || account.billingAddress?.street || '' },
        AddressLine2: { value: account.shippingAddress?.street2 || account.billingAddress?.street2 || '' },
        City: { value: account.shippingAddress?.city || account.billingAddress?.city || '' },
        Country: { value: account.shippingAddress?.country || account.billingAddress?.country || 'US' },
        PostalCode: { value: account.shippingAddress?.postalCode || account.billingAddress?.postalCode || '' },
        State: { value: account.shippingAddress?.state || account.billingAddress?.state || '' },
        Validated: { value: false }
      },
      
      // Primary Contact
      MainContact: {
        BusinessName: { value: account.name },
        Attention: { value: account.primaryContact?.name || '' },
        Email: { value: account.primaryContact?.email || '' },
        Phone1: { value: account.primaryContact?.phone || '' },
        Phone1Type: { value: 'Business 1' }
      },
      
      // Financial Settings
      FinancialSettings: {
        Terms: { value: 'NET30' }, // Default terms
        CashAccount: { value: '' },
        PaymentMethod: { value: 'Check' }
      },
      
      // Custom fields for CRM integration
      custom: {
        Document: {
          AttributeCRM_ACCOUNT_ID: { value: account.id.toString() },
          AttributeCRM_ACCOUNT_NAME: { value: account.name },
          AttributeCRM_SYNC_DATE: { value: new Date().toISOString().split('T')[0] }
        }
      }
    }

    logger.info('Creating customer in Acumatica', { payload: customerPayload })
    
    const response = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
    
    if (!response.id) {
      logger.error('Failed to create customer in Acumatica', { error: response.error })
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create customer in Acumatica',
        error: response.error 
      }, { status: 500 })
    }

    logger.info('Customer created successfully in Acumatica', { 
      customerId: response.CustomerID?.value,
      acumaticaId: response.id 
    })

    return NextResponse.json({
      success: true,
      message: 'Customer created successfully in Acumatica',
      customer: {
        id: response.CustomerID?.value,
        name: response.CustomerName?.value,
        acumaticaId: response.id,
        status: response.Status?.value
      }
    })

  } catch (error) {
    logger.error('Failed to create customer in Acumatica', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to create customer in Acumatica',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
