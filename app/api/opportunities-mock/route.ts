import { NextRequest } from 'next/server'

// Global in-memory storage for opportunities
declare global {
  var mockOpportunities: any[] | undefined
}

if (!global.mockOpportunities) {
  global.mockOpportunities = [
    {
      id: 'opp-1',
      accountName: 'ABC Corporation',
      primaryContactName: 'John Smith',
      primaryContactEmail: 'john.smith@abc.com',
      primaryContactPhone: '+1-555-0123',
      stage: 'PROSPECTING',
      amount: 50000,
      probability: 25,
      closeDate: '2024-03-15',
      primaryBrand: 'APU',
      useCase: 'Custom architectural panels for new office building',
      description: 'Large commercial project requiring custom architectural panels for a new 20-story office building in downtown.',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      leadId: '1'
    },
    {
      id: 'opp-2',
      accountName: 'XYZ Industries',
      primaryContactName: 'Jane Doe',
      primaryContactEmail: 'jane.doe@xyz.com',
      primaryContactPhone: '+1-555-0456',
      stage: 'QUALIFICATION',
      amount: 75000,
      probability: 50,
      closeDate: '2024-04-20',
      primaryBrand: 'PU',
      useCase: 'Residential siding solutions for housing development',
      description: 'Large residential development project requiring siding solutions.',
      createdAt: '2024-01-14T14:20:00Z',
      updatedAt: '2024-01-14T14:20:00Z',
      leadId: '2'
    }
  ]
}

const mockOpportunities = global.mockOpportunities

// GET /api/opportunities-mock - List opportunities
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const stage = searchParams.get('stage') || ''

    // Filter opportunities
    let filteredOpportunities = mockOpportunities

    if (search) {
      filteredOpportunities = filteredOpportunities.filter(opp =>
        opp.accountName.toLowerCase().includes(search.toLowerCase()) ||
        opp.primaryContactName.toLowerCase().includes(search.toLowerCase()) ||
        opp.useCase.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (stage) {
      filteredOpportunities = filteredOpportunities.filter(opp => opp.stage === stage)
    }

    // Pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedOpportunities = filteredOpportunities.slice(startIndex, endIndex)

    return Response.json({
      opportunities: paginatedOpportunities,
      pagination: {
        page,
        limit,
        total: filteredOpportunities.length,
        totalPages: Math.ceil(filteredOpportunities.length / limit)
      }
    })
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch opportunities' },
      { status: 500 }
    )
  }
}

// POST /api/opportunities-mock - Create opportunity
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Create new opportunity
    const newOpportunity = {
      id: `opp-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Add to in-memory storage
    mockOpportunities.push(newOpportunity)

    return Response.json({
      opportunity: newOpportunity,
      message: 'Opportunity created successfully'
    }, { status: 201 })
  } catch (error) {
    return Response.json(
      { error: 'Failed to create opportunity' },
      { status: 500 }
    )
  }
}









