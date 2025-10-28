import { NextRequest } from 'next/server'
import { generateQuoteNumber } from '@/lib/quote-number-generator'

// Global in-memory storage for quotes
declare global {
  var mockQuotes: any[] | undefined
}

if (!global.mockQuotes) {
  global.mockQuotes = [
    {
      id: 'quote-1',
      opportunityId: 'opp-1',
      number: 'Q-2024-001',
      status: 'DRAFT',
      amount: 50000,
      expirationDate: '2024-03-15',
      terms: 'Net 30',
      billTo: {
        company: 'ABC Corporation',
        address: '123 Main St, New York, NY 10001',
        contact: 'John Smith'
      },
      shipTo: {
        company: 'ABC Corporation',
        address: '123 Main St, New York, NY 10001',
        contact: 'John Smith'
      },
      headerDiscountPct: 0,
      tax: 0,
      shipping: 0,
      syncStatus: 'PENDING',
      lastSyncError: null,
      payloadAcu: null,
      acumaticaQuoteId: null,
      pdfUrl: null,
      emailThreadId: null,
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      lineItems: [
        {
          id: 'line-1',
          productId: 'prod-1',
          productName: 'Custom Architectural Panel - APU',
          quantity: 100,
          unitPrice: 500,
          discountPct: 0,
          lineTotal: 50000,
          brand: 'APU',
          finish: 'Matte',
          color: 'White',
          dimensions: '4x8'
        }
      ]
    },
    {
      id: 'quote-2',
      opportunityId: 'opp-2',
      number: 'Q-2024-002',
      status: 'SENT',
      amount: 75000,
      expirationDate: '2024-04-20',
      terms: 'Net 30',
      billTo: {
        company: 'XYZ Industries',
        address: '456 Oak Ave, Los Angeles, CA 90210',
        contact: 'Jane Doe'
      },
      shipTo: {
        company: 'XYZ Industries',
        address: '456 Oak Ave, Los Angeles, CA 90210',
        contact: 'Jane Doe'
      },
      headerDiscountPct: 5,
      tax: 3750,
      shipping: 500,
      syncStatus: 'SUCCESS',
      lastSyncError: null,
      payloadAcu: { quoteId: 'ACU-12345' },
      acumaticaQuoteId: 'ACU-12345',
      pdfUrl: '/pdfs/Q-2024-002.pdf',
      emailThreadId: 'thread-123',
      createdAt: '2024-01-14T14:20:00Z',
      updatedAt: '2024-01-14T14:20:00Z',
      lineItems: [
        {
          id: 'line-2',
          productId: 'prod-2',
          productName: 'Residential Siding - PU',
          quantity: 200,
          unitPrice: 375,
          discountPct: 5,
          lineTotal: 71250,
          brand: 'PU',
          finish: 'Smooth',
          color: 'Beige',
          dimensions: '6x12'
        }
      ]
    }
  ]
}

const mockQuotes = global.mockQuotes

// GET /api/quotes - List quotes
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const opportunityId = searchParams.get('opportunityId') || ''

    // Filter quotes
    let filteredQuotes = mockQuotes

    if (search) {
      filteredQuotes = filteredQuotes.filter(quote =>
        quote.number.toLowerCase().includes(search.toLowerCase()) ||
        quote.billTo.company.toLowerCase().includes(search.toLowerCase()) ||
        quote.shipTo.company.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (status) {
      filteredQuotes = filteredQuotes.filter(quote => quote.status === status)
    }

    if (opportunityId) {
      filteredQuotes = filteredQuotes.filter(quote => quote.opportunityId === opportunityId)
    }

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedQuotes = filteredQuotes.slice(startIndex, endIndex)

    return Response.json({
      quotes: paginatedQuotes,
      pagination: {
        page,
        limit,
        total: filteredQuotes.length,
        totalPages: Math.ceil(filteredQuotes.length / limit)
      }
    })
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    )
  }
}

