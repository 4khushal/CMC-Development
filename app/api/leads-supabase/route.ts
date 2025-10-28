import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

// Generate unique lead ID
function generateLeadId(): string {
  return `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// GET /api/leads-supabase - Get all leads
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const brand = searchParams.get('brand') || ''

    let filteredLeads = [...persistentMockStore.leads.getAll()]

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase()
      filteredLeads = filteredLeads.filter(lead => 
        lead.firstName.toLowerCase().includes(searchLower) ||
        lead.lastName.toLowerCase().includes(searchLower) ||
        lead.company.toLowerCase().includes(searchLower) ||
        lead.email.toLowerCase().includes(searchLower)
      )
    }
    if (status && status !== 'all') {
      filteredLeads = filteredLeads.filter(lead => lead.status === status)
    }
    if (brand && brand !== 'all') {
      filteredLeads = filteredLeads.filter(lead => lead.brand === brand)
    }

    return NextResponse.json({
      leads: filteredLeads,
      total: filteredLeads.length
    }, {
      headers: {
        'Cache-Control': 'public, max-age=30, s-maxage=30', // Cache for 30 seconds
      }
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

    // Temporarily disable automatic assignment
    const state = body.state?.trim() || null
    const assignment = { assignedTo: 'Default', assignmentReason: 'Manual assignment disabled' }
    
    console.log('Lead assignment determined:', {
      state,
      assignedTo: assignment.assignedTo,
      reason: assignment.assignmentReason
    })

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
      state: state,
      zipCode: body.zipCode?.trim() || null,
      country: body.country?.trim() || 'US',
      source: 'WEBSITE',
      status: 'NEW',
      marketSegment: 'RESIDENTIAL',
      contactRole: 'HOMEOWNER',
      brand: 'APU',
      notes: body.qualificationNotes?.trim() || null,
      assignedTo: assignment.assignedTo, // Use automatic assignment
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Note: owner_code field removed as it doesn't exist in database schema

    console.log('Creating lead with payload:', leadPayload)

    // Add to mock data for development
    const newLead = {
      ...leadPayload,
      leadScore: Math.floor(Math.random() * 100) + 1, // Random lead score
      dataSource: 'WEBSITE',
      productInterest: body.productInterest?.trim() || null,
      qualificationNotes: body.qualificationNotes?.trim() || null,
      convertedToAccountId: null,
      convertedToContactId: null,
      convertedToOpportunityId: null
    }

    persistentMockStore.leads.add(newLead)

    console.log('Lead created successfully (Mock data):', newLead)

    return NextResponse.json({ 
      lead: newLead,
      message: 'Lead created successfully (Mock data). Use the Convert button to convert to Account, Contact, and Opportunity.'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating lead:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
