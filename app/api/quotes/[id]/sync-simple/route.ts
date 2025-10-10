import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient, buildQuotePayload } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// POST /api/quotes/[id]/sync-simple - Simple sync quote to Acumatica (for testing)
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    logger.info('Starting quote sync to Acumatica', { quoteId: params.id })
    
    // For testing, we'll create a mock quote payload
    const mockQuote = {
      id: params.id,
      number: `TEST-${Date.now()}`,
      opportunity: {
        account: {
          customerIdAcu: 'CUSTOMER-001', // Use a valid customer ID format
          name: 'Test Customer'
        },
        primaryBrand: 'PU'
      },
      lines: [
        {
          id: 'line-1',
          product: {
            itemIdAcu: 'ITEM-001',
            name: 'Test Product',
            uom: 'EA'
          },
          quantity: 1,
          unitPrice: 100.00,
          discountPct: 0,
          brand: 'PU'
        }
      ],
      terms: 'Net 30',
      billTo: {
        company: 'Test Company',
        address: '123 Test St, Test City, TC 12345',
        contact: 'Test Contact'
      },
      shipTo: {
        company: 'Test Company',
        address: '123 Test St, Test City, TC 12345',
        contact: 'Test Contact'
      },
      headerDiscountPct: 0,
      tax: 0,
      shipping: 0
    }

    // Build payload in Acumatica format (matching Salesforce integration)
    const payload = {
      CustomerID: { value: 'ABRANCH' }, // Use a real customer ID from your system
      ExternalRef: { value: `TEST-${Date.now()}` },
      OrderType: { value: 'QT' },
      Description: { value: 'Test Quote from CRM' },
      FinancialSettings: {
        Terms: { value: 'Net 30' },
        Branch: { value: 'PU' }
      },
      BillToContact: {
        BusinessName: { value: 'Test Company' },
        Attention: { value: 'Test Contact' }
      },
      BillToAddress: {
        AddressLine1: { value: '123 Test St' },
        City: { value: 'Test City' },
        State: { value: 'TC' },
        PostalCode: { value: '12345' },
        Country: { value: 'US' }
      },
      ShipToContact: {
        BusinessName: { value: 'Test Company' },
        Attention: { value: 'Test Contact' }
      },
      ShipToAddress: {
        AddressLine1: { value: '123 Test St' },
        City: { value: 'Test City' },
        State: { value: 'TC' },
        PostalCode: { value: '12345' },
        Country: { value: 'US' }
      },
      Details: [
        {
          InventoryID: { value: 'ABRANCH' }, // Use a real item ID
          Description: { value: 'Test Product' },
          Qty: { value: 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: 100.00 },
          DiscountPct: { value: 0 }
        }
      ]
    }
    
    logger.info('Built quote payload', { payload })
    
    const syncResult = await acumaticaClient.createOrUpdateQuote(payload)
    logger.info('Acumatica sync result', { syncResult })

    if (syncResult.success) {
      return NextResponse.json({ 
        success: true,
        message: 'Quote synced to Acumatica successfully!',
        acumaticaQuoteId: syncResult.id,
        lineGuids: syncResult.lineGuids
      })
    } else {
      return NextResponse.json({ 
        success: false,
        error: syncResult.error 
      }, { status: 500 })
    }
  } catch (error) {
    logger.error('Quote sync failed', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      quoteId: params.id 
    })
    
    return NextResponse.json({ 
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
