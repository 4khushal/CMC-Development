import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { mapCRMQuoteToAcumatica } from '@/lib/acumatica-quote-mapper'

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Creating quote from CRM and syncing with Acumatica...')
    
    // Get request body for order number and customer ID
    const body = await request.json()
    const { orderNumber, customerId = '1133899', accountId } = body
    
    // Generate auto-incremented quote number
    const timestamp = Date.now()
    const quoteNumber = `QT${timestamp.toString().slice(-6)}` // Last 6 digits of timestamp
    
    // Format order number to ensure it starts with "QT" or use auto-generated
    const formattedOrderNumber = orderNumber ? 
      (orderNumber.startsWith('QT') ? orderNumber : `QT${orderNumber}`) : 
      quoteNumber
    
    // Use the existing Acumatica client
    const acumatica = acumaticaClient
    
    // Quote data from CRM matching the provided JSON structure
    const crmQuote = {
      id: `CRM-${Date.now()}`,
      customerId: customerId,
      customerName: `Customer ${customerId}`,
      description: '1.5 x standard Xander pricing, per LD',
      totalAmount: 14552.00,
      terms: '5050',
      orderNumber: formattedOrderNumber,
      customerOrder: 'PO 1217-0134',
      leadTime: '8-9 Weeks',
      holdReason: 'Ready to Convert',
      status: 'Closed Won',
      shipVia: 'CCWOLWDA',
      requestedOn: '2024-08-26',
      date: '2024-05-09',
      usrCCSubTotal: null,
      usrCCRequestedTransferDate: '2024-08-26',
      curyPremiumFreightAmt: 2314.54,
      createdAt: new Date(),
      updatedAt: new Date(),
      opportunityId: null,
      accountId: accountId || null,
      contactId: null,
      salespersonId: null,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      notes: `Quote ${formattedOrderNumber} created from CRM system`,
      externalRef: '', // Empty as per your JSON
      acumaticaQuoteId: null,
      acumaticaOrderId: null,
      syncedAt: null,
      syncStatus: 'PENDING',
      // Address information
      billToAddress: {
        addressLine1: 'Suite 300',
        addressLine2: '',
        city: 'Toronto',
        state: 'ON',
        postalCode: 'M4T 1W1',
        country: 'CA',
        validated: false
      },
      billToContact: {
        businessName: 'CHARLESTON PLACE PROPCO LLC C/O THE CARDY GROUP',
        attention: 'CAITLIN LEMESURIER',
        email: 'caitlin.lemesurier@thecardygroup.com',
        phone1: '416.355.3532'
      },
      shipToAddress: {
        addressLine1: '8350 Patriot Boulevard',
        addressLine2: '',
        city: 'North Charleston',
        state: 'SC',
        postalCode: '29418',
        country: 'US',
        validated: true
      },
      shipToContact: {
        businessName: 'CHARLESTON PLACE HOTEL C/O: SMITH DRAY LINE',
        attention: 'MELODY PALMER',
        email: 'caitlin.lemesurier@thecardygroup.com',
        phone1: '843-804-8088'
      },
      // Custom fields
      custom: {
        document: {
          attributeRSMCONFIRM: false,
          attributePONUMBER: 'PO 1217-0134',
          attributePAYMENTEMA: null,
          attributeHANDEMAIL: false,
          attributeEMAILDFA: 'mford@bhc.com',
          attributeDRAWRQDATE: null,
          attributeDFASENT: false,
          attributeCLOSEDATE: '2025-08-23',
          attributeCCINFO: false
        }
      }
    }

    const crmLines = [
      {
        id: `LINE-${Date.now()}`,
        quoteId: crmQuote.id,
        inventoryId: '301-20-5.25-5.5RD', // Real inventory item
        description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET - TAPERED ROUND POLE - 5.25IN DIA TOP, 5.5IN DIA BOT',
        quantity: 10,
        unitPrice: 1200.00,
        lineTotal: 12000.00,
        discountPercent: 0,
        taxAmount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: `LINE-${Date.now()}-2`,
        quoteId: crmQuote.id,
        inventoryId: 'BUILD-ITEM', // Additional inventory item
        description: 'Additional Product for Charleston Place Hotel',
        quantity: 2,
        unitPrice: 1276.00,
        lineTotal: 2552.00,
        discountPercent: 0,
        taxAmount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]

    console.log('📋 CRM Quote Data:', {
      id: crmQuote.id,
      customerId: crmQuote.customerId,
      customerName: crmQuote.customerName,
      orderNumber: formattedOrderNumber,
      totalAmount: crmQuote.totalAmount,
      linesCount: crmLines.length
    })

    // Map CRM quote to Acumatica format
    const acumaticaPayload = mapCRMQuoteToAcumatica(crmQuote as any, crmLines as any)
    
    console.log('🔄 Mapped to Acumatica format:', {
      CustomerID: acumaticaPayload.CustomerID?.value,
      ExternalRef: acumaticaPayload.ExternalRef?.value,
      OrderType: acumaticaPayload.OrderType?.value,
      DetailsCount: acumaticaPayload.Details?.length
    })

    // Create quote in Acumatica
    console.log('📤 Sending quote to Acumatica...')
    const syncResult = await acumatica.createOrUpdateQuote(acumaticaPayload)
    
    console.log('📥 Acumatica Response:', {
      success: syncResult.success,
      id: syncResult.id,
      status: syncResult.status,
      externalRef: syncResult.externalRef
    })

    if (syncResult.success) {
      // Extract quote number from the response if available
      let quoteNumber = null
      let orderNumber = null
      
      // Try to extract quote/order number from the full error response
      if (syncResult.fullError) {
        try {
          const errorData = JSON.parse(syncResult.fullError.split('422 Unprocessable Entity - ')[1] || '{}')
          
          if (errorData.OrderNbr?.value) {
            orderNumber = errorData.OrderNbr.value
            console.log('✅ Found Order Number in response:', orderNumber)
          }
          
          if (errorData.QuoteNbr?.value) {
            quoteNumber = errorData.QuoteNbr.value
            console.log('✅ Found Quote Number in response:', quoteNumber)
          }
        } catch (parseError) {
          console.log('⚠️ Could not parse quote details from response')
        }
      }

      return NextResponse.json({
        success: true,
        message: `Quote ${formattedOrderNumber} created and synced successfully with Acumatica!`,
        crmQuoteId: crmQuote.id,
        acumaticaQuoteId: syncResult.id,
        quoteNumber: quoteNumber || formattedOrderNumber,
        orderNumber: orderNumber || formattedOrderNumber,
        externalRef: syncResult.externalRef,
        status: syncResult.status || 'Created',
        totalAmount: crmQuote.totalAmount,
        customerName: crmQuote.customerName,
        customerId: crmQuote.customerId,
        linesCount: crmLines.length,
        note: quoteNumber ? 
          `Quote successfully created with Quote Number: ${quoteNumber}` : 
          `Quote created successfully with Order Number: ${formattedOrderNumber}! Quote will be available in Acumatica.`,
        acumaticaResponse: {
          id: syncResult.id,
          status: syncResult.status,
          externalRef: syncResult.externalRef,
          orderNumber: formattedOrderNumber
        },
        syncDetails: {
          crmOrderNumber: formattedOrderNumber,
          acumaticaOrderNumber: orderNumber || formattedOrderNumber,
          customerId: crmQuote.customerId,
          syncStatus: 'SUCCESS',
          syncedAt: new Date().toISOString()
        }
      })
    } else {
      return NextResponse.json({
        success: false,
        message: `Failed to create quote ${formattedOrderNumber} in Acumatica`,
        error: syncResult.error,
        crmQuoteId: crmQuote.id,
        orderNumber: formattedOrderNumber,
        customerId: crmQuote.customerId,
        details: 'Check Acumatica logs for validation errors',
        syncDetails: {
          crmOrderNumber: formattedOrderNumber,
          customerId: crmQuote.customerId,
          syncStatus: 'FAILED',
          attemptedAt: new Date().toISOString()
        }
      }, { status: 400 })
    }

  } catch (error) {
    console.error('❌ Error creating quote:', error)
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
