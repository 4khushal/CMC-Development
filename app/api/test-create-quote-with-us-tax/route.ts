import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('Creating quote with US tax calculations in Acumatica...')
    
    // Calculate basic US tax (8.25% for California)
    const subtotal = 100.00
    const taxRate = 0.0825 // 8.25% California tax
    const taxAmount = subtotal * taxRate
    const total = subtotal + taxAmount
    
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      ExternalRef: { value: `CRM-US-TAX-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote with US tax calculations' },
      FinancialSettings: {
        Terms: { value: 'PREPAY' },
        Branch: { value: 'PU' }
      },
      TaxZone: { value: 'AVALARA' },
      TaxCalculationMode: { value: 'Line' },
      CuryOpenTaxTotal: { value: taxAmount },
      CuryOrderTotal: { value: total },
      CuryMarginAmt: { value: 50.00 }, // 50% margin
      CuryTaxTotal: { value: taxAmount },
      CuryLineTotal: { value: subtotal },
      BillToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' }
      },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Los Angeles' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      ShipToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' }
      },
      ShipToAddress: {
        AddressLine1: { value: '123 Test Street' },
        City: { value: 'Los Angeles' },
        State: { value: 'CA' },
        PostalCode: { value: '90210' },
        Country: { value: 'US' }
      },
      Details: [{
        InventoryID: { value: 'TEST-ITEM' },
        Description: { value: 'Test Product from CRM with US tax' },
        Qty: { value: 1 },
        UOM: { value: 'EA' },
        UnitPrice: { value: subtotal },
        DiscountPct: { value: 0 },
        TaxZone: { value: 'AVALARA' },
        TaxCategory: { value: 'TAXABLE' },
        CuryLineTotal: { value: subtotal },
        CuryExtPrice: { value: subtotal },
        CuryUnitCost: { value: 50.00 },
        CuryMarginAmt: { value: 50.00 }
      }]
    }
    
    logger.info('Sending US tax quote to Acumatica', { 
      payload: quotePayload,
      taxCalculation: {
        subtotal,
        taxRate: `${(taxRate * 100).toFixed(2)}%`,
        taxAmount,
        total
      }
    })
    
    const result = await acumaticaClient.createOrUpdateQuote(quotePayload)
    logger.info('Acumatica response', { result })

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully in Acumatica with US tax!',
        quoteNumber: result.quoteNumber,
        orderNumber: result.orderNumber,
        taxCalculation: {
          subtotal,
          taxRate: `${(taxRate * 100).toFixed(2)}%`,
          taxAmount,
          total
        },
        result: result
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote in Acumatica',
        error: result.error,
        result: result
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create US tax quote in Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
