import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

// GET /api/opportunities-supabase - List opportunities from persistent mock store
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const accountId = searchParams.get('accountId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const stage = searchParams.get('stage') || ''

    let filteredOpportunities = [...persistentMockStore.opportunities.getAll()]

    // Apply filters
    if (accountId) {
      filteredOpportunities = filteredOpportunities.filter(opp => opp.accountId === accountId)
    }

    if (search) {
      const searchLower = search.toLowerCase()
      filteredOpportunities = filteredOpportunities.filter(opp =>
        opp.name?.toLowerCase().includes(searchLower) ||
        opp.description?.toLowerCase().includes(searchLower)
      )
    }

    if (stage) {
      filteredOpportunities = filteredOpportunities.filter(opp => opp.stage === stage)
    }

    // Apply pagination
    const total = filteredOpportunities.length
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedOpportunities = filteredOpportunities.slice(startIndex, endIndex)

    return NextResponse.json({
      opportunities: paginatedOpportunities,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      }
    })
  } catch (error) {
    console.error('Error fetching opportunities:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST /api/opportunities-supabase - Create new opportunity
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('Creating opportunity:', body)

    // Validate required fields
    if (!body.name) {
      return NextResponse.json(
        { error: 'Opportunity name is required' },
        { status: 400 }
      )
    }

    // Generate unique ID
    const opportunityId = `opp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Prepare opportunity data
    const opportunityData = {
      id: opportunityId,
      name: body.name,
      accountId: body.accountId || null,
      accountName: body.accountName || null,
      stage: body.stage || 'PROSPECTING',
      amount: body.amount || 0,
      probability: body.probability || 10,
      closeDate: body.closeDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      owner: body.owner || null,
      description: body.description || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Add opportunity to persistent mock store
    const newOpportunity = persistentMockStore.opportunities.add(opportunityData)

    if (!newOpportunity) {
      console.error('Failed to create opportunity in mock store')
      return NextResponse.json(
        { error: 'Failed to create opportunity' },
        { status: 500 }
      )
    }

    console.log('Opportunity created successfully:', newOpportunity.id)

    return NextResponse.json({
      opportunity: newOpportunity,
      message: 'Opportunity created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating opportunity:', error)
    return NextResponse.json(
      { error: 'Failed to create opportunity', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}