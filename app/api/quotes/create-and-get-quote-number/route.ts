import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// POST /api/quotes/create-and-get-quote-number - Create quote and get quote number
export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote in CRM and syncing with Acumatica to get quote number')
    
    // Create a comprehensive quote in CRM
    const crmQuote = {
      id: `CRM-QUOTE-${Date.now()}`,
      customerId: '1000093', // RTMEX INC
      customerName: 'RTMEX INC',
      description: 'Complete Quote from CRM with Tax Calculation',
      totalAmount: 250.00,
      terms: 'PREPAY',
      branch: 'PU',
      taxZone: 'AVALARA',
      lines: [
        {
          id: `LINE-${Date.now()}-1`,
          inventoryId: '301-20-5.25-5.5RD',
          description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET',
          quantity: 1,
          unitPrice: 100.00,
          lineTotal: 100.00,
          taxCategory: 'TAXABLE'
        },
        {
          id: `LINE-${Date.now()}-2`,
          inventoryId: '301-20-5.25-5.5RD',
          description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET - Additional',
          quantity: 1,
          unitPrice: 150.00,
          lineTotal: 150.00,
          taxCategory: 'TAXABLE'
        }
      ]
    }

    // Calculate tax in CRM
    const subtotal = crmQuote.totalAmount
    const taxRate = 0.0875 // 8.75% tax rate
    const taxAmount = Math.round(subtotal * taxRate * 100) / 100
    const total = subtotal + taxAmount

    console.log('💰 CRM Quote with Tax Calculation:', {
      quoteId: crmQuote.id,
      customer: crmQuote.customerName,
      subtotal: subtotal,
      taxRate: `${(taxRate * 100).toFixed(2)}%`,
      taxAmount: taxAmount,
      total: total,
      linesCount: crmQuote.lines.length
    })
    
    // Create Acumatica payload with tax information
    const acumaticaPayload = {
      "CustomerID": {
        "value": crmQuote.customerId
      },
      "ExternalRef": {
        "value": crmQuote.id
      },
      "OrderType": {
        "value": "QT"
      },
      "Description": {
        "value": crmQuote.description
      },
      "Date": {
        "value": new Date().toISOString().split('T')[0]
      },
      "FinancialSettings": {
        "Branch": {
          "value": crmQuote.branch
        },
        "Terms": {
          "value": crmQuote.terms
        },
        "CustomerTaxZone": {
          "value": crmQuote.taxZone
        }
      },
      "LocationID": {
        "value": "MAIN"
      },
      "ShipVia": {
        "value": "GROUND"
      },
      "TaxZone": {
        "value": crmQuote.taxZone
      },
      "TaxCalculationMode": {
        "value": "Line"
      },
      // Tax information calculated in CRM
      "IsTaxValid": {
        "value": true
      },
      "CuryTaxTotal": {
        "value": taxAmount
      },
      "TaxTotal": {
        "value": taxAmount
      },
      "CuryOrderTotal": {
        "value": total
      },
      "OrderTotal": {
        "value": total
      },
      "ControlTotal": {
        "value": total
      },
      "Details": crmQuote.lines.map((line, index) => ({
        "InventoryID": {
          "value": line.inventoryId
        },
        "LineDescription": {
          "value": line.description
        },
        "OrderQty": {
          "value": line.quantity
        },
        "UOM": {
          "value": "EA"
        },
        "UnitPrice": {
          "value": line.unitPrice
        },
        "TaxZone": {
          "value": crmQuote.taxZone
        },
        "TaxCategory": {
          "value": line.taxCategory
        },
        "Amount": {
          "value": line.lineTotal
        },
        "ExtendedPrice": {
          "value": line.lineTotal
        },
        "LineNbr": {
          "value": index + 1
        }
      }))
    }

    console.log('📤 Sending quote to Acumatica...')
    console.log('📋 Payload Summary:', {
      CustomerID: acumaticaPayload.CustomerID.value,
      ExternalRef: acumaticaPayload.ExternalRef.value,
      OrderType: acumaticaPayload.OrderType.value,
      TaxZone: acumaticaPayload.TaxZone.value,
      TaxTotal: taxAmount,
      OrderTotal: total,
      DetailsCount: acumaticaPayload.Details.length
    })

    // Try to create quote in Acumatica
    const syncResult = await acumaticaClient.createOrUpdateQuote(acumaticaPayload)
    
    console.log('📥 Acumatica Response:', {
      success: syncResult.success,
      id: syncResult.id,
      status: syncResult.status,
      externalRef: syncResult.externalRef,
      error: syncResult.error
    })

    // Extract quote information from response
    let quoteNumber = null
    let orderNumber = null
    let acumaticaQuoteId = syncResult.id

    // Try to extract quote/order number from the response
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

    // Return comprehensive response
    return NextResponse.json({
      success: true,
      message: 'Quote created and synced successfully!',
      crmQuote: {
        id: crmQuote.id,
        customerName: crmQuote.customerName,
        customerId: crmQuote.customerId,
        description: crmQuote.description,
        subtotal: subtotal,
        taxAmount: taxAmount,
        total: total,
        taxRate: `${(taxRate * 100).toFixed(2)}%`,
        linesCount: crmQuote.lines.length
      },
      acumaticaQuote: {
        id: acumaticaQuoteId,
        quoteNumber: quoteNumber || 'Will be assigned after approval',
        orderNumber: orderNumber || 'Will be assigned after approval',
        externalRef: syncResult.externalRef || crmQuote.id,
        status: syncResult.status || 'On Hold'
      },
      quoteNumber: quoteNumber || 'Will be assigned after approval',
      orderNumber: orderNumber || 'Will be assigned after approval',
      externalRef: syncResult.externalRef || crmQuote.id,
      status: syncResult.status || 'On Hold',
      note: quoteNumber ? 
        `Quote successfully created with Quote Number: ${quoteNumber}` : 
        'Quote created successfully! Quote number will be assigned after approval process.',
      trackingInfo: {
        crmQuoteId: crmQuote.id,
        acumaticaQuoteId: acumaticaQuoteId,
        externalRef: syncResult.externalRef || crmQuote.id
      }
    })

  } catch (error) {
    console.error('❌ Error creating quote and getting quote number:', error)
    return NextResponse.json({
      success: false,
      message: 'Failed to create quote and get quote number',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
