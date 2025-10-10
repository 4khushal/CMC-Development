import { NextRequest } from 'next/server'

// Global in-memory storage for quotes (same as main quotes API)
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
          productName: 'Custom Architectural Panel - APU',
          description: 'Custom architectural panels for office building',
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
          productName: 'Residential Siding - PU',
          description: 'Residential siding solutions for housing development',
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

// GET /api/quotes/[id] - Get single quote (mock)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const quote = mockQuotes.find(q => q.id === params.id)
    
    if (!quote) {
      return Response.json({ error: 'Quote not found' }, { status: 404 })
    }

    return Response.json({ quote })
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    )
  }
}

// PATCH /api/quotes/[id] - Update quote (mock)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const quoteIndex = mockQuotes.findIndex(q => q.id === params.id)
    
    if (quoteIndex === -1) {
      return Response.json({ error: 'Quote not found' }, { status: 404 })
    }

    // Update the quote
    mockQuotes[quoteIndex] = {
      ...mockQuotes[quoteIndex],
      ...body,
      updatedAt: new Date().toISOString()
    }

    return Response.json({ quote: mockQuotes[quoteIndex] })
  } catch (error) {
    return Response.json(
      { error: 'Failed to update quote' },
      { status: 500 }
    )
  }
}