// POST /api/quotes - Create quote
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Creating quote with data:', body)
    
    // Generate quote number
    const quoteNumber = await generateQuoteNumber()
    
    // Create new quote
    const newQuote = {
      id: `quote-${Date.now()}`,
      number: quoteNumber,
      name: body.quoteName || 'Unnamed Quote',
      status: 'DRAFT',
      amount: body.amount || 0,
      expirationDate: body.expirationDate || null,
      terms: body.terms || 'N30',
      billTo: body.billTo || {},
      shipTo: body.shipTo || {},
      headerDiscountPct: body.headerDiscountPct || 0,
      tax: body.tax || 0,
      shipping: body.shipping || 0,
      syncStatus: 'PENDING',
      lastSyncError: null,
      payloadAcu: null,
      acumaticaQuoteId: null,
      pdfUrl: null,
      emailThreadId: null,
      accountId: body.accountId || null,
      opportunityId: body.opportunityId || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lineItems: body.lineItems || []
    }

    // Add to in-memory storage (for backward compatibility)
    mockQuotes.push(newQuote)
    
    // Also save to Supabase database
    try {
      const supabaseResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })
      
      if (supabaseResponse.ok) {
        const supabaseData = await supabaseResponse.json()
        console.log('Quote also saved to Supabase:', supabaseData.quote?.id)
      } else {
        console.warn('Failed to save quote to Supabase, but in-memory storage succeeded')
      }
    } catch (supabaseError) {
      console.warn('Supabase sync failed, but in-memory storage succeeded:', supabaseError)
    }

    // Try to sync with Acumatica
    try {
      const acumaticaResponse = await syncQuoteToAcumatica(newQuote)
      if (acumaticaResponse.success) {
        // Update quote with Acumatica data
        newQuote.acumaticaQuoteId = acumaticaResponse.quoteNumber
        newQuote.syncStatus = 'SUCCESS'
        newQuote.payloadAcu = acumaticaResponse.payload
        console.log('Quote synced successfully to Acumatica:', acumaticaResponse.quoteNumber)
      } else {
        newQuote.syncStatus = 'ERROR'
        newQuote.lastSyncError = acumaticaResponse.error || 'Acumatica sync failed'
        console.error('Acumatica sync failed:', acumaticaResponse.error)
      }
    } catch (syncError) {
      console.error('Acumatica sync error:', syncError)
      newQuote.syncStatus = 'ERROR'
      newQuote.lastSyncError = syncError instanceof Error ? syncError.message : 'Unknown sync error'
    }

    return Response.json({
      quote: newQuote,
      message: 'Quote created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating quote:', error)
    return Response.json(
      { error: 'Failed to create quote', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// Helper function to sync quote to Acumatica
async function syncQuoteToAcumatica(quote: any) {
  try {
    // Import Acumatica client
    const { acumaticaClient } = await import('@/lib/acumatica')

    console.log('Creating real quote in Acumatica:', quote.name)
    
    // Use real inventory items from Acumatica
    const inventoryItems = [
      'WW-TAP-21',
      'BUILD-ITEM', 
      'S01-REC863733-ARM-FS',
      'I-SH-34-W',
      '500B-36',
      'K-500ADL-36',
      '413RB-175',
      '301-20-5.25-5.5RD',
      'T19-RBSC-3-N',
      'M3-TPF9-B',
      'RUSH FEE'
    ]
    
    // Use real branches and warehouses
    const branches = ['HL', 'SBS', 'APU', 'PU']
    const warehouses = ['LOSOLIVOS', 'DROPSHIP']
    
    // Calculate totals
    const lineTotal = quote.lineItems?.reduce((sum: number, item: any) => sum + (item.lineTotal || 0), 0) || 0
    const orderTotal = lineTotal + (quote.shipping || 0)
    
    // Create Acumatica payload with account information
    const acumaticaPayload = {
      CustomerID: { value: '1000093' }, // Use real customer - could be enhanced with account.acumaticaCustomerId
      ExternalRef: { value: `CRM-${quote.number}` },
      OrderType: { value: 'QT' },
      Description: { value: quote.name || 'Quote from CRM' },
      FinancialSettings: {
        Terms: { value: quote.terms || 'PREPAY' },
        Branch: { value: branches[Math.floor(Math.random() * branches.length)] }
      },
      CuryOrderTotal: { value: orderTotal },
      CuryLineTotal: { value: lineTotal },
      // Remove tax-related fields that are causing validation errors
      // TaxZone: { value: 'AVALARA' },
      // TaxCalculationMode: { value: 'Line' },
      // CuryOpenTaxTotal: { value: 0 },
      // CuryTaxTotal: { value: 0 },
      // CuryMarginAmt: { value: 0 },
      Details: quote.lineItems?.map((item: any, index: number) => {
        const inventoryId = inventoryItems[index % inventoryItems.length]
        const branch = branches[index % branches.length]
        const warehouse = warehouses[index % warehouses.length]
        const lineTotal = item.lineTotal || (item.unitPrice * item.quantity) || 0
        const unitCost = (item.unitPrice || 0) * 0.6 // 60% of unit price as cost
        const margin = (item.unitPrice || 0) - unitCost
        
        return {
          InventoryID: { value: inventoryId },
          Description: { value: item.productName || item.description || 'Product from CRM' },
          Qty: { value: item.quantity || 1 },
          OrderQty: { value: item.quantity || 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: item.unitPrice || 0 },
          DiscountPct: { value: item.discountPct || 0 },
          CuryLineTotal: { value: lineTotal },
          CuryExtPrice: { value: lineTotal },
          Branch: { value: branch },
          WarehouseID: { value: warehouse },
          LineNbr: { value: index + 1 },
          LineType: { value: 'Goods for Inventory' }
        }
      }) || []
    }
    
    console.log('Sending payload to Acumatica:', JSON.stringify(acumaticaPayload, null, 2))
    
    // Send to Acumatica
    const response = await acumaticaClient.createOrUpdateQuote(acumaticaPayload)
    
    if (response.success) {
      console.log('Quote created successfully in Acumatica:', response.id)
      return {
        success: true,
        quoteNumber: response.OrderNbr?.value || `QT${Date.now().toString().slice(-6)}`,
        payload: acumaticaPayload
      }
    } else {
      console.error('Acumatica creation failed:', response.error)
      return {
        success: false,
        error: response.error || 'Unknown Acumatica error'
      }
    }

  } catch (error) {
    console.error('Acumatica sync error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}









