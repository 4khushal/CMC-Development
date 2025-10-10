import { NextRequest } from 'next/server'

// Global in-memory storage for mock data (persists across requests)
declare global {
  var mockLeads: any[] | undefined
}

if (!global.mockLeads) {
  global.mockLeads = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Smith',
    company: 'ABC Corporation',
    email: 'john.smith@abc.com',
    phone: '+1-555-0123',
    brand: 'APU',
    status: 'NEW',
    leadScore: 85,
    dataSource: 'WEBSITE',
    marketSegment: 'COMMERCIAL',
    contactRole: 'ARCHITECT',
    createdAt: '2024-01-15T10:30:00Z',
    productInterest: 'Custom architectural panels',
    qualificationNotes: 'High priority - large commercial project',
    duplicateConfidence: 0,
    convertedAccountId: null,
    convertedContactId: null,
    convertedOpportunityId: null,
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    firstName: 'Jane',
    lastName: 'Doe',
    company: 'XYZ Industries',
    email: 'jane.doe@xyz.com',
    phone: '+1-555-0456',
    brand: 'PU',
    status: 'WORKING',
    leadScore: 72,
    dataSource: 'REFERRAL',
    marketSegment: 'RESIDENTIAL',
    contactRole: 'CONTRACTOR',
    createdAt: '2024-01-14T14:20:00Z',
    productInterest: 'Residential siding solutions',
    qualificationNotes: 'Referred by existing customer',
    duplicateConfidence: 0,
    convertedAccountId: null,
    convertedContactId: null,
    convertedOpportunityId: null,
    updatedAt: '2024-01-14T14:20:00Z'
  },
  {
    id: '3',
    firstName: 'Bob',
    lastName: 'Johnson',
    company: 'DEF Construction',
    email: 'bob.johnson@def.com',
    phone: '+1-555-0789',
    brand: 'SBS',
    status: 'QUALIFIED',
    leadScore: 95,
    dataSource: 'GOOGLE',
    marketSegment: 'HOSPITALITY',
    contactRole: 'DESIGNER',
    createdAt: '2024-01-13T09:15:00Z',
    productInterest: 'Hotel facade systems',
    qualificationNotes: 'Ready for quote - budget approved',
    duplicateConfidence: 0,
    convertedAccountId: null,
    convertedContactId: null,
    convertedOpportunityId: null,
    updatedAt: '2024-01-13T09:15:00Z'
  }
  ]
}

const mockLeads = global.mockLeads

// Mock leads API that works without authentication
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const brand = searchParams.get('brand') || ''
    const status = searchParams.get('status') || ''

    // Filter leads based on search criteria
    let filteredLeads = mockLeads

    if (search) {
      filteredLeads = filteredLeads.filter(lead => 
        lead.firstName.toLowerCase().includes(search.toLowerCase()) ||
        lead.lastName.toLowerCase().includes(search.toLowerCase()) ||
        lead.company.toLowerCase().includes(search.toLowerCase()) ||
        lead.email.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (brand) {
      filteredLeads = filteredLeads.filter(lead => lead.brand === brand)
    }

    if (status) {
      filteredLeads = filteredLeads.filter(lead => lead.status === status)
    }

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedLeads = filteredLeads.slice(startIndex, endIndex)

    return Response.json({
      leads: paginatedLeads,
      pagination: {
        page,
        limit,
        total: filteredLeads.length,
        totalPages: Math.ceil(filteredLeads.length / limit)
      }
    })
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Create new lead
    const newLead = {
      id: `lead_${Date.now()}`,
      ...body,
      leadScore: Math.floor(Math.random() * 100),
      duplicateConfidence: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      convertedAccountId: null,
      convertedContactId: null,
      convertedOpportunityId: null
    }

    // Add to in-memory storage
    mockLeads.push(newLead)

    return Response.json({
      lead: newLead,
      isDuplicate: false,
      message: 'Lead created successfully'
    }, { status: 201 })
  } catch (error) {
    return Response.json(
      { error: 'Failed to create lead' },
      { status: 500 }
    )
  }
}
