import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber, inventoryItems, customerId, description } = await req.json()
    
    if (!quoteNumber || !inventoryItems || !Array.isArray(inventoryItems)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number and inventory items array are required' 
      }, { status: 400 })
    }

    logger.info('Creating quote with Acumatica inventory items from UI', { 
      quoteNumber, 
      itemCount: inventoryItems.length,
      customerId 
    })
    
    // Step 1: Create the main quote (without line items)
    const quotePayload = {
      CustomerID: { value: customerId || '1000093' }, // Default to RTMEX INC
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: 0 }, // Will be updated when line items are added
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: description || `Quote ${quoteNumber} from CRM UI with Acumatica inventory` },
      OrderType: { value: 'QT' },
      
      // Address overrides
      BillToAddressOverride: { value: true },
      BillToAddress: {
        AddressLine1: { value: '123 Test Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: false }
      },
      
      ShipToAddressOverride: { value: true },
      ShipToAddress: {
        AddressLine1: { value: '123 Test Street' },
        AddressLine2: { value: '' },
        City: { value: 'Los Angeles' },
        Country: { value: 'US' },
        PostalCode: { value: '90210' },
        State: { value: 'CA' },
        Validated: { value: true }
      },
      
      // Contact overrides
      BillToContactOverride: { value: true },
      BillToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' },
        Email: { value: 'test@rtmex.com' },
        Phone1: { value: '555-1234' }
      },
      
      ShipToContactOverride: { value: true },
      ShipToContact: {
        BusinessName: { value: 'RTMEX INC' },
        Attention: { value: 'Test Contact' },
        Email: { value: 'test@rtmex.com' },
        Phone1: { value: '555-1234' }
      },
      
      RequestedOn: { value: new Date().toISOString().split('T')[0] },
      ShipVia: { value: 'GROUND' },
      Status: { value: 'Draft' },
      
      ShippingSettings: {
        ShipVia: { value: 'GROUND' }
      },
      
      FinancialSettings: {
        Branch: { value: 'PU' },
        Terms: { value: 'PREPAY' }
      },
      
      // Custom section
      custom: {
        Document: {
          AttributeHANDEMAIL: { value: false },
          AttributeCCINFO: { value: false },
          AttributePAYMENTEMA: { value: null },
          AttributeRSMCONFIRM: { value: false },
          AttributeEMAILDFA: { value: 'test@rtmex.com' },
          AttributeCLOSEDATE: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
          AttributeDFASENT: { value: false },
          AttributeDRAWRQDATE: { value: null },
          AttributePONUMBER: { value: `CRM-${quoteNumber}` }
        }
      },
      
      HoldReason: { value: '' },
      LeadTime: { value: null },
      UsrCCSubTotal: { value: 0 },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] }
    }
    
    logger.info('Step 1: Creating main quote in Acumatica', { payload: quotePayload })
    
    const quoteResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Quote creation response', { quoteResponse })

    if (!quoteResponse.QuoteNbr && !quoteResponse.OrderNbr) {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create main quote',
        error: quoteResponse.error,
        result: quoteResponse
      }, { status: 500 })
    }

    const createdQuoteNumber = quoteResponse.QuoteNbr || quoteResponse.OrderNbr
    logger.info('Step 1 successful, quote created', { createdQuoteNumber })

    // Step 2: Add line items using real Acumatica inventory items
    const lineItemPayload = {
      OrderNbr: { value: createdQuoteNumber },
      CustomerID: { value: customerId || '1000093' },
      OrderType: { value: 'QT' },
      Details: inventoryItems.map((item: any, index: number) => ({
        id: null, // For insert
        note: { value: '' },
        ExpirationDate: { value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
        OrderType: { value: 'QT' },
        Amount: { value: item.unitPrice * item.quantity },
        Branch: { value: 'PU' },
        Commissionable: { value: true },
        DiscountedUnitPrice: { value: item.unitPrice },
        DiscountPercent: { value: item.discountPct || 0 },
        InventoryID: { value: item.inventoryId }, // Real Acumatica inventory ID
        LineDescription: { value: item.description },
        LineNbr: { value: index + 1 },
        OrderQty: { value: item.quantity || 1 },
        SalespersonID: { value: 'CMC-BM' },
        UnitCost: { value: item.unitCost || item.unitPrice * 0.6 }, // Assume 40% margin
        UnitPrice: { value: item.unitPrice },
        CustomerOrderNbr: { value: `CRM-${quoteNumber}` },
        SchedOrderDate: { value: new Date().toISOString().split('T')[0] },
        ShipToLocation: { value: 'CA' },
        TaxZone: { value: 'AVALARA' },
        ManualPrice: { value: true },
        UOM: { value: item.uom || 'EA' },
        WarehouseID: { value: item.warehouseId || 'LOSOLIVOS' }
      }))
    }
    
    logger.info('Step 2: Adding line items to quote', { 
      payload: lineItemPayload,
      lineItemCount: lineItemPayload.Details.length
    })
    
    const lineItemResponse = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', lineItemPayload)
    logger.info('Line item addition response', { lineItemResponse })

    if (lineItemResponse.QuoteNbr || lineItemResponse.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully with Acumatica inventory!',
        quoteNumber: createdQuoteNumber,
        lineItemCount: inventoryItems.length,
        totalAmount: inventoryItems.reduce((sum: number, item: any) => sum + (item.unitPrice * (item.quantity || 1)), 0),
        inventoryItems: inventoryItems.map(item => ({
          inventoryId: item.inventoryId,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.unitPrice * item.quantity
        })),
        result: { quote: quoteResponse, lineItems: lineItemResponse }
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Main quote created but failed to add line items',
        quoteNumber: createdQuoteNumber,
        error: lineItemResponse.error,
        result: { quote: quoteResponse, lineItems: lineItemResponse }
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Failed to create quote with Acumatica inventory', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'An unexpected error occurred',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
