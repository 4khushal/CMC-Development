import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/leads-supabase/[id] - Get lead by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id

    if (!leadId) {
      return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 })
    }

    const { data: lead, error } = await supabase
      .from('Lead')
      .select('*')
      .eq('id', leadId)
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Map the data to include proper structure (matching actual database schema)
    const mappedLead = {
      ...lead,
      // Map database fields to expected interface
      dataSource: lead.source || 'WEBSITE',
      qualificationNotes: lead.notes || '',
      leadScore: 0, // Default value since this field doesn't exist in DB
      productInterest: '', // Default value since this field doesn't exist in DB
      // Ensure all fields have proper defaults
      company: lead.company || '',
      phone: lead.phone || '',
      city: lead.city || '',
      state: lead.state || '',
      country: lead.country || 'US',
      marketSegment: lead.marketSegment || 'RESIDENTIAL',
      contactRole: lead.contactRole || 'HOMEOWNER'
    }

    return NextResponse.json({ lead: mappedLead })
  } catch (error) {
    console.error('Error fetching lead:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/leads-supabase/[id] - Update lead by ID
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id

    if (!leadId) {
      return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 })
    }

    let body
    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    // Check if lead exists
    const { data: existingLead, error: fetchError } = await supabase
      .from('Lead')
      .select('id')
      .eq('id', leadId)
      .single()

    if (fetchError || !existingLead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Prepare update data (matching actual database schema)
    const updateData = {
      firstName: body.firstName,
      lastName: body.lastName,
      company: body.company,
      email: body.email,
      phone: body.phone,
      jobTitle: body.jobTitle,
      address: body.address,
      city: body.city,
      state: body.state,
      zipCode: body.zipCode,
      country: body.country,
      source: body.dataSource,
      status: body.status,
      marketSegment: body.marketSegment,
      contactRole: body.contactRole,
      brand: body.brand,
      notes: body.qualificationNotes,
      assignedTo: body.assignedTo,
      updatedAt: new Date().toISOString()
    }

    // Update lead in database
    const { data: lead, error } = await supabase
      .from('Lead')
      .update(updateData)
      .eq('id', leadId)
      .select()
      .single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ lead }, { status: 200 })
  } catch (error) {
    console.error('Error updating lead:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/leads-supabase/[id] - Delete lead by ID
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id

    if (!leadId) {
      return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 })
    }

    // Check if lead exists
    const { data: existingLead, error: fetchError } = await supabase
      .from('Lead')
      .select('id')
      .eq('id', leadId)
      .single()

    if (fetchError || !existingLead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Delete lead from database
    const { error } = await supabase
      .from('Lead')
      .delete()
      .eq('id', leadId)

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Lead deleted successfully' }, { status: 200 })
  } catch (error) {
    console.error('Error deleting lead:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
