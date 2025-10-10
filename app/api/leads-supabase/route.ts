import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { CustomerSyncService } from '@/lib/customer-sync'

// Function to generate a unique Lead ID
function generateLeadId(): string {
  return `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

// GET /api/leads-supabase - Get all leads
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const brand = searchParams.get('brand') || ''

    let query = supabase
      .from('Lead')
      .select('*')
      .order('createdAt', { ascending: false })

    // Apply filters
    if (search) {
      query = query.or(`firstName.ilike.%${search}%,lastName.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`)
    }
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }
    if (brand && brand !== 'all') {
      query = query.eq('brand', brand)
    }

    const { data: leads, error } = await query

    if (error) {
      // Error logged by logger
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Map the data to include proper structure (matching actual database schema)
    const mappedLeads = leads?.map(lead => ({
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
    })) || []

    return NextResponse.json({
      leads: mappedLeads,
      total: mappedLeads.length
    })
  } catch (error) {
    console.error('Error fetching leads:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/leads-supabase - Create new lead
export async function POST(req: NextRequest) {
  try {
    let body
    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    // Validate required fields
    if (!body.firstName || !body.lastName) {
      return NextResponse.json({ 
        error: 'First name and last name are required' 
      }, { status: 400 })
    }

    // Email is required by database schema, provide default if not provided
    if (!body.email || body.email.trim() === '') {
      body.email = `no-email-${Date.now()}@placeholder.com`
    }

    // Generate unique ID
    const leadId = generateLeadId()

    // Prepare lead data with validation (matching actual database schema)
    const leadPayload = {
      id: leadId,
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      company: body.company?.trim() || null,
      email: body.email?.trim() || `no-email-${Date.now()}@placeholder.com`,
      phone: body.phone?.trim() || null,
      jobTitle: body.jobTitle?.trim() || null,
      address: body.address?.trim() || null,
      city: body.city?.trim() || null,
      state: body.state?.trim() || null,
      zipCode: body.zipCode?.trim() || null,
      country: body.country?.trim() || 'US',
      source: body.dataSource || 'WEBSITE',
      status: body.status || 'NEW',
      marketSegment: body.marketSegment || 'RESIDENTIAL',
      contactRole: body.contactRole || 'HOMEOWNER',
      brand: body.brand || 'APU',
      notes: body.qualificationNotes?.trim() || null,
      assignedTo: body.assignedTo?.trim() || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    console.log('Creating lead with payload:', leadPayload)

    const { data: lead, error } = await supabase
      .from('Lead')
      .insert([leadPayload])
      .select()
      .single()

    if (error) {
      // Error logged by logger
      return NextResponse.json({ 
        error: `Database error: ${error.message}`,
        details: error
      }, { status: 500 })
    }

    console.log('Lead created successfully:', lead)

    // Note: Automatic conversion is disabled - leads will only be converted manually via Convert button
    console.log('Lead created and ready for manual conversion via Convert button')

    return NextResponse.json({ 
      lead,
      message: 'Lead created successfully. Use the Convert button to convert to Account, Contact, and Opportunity.'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating lead:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
