import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/opportunities-supabase/[id] - Get single opportunity by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id

    if (!opportunityId) {
      return NextResponse.json({ error: 'Opportunity ID is required' }, { status: 400 })
    }

    const { data: opportunity, error } = await supabase
      .from('Opportunity')
      .select('*')
      .eq('id', opportunityId)
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!opportunity) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    return NextResponse.json({ opportunity })
  } catch (error) {
    console.error('Error fetching opportunity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/opportunities-supabase/[id] - Update an opportunity by ID
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id

    if (!opportunityId) {
      return NextResponse.json({ error: 'Opportunity ID is required' }, { status: 400 })
    }

    let body
    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    console.log('Updating opportunity:', { opportunityId, body })

    // First, fetch the existing opportunity to ensure it exists
    const { data: existingOpportunity, error: fetchError } = await supabase
      .from('Opportunity')
      .select('*')
      .eq('id', opportunityId)
      .single()

    if (fetchError || !existingOpportunity) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    // Prepare update data (only include fields that exist in the schema)
    const updateData = {
      name: body.name,
      stage: body.stage,
      amount: body.amount,
      closeDate: body.closeDate,
      probability: body.probability,
      description: body.description,
      accountId: body.accountId,
      // Note: leadId column doesn't exist in current schema, so we'll skip it
      updatedAt: new Date().toISOString()
    }

    // Update opportunity in database
    const { data: opportunity, error } = await supabase
      .from('Opportunity')
      .update(updateData)
      .eq('id', opportunityId)
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!opportunity) {
      return NextResponse.json({ error: 'Opportunity not found after update' }, { status: 404 })
    }

    return NextResponse.json({ opportunity }, { status: 200 })
  } catch (error) {
    console.error('Error updating opportunity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/opportunities-supabase/[id] - Delete an opportunity by ID
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id

    if (!opportunityId) {
      return NextResponse.json({ error: 'Opportunity ID is required' }, { status: 400 })
    }

    const { error } = await supabase
      .from('Opportunity')
      .delete()
      .eq('id', opportunityId)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Opportunity deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting opportunity:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
