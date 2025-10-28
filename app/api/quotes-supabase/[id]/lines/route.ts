import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// GET /api/quotes-supabase/[id]/lines - Get all line items for a quote
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const quoteId = params.id

    const { data: lineItems, error } = await supabaseAdmin
      .from('QuoteLine')
      .select('*')
      .eq('quoteId', quoteId)
      .order('createdAt', { ascending: true })

    if (error) {
      console.error('Error fetching line items:', error)
      return NextResponse.json(
        { error: 'Failed to fetch line items', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ lineItems: lineItems || [] }, { status: 200 })
  } catch (error) {
    console.error('Error in GET line items:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST /api/quotes-supabase/[id]/lines - Add line item to quote in Supabase
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    const quoteId = params.id

    console.log('📝 [QUOTE LINE] Creating quote line item:', {
      quoteId,
      productId: body.productId,
      quantity: body.quantity,
      unitPrice: body.unitPrice,
      discountPct: body.discountPct
    })

    // Validate required fields
    if (!body.productId || body.quantity === undefined || !body.unitPrice) {
      console.error('❌ [QUOTE LINE] Missing required fields:', {
        hasProductId: !!body.productId,
        hasQuantity: body.quantity !== undefined,
        hasUnitPrice: !!body.unitPrice,
        receivedBody: body
      })
      return NextResponse.json(
        { error: 'Product ID, quantity, and unit price are required', received: body },
        { status: 400 }
      )
    }

    // Validate quantity is positive
    if (body.quantity <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be greater than 0' },
        { status: 400 }
      )
    }

    // Validate unit price is positive
    if (body.unitPrice <= 0) {
      return NextResponse.json(
        { error: 'Unit price must be greater than 0' },
        { status: 400 }
      )
    }

    // Calculate line total
    const discountAmount = body.unitPrice * body.quantity * ((body.discountPct || 0) / 100)
    const lineTotal = (body.unitPrice * body.quantity) - discountAmount

    // Generate unique ID for the line item
    const lineItemId = `quote-line-${Date.now()}-${Math.random().toString(36).substring(7)}`

    // Create line item data matching the actual Supabase schema
    // Only use simple types that Supabase will accept
    const lineItemData: any = {
      id: lineItemId,
      quoteId: quoteId,
      productId: body.productId,
      quantity: parseInt(body.quantity), // Ensure integer
      unitPrice: parseFloat(body.unitPrice), // Ensure decimal
      discountPct: parseFloat(body.discountPct || 0), // Ensure decimal
      lineTotal: parseFloat(lineTotal.toFixed(2)), // Ensure decimal with precision
      brand: (body.brand || 'APU').toUpperCase(), // Ensure uppercase and valid enum
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Add optional text fields only if they exist
    if (body.description) lineItemData.lineDescription = body.description
    if (body.inventoryId) lineItemData.inventoryId = body.inventoryId
    if (body.taxCategory) lineItemData.taxCategory = body.taxCategory
    if (body.uom) lineItemData.uom = body.uom
    
    // Add optional numeric fields
    if (body.orderQty) lineItemData.orderQty = parseInt(body.orderQty)
    if (lineTotal) lineItemData.extendedPrice = parseFloat(lineTotal.toFixed(2))

    console.log('📝 [QUOTE LINE] Line item data to insert:', lineItemData)

    // Try to insert into QuoteLine table in Supabase
    console.log('📝 [QUOTE LINE] Attempting to insert into Supabase:', lineItemData)
    
    const { data: newLineItem, error } = await supabaseAdmin
      .from('QuoteLine')
      .insert(lineItemData)
      .select()
      .single()
    
    console.log('📝 [QUOTE LINE] Insert response:', { data: newLineItem, error })

    if (error) {
      console.error('❌ [QUOTE LINE] Supabase error creating quote line item:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
        fullError: JSON.stringify(error, null, 2)
      })
      
      // Check if table doesn't exist OR if foreign key constraint fails - fall back to storing in quote.lineItems
      if (error.message?.includes('relation') || 
          error.message?.includes('does not exist') || 
          error.code === 'PGRST116' ||
          error.code === '23503' || // Foreign key constraint violation
          error.message?.includes('violates foreign key')) {
        console.log('⚠️ Cannot insert into Supabase QuoteLine table (foreign key constraint or table missing). Falling back to storing in quote.lineItems array.')
        
        // Import the mock store to save in quote.lineItems as fallback
        const { persistentMockStore } = await import('@/lib/persistent-mock-store')
        
        // Get the quote
        const quote = persistentMockStore.quotes.getById(quoteId)
        if (!quote) {
          return NextResponse.json(
            { error: 'Quote not found', details: error.message },
            { status: 404 }
          )
        }

        // Get existing line items
        const existingLineItems = quote.lineItems || []
        
        // Add new line item
        const newLineItem = {
          id: lineItemId,
          productId: body.productId,
          productName: body.productName || '',
          description: body.description || '',
          quantity: body.quantity,
          unitPrice: body.unitPrice,
          discountPct: body.discountPct || 0,
          lineTotal: lineTotal
        }

        const updatedLineItems = [...existingLineItems, newLineItem]
        
        // Update quote with new line items
        const updatedQuote = persistentMockStore.quotes.update(quoteId, {
          lineItems: updatedLineItems,
          updatedAt: new Date().toISOString()
        })

        console.log('✅ [QUOTE LINE] Saved to quote.lineItems array as fallback')
        
        return NextResponse.json({
          lineItem: newLineItem,
          message: 'Line item added successfully (saved to quote)',
          fallback: true
        }, { status: 201 })
      }
      
      // Return the detailed error to help user debug
      return NextResponse.json(
        { 
          error: 'Failed to create quote line item', 
          details: error.message, 
          code: error.code,
          hint: 'QuoteLine table may have a foreign key constraint that needs to be removed. See add-quote-line-table.sql for fix.'
        },
        { status: 500 }
      )
    }

    console.log('✅ [QUOTE LINE] Quote line item created successfully:', newLineItem.id)

    return NextResponse.json({
      lineItem: newLineItem,
      message: 'Line item added successfully'
    }, { status: 201 })

  } catch (error) {
    console.error('Error in create quote line item:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}