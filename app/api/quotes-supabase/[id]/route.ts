import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// DELETE /api/quotes-supabase/[id] - Delete quote from Supabase
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    logger.info('Deleting quote from Supabase', { quoteId })
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // First, delete all related quote lines
    const { error: lineItemsError } = await supabase
      .from('QuoteLine')
      .delete()
      .eq('quoteId', quoteId)

    if (lineItemsError) {
      logger.error('Failed to delete quote lines', { error: lineItemsError, quoteId })
      // Continue with quote deletion even if line items fail
    }

    // Then, delete the quote
    const { data: deletedQuote, error: quoteError } = await supabase
      .from('Quote')
      .delete()
      .eq('id', quoteId)
      .select('*')
      .single()

    if (quoteError) {
      logger.error('Failed to delete quote from Supabase', { error: quoteError, quoteId })
      return NextResponse.json(
        { 
          error: 'Failed to delete quote', 
          details: quoteError.message 
        },
        { status: 500 }
      )
    }

    if (!deletedQuote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    logger.info('Quote deleted successfully from Supabase', { 
      quoteId, 
      quoteNumber: deletedQuote.number 
    })

    return NextResponse.json({
      success: true,
      message: 'Quote deleted successfully',
      deletedQuote: {
        id: deletedQuote.id,
        number: deletedQuote.number,
        description: deletedQuote.description
      }
    })
  } catch (error) {
    logger.error('Error deleting quote from Supabase', { error, quoteId: params.id })
    return NextResponse.json(
      { 
        error: 'Failed to delete quote', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

// GET /api/quotes-supabase/[id] - Get single quote from Supabase
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    logger.info('Fetching quote from Supabase', { quoteId })
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Get quote with relationships
    const { data: quote, error } = await supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        ),
        QuoteLine:QuoteLine (
          id,
          lineNbr,
          productName,
          lineDescription,
          quantity,
          unitPrice,
          discountPct,
          lineTotal
        )
      `)
      .eq('id', quoteId)
      .single()

    if (error) {
      logger.error('Failed to fetch quote from Supabase', { error, quoteId })
      return NextResponse.json(
        { 
          error: 'Failed to fetch quote', 
          details: error.message 
        },
        { status: 500 }
      )
    }

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    logger.info('Quote fetched successfully from Supabase', { 
      quoteId, 
      quoteNumber: quote.number 
    })

    return NextResponse.json({
      success: true,
      quote: quote
    })
  } catch (error) {
    logger.error('Error fetching quote from Supabase', { error, quoteId: params.id })
    return NextResponse.json(
      { 
        error: 'Failed to fetch quote', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

// PUT /api/quotes-supabase/[id] - Update quote in Supabase
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id
    const body = await req.json()
    logger.info('Updating quote in Supabase', { quoteId, updateData: body })
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // Prepare update data
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    }

    // Update the quote
    const { data: updatedQuote, error } = await supabase
      .from('Quote')
      .update(updateData)
      .eq('id', quoteId)
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        )
      `)
      .single()

    if (error) {
      logger.error('Failed to update quote in Supabase', { error, quoteId })
      return NextResponse.json(
        { 
          error: 'Failed to update quote', 
          details: error.message 
        },
        { status: 500 }
      )
    }

    if (!updatedQuote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    logger.info('Quote updated successfully in Supabase', { 
      quoteId, 
      quoteNumber: updatedQuote.number 
    })

    return NextResponse.json({
      success: true,
      message: 'Quote updated successfully',
      quote: updatedQuote
    })
  } catch (error) {
    logger.error('Error updating quote in Supabase', { error, quoteId: params.id })
    return NextResponse.json(
      { 
        error: 'Failed to update quote', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
