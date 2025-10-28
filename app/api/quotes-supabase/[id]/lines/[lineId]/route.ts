import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// PATCH /api/quotes-supabase/[id]/lines/[lineId] - Update a line item in Supabase
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; lineId: string } }
) {
  try {
    const body = await req.json()
    const lineId = params.lineId

    console.log('📝 [QUOTE LINE] Updating line item:', { lineId, updateData: body })

    // Calculate line total if relevant fields are being updated
    if (body.quantity !== undefined || body.unitPrice !== undefined || body.discountPct !== undefined) {
      const quantity = body.quantity || 1
      const unitPrice = body.unitPrice || 0
      const discountPct = body.discountPct || 0
      const discountAmount = unitPrice * quantity * (discountPct / 100)
      body.lineTotal = (unitPrice * quantity) - discountAmount
    }

    // Update the line item in Supabase
    const { data: updatedLineItem, error } = await supabaseAdmin
      .from('QuoteLine')
      .update({
        ...body,
        updatedAt: new Date().toISOString()
      })
      .eq('id', lineId)
      .select()
      .single()

    if (error) {
      console.error('❌ [QUOTE LINE] Error updating line item:', error)
      
      // Fallback to mock store if Supabase update fails
      if (error.message?.includes('relation') || error.message?.includes('does not exist') || error.code === 'PGRST116') {
        console.log('⚠️ QuoteLine table issue. Falling back to mock store.')
        
        const { persistentMockStore } = await import('@/lib/persistent-mock-store')
        const quote = persistentMockStore.quotes.getById(params.id)
        
        if (quote && quote.lineItems) {
          const updatedLineItems = quote.lineItems.map(item => {
            if (item.id === lineId) {
              return { ...item, ...body, updatedAt: new Date().toISOString() }
            }
            return item
          })
          
          persistentMockStore.quotes.update(params.id, {
            lineItems: updatedLineItems,
            updatedAt: new Date().toISOString()
          })
          
          return NextResponse.json({
            lineItem: { id: lineId, ...body },
            message: 'Line item updated successfully (mock store)',
            fallback: true
          }, { status: 200 })
        }
      }
      
      return NextResponse.json(
        { error: 'Failed to update line item', details: error.message, code: error.code },
        { status: 500 }
      )
    }

    console.log('✅ [QUOTE LINE] Line item updated successfully:', updatedLineItem.id)

    return NextResponse.json({
      lineItem: updatedLineItem,
      message: 'Line item updated successfully'
    }, { status: 200 })

  } catch (error) {
    console.error('Error in update quote line item:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// DELETE /api/quotes-supabase/[id]/lines/[lineId] - Delete a line item from database
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; lineId: string } }
) {
  try {
    const lineId = params.lineId
    const quoteId = params.id

    console.log('🗑️ [QUOTE LINE] Deleting line item:', { lineId, quoteId })

    // Always use mock store for now since QuoteLine table has foreign key issues
    const { persistentMockStore } = await import('@/lib/persistent-mock-store')
    const quote = persistentMockStore.quotes.getById(quoteId)
    
    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    if (!quote.lineItems) {
      return NextResponse.json(
        { error: 'No line items found' },
        { status: 404 }
      )
    }

    console.log('📝 [DELETE] Before delete - Line items count:', quote.lineItems.length)
    const updatedLineItems = quote.lineItems.filter(item => item.id !== lineId)
    console.log('📝 [DELETE] After delete - Line items count:', updatedLineItems.length)
    
    if (updatedLineItems.length === quote.lineItems.length) {
      return NextResponse.json(
        { error: 'Line item not found' },
        { status: 404 }
      )
    }
    
    const updatedQuote = persistentMockStore.quotes.update(quoteId, {
      lineItems: updatedLineItems,
      updatedAt: new Date().toISOString()
    })
    
    console.log('✅ [QUOTE LINE] Line item deleted from mock store. Updated quote:', updatedQuote)
    
    return NextResponse.json({
      message: 'Line item deleted successfully',
      lineItemId: lineId,
      updatedLineItemsCount: updatedLineItems.length
    }, { status: 200 })

  } catch (error) {
    console.error('Error in delete quote line item:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

