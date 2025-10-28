import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const quoteId = params.id

    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Get quote from persistent mock store
    const quote = persistentMockStore.quotes.get(quoteId)

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    // Return sync status information
    return NextResponse.json({
      quoteId: quote.id,
      quoteNumber: quote.number,
      syncStatus: quote.syncStatus || 'NOT_SYNCED',
      acumaticaQuoteId: quote.acumaticaQuoteId,
      acumaticaSyncAt: quote.acumaticaSyncAt,
      acumaticaSyncError: quote.acumaticaSyncError,
      lastSyncError: quote.lastSyncError,
      updatedAt: quote.updatedAt,
      createdAt: quote.createdAt
    })

  } catch (error) {
    console.error('Error fetching sync status:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
