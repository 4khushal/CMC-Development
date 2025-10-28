import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { supabaseAdmin } from '@/lib/supabase'

// DELETE /api/quotes-supabase/[id] - Delete quote from persistent mock store
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    console.log('🗑️ [DEBUG] Deleting quote:', quoteId)
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Find quote in persistent mock store
    const quote = persistentMockStore.quotes.getById(quoteId)

    if (!quote) {
      console.log('❌ [DEBUG] Quote not found for deletion:', quoteId)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    const deletedQuote = persistentMockStore.quotes.delete(quoteId)

    console.log('✅ [DEBUG] Quote deleted:', deletedQuote.name)

    return NextResponse.json({
      message: 'Quote deleted successfully',
      quote: deletedQuote
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error deleting quote:', error)
    return NextResponse.json(
      { error: 'Failed to delete quote' },
      { status: 500 }
    )
  }
}

// GET /api/quotes-supabase/[id] - Get quote by ID from persistent mock store with line items from Supabase
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    console.log('🔍 [DEBUG] Fetching quote with ID:', quoteId)
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Find quote in persistent mock store
    const quote = persistentMockStore.quotes.getById(quoteId)

    if (!quote) {
      console.log('❌ [DEBUG] Quote not found:', quoteId)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    console.log('✅ [DEBUG] Quote found:', quote.name)

    // Fetch line items from Supabase database or use quote.lineItems from mock store
    try {
      const { data: lineItems, error: lineItemsError } = await supabaseAdmin
        .from('QuoteLine')
        .select('*')
        .eq('quoteId', quoteId)
        .order('createdAt', { ascending: true })

      if (lineItemsError) {
        console.error('Error fetching line items from Supabase:', lineItemsError)
        // If Supabase doesn't have it, check if mock store has line items
        if (!quote.lineItems || quote.lineItems.length === 0) {
          quote.lineItems = []
        }
      } else {
        console.log(`✅ Found ${lineItems.length} line items from Supabase for quote ${quoteId}`)
        // Merge: Use Supabase items if they exist, otherwise use mock store items
        if (lineItems && lineItems.length > 0) {
          quote.lineItems = lineItems
        } else if (quote.lineItems && quote.lineItems.length > 0) {
          console.log(`📝 Using ${quote.lineItems.length} line items from mock store`)
          // Keep existing mock store line items
        } else {
          quote.lineItems = []
        }
      }
    } catch (lineItemsError) {
      console.error('Error fetching line items:', lineItemsError)
      // Continue with quote even if line items fetch fails
      // Keep existing lineItems from mock store if they exist
      if (!quote.lineItems) {
        quote.lineItems = []
      }
    }

    return NextResponse.json({
      quote
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      }
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error fetching quote:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    )
  }
}

// PUT /api/quotes-supabase/[id] - Update quote in persistent mock store
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    const body = await req.json()
    console.log('🔄 [DEBUG] Updating quote:', quoteId, body)
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Find quote in persistent mock store
    const quote = persistentMockStore.quotes.getById(quoteId)

    if (!quote) {
      console.log('❌ [DEBUG] Quote not found for update:', quoteId)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    // Update quote
    const updatedQuote = persistentMockStore.quotes.update(quoteId, {
      ...body,
      updatedAt: new Date().toISOString()
    })

    console.log('✅ [DEBUG] Quote updated:', updatedQuote.name)

    return NextResponse.json({
      success: true,
      quote: updatedQuote,
      message: 'Quote updated successfully'
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error updating quote:', error)
    return NextResponse.json(
      { error: 'Failed to update quote' },
      { status: 500 }
    )
  }
}