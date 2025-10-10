import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    const { quoteNumber, inventoryItems } = await req.json()
    
    if (!quoteNumber || !inventoryItems || !Array.isArray(inventoryItems)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Quote number and inventory items array are required' 
      }, { status: 400 })
    }

    logger.info('Creating quote with Acumatica inventory (simple version)', { 
      quoteNumber, 
      itemCount: inventoryItems.length
    })
    
    // Create quote with line items in one step (simpler approach)
    const quotePayload = {
      CustomerID: { value: '1000093' }, // RTMEX INC
      OrderNbr: { value: quoteNumber },
      OrderTotal: { value: inventoryItems.reduce((sum: any, item: any) => sum + (item.unitPrice * item.quantity), 0) },
      CustomerOrder: { value: `CRM-${quoteNumber}` },
      ExternalRef: { value: 'RTMEX INC' },
      Date: { value: new Date().toISOString().split('T')[0] },
      Description: { value: `Quote ${quoteNumber} with Acumatica inventory` },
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
      UsrCCSubTotal: { value: inventoryItems.reduce((sum: any, item: any) => sum + (item.unitPrice * item.quantity), 0) },
      CuryPremiumFreightAmt: { value: 0.00 },
      UsrCCRequestedTransferDate: { value: new Date().toISOString().split('T')[0] },
      
      // Include line items directly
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
    
    logger.info('Creating quote with Acumatica inventory', { 
      payload: quotePayload,
      lineItemCount: quotePayload.Details.length
    })
    
    const response = await acumaticaClient.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', quotePayload)
    logger.info('Acumatica response', { response })

    if (response.QuoteNbr || response.OrderNbr) {
      return NextResponse.json({ 
        success: true, 
        message: 'Quote created successfully with Acumatica inventory!',
        quoteNumber: response.QuoteNbr || response.OrderNbr,
        lineItemCount: inventoryItems.length,
        totalAmount: inventoryItems.reduce((sum: any, item: any) => sum + (item.unitPrice * item.quantity), 0),
        inventoryItems: inventoryItems.map(item => ({
          inventoryId: item.inventoryId,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.unitPrice * item.quantity
        })),
        result: response
      })
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Failed to create quote with Acumatica inventory',
        error: response.error,
        result: response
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
