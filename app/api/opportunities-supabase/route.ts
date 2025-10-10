import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// GET /api/opportunities-supabase - List opportunities from Supabase
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const accountId = searchParams.get('accountId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const stage = searchParams.get('stage') || ''

    // Build where clause
    const where: any = {}
    
    if (accountId) {
      where.accountId = accountId
    }

    if (search) {
      where.name = { ilike: `%${search}%` }
    }

    if (stage) {
      where.stage = stage
    }

    // Get opportunities with pagination
    const { data: opportunities, error, count } = await supabase
      .from('Opportunity')
      .select(`
        *,
        Account:accountId (
          id,
          name,
          type,
          primaryBrand
        )
      `)
      .match(where)
      .order('name', { ascending: true })
      .range((page - 1) * limit, page * limit - 1)

    if (error) {
      logger.error('Failed to fetch opportunities from Supabase', { error })
      return NextResponse.json(
        { error: 'Failed to fetch opportunities' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      opportunities: opportunities || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    logger.error('Failed to fetch opportunities from Supabase', { error })
    return NextResponse.json(
      { error: 'Failed to fetch opportunities' },
      { status: 500 }
    )
  }
}

// POST /api/opportunities-supabase - Create opportunity in Supabase
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Creating opportunity in Supabase', { 
      name: body.name,
      accountId: body.accountId
    })
    
    // Validate required fields
    if (!body.name) {
      return NextResponse.json(
        { error: 'Opportunity name is required' },
        { status: 400 }
      )
    }

    if (!body.accountId) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    // Generate unique ID
    const opportunityId = `opp-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    
    // Prepare opportunity data
    const opportunityData = {
      id: opportunityId,
      name: body.name,
      accountId: body.accountId,
      stage: body.stage || 'PROSPECTING',
      amount: body.amount || 0,
      probability: body.probability || 25,
      description: body.description || null,
      assignedTo: body.assignedTo || null,
      expectedCloseDate: body.expectedCloseDate || null,
      leadSource: body.leadSource || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Insert opportunity into Supabase
    const { data: newOpportunity, error: opportunityError } = await supabase
      .from('Opportunity')
      .insert([opportunityData])
      .select(`
        *,
        Account:accountId (
          id,
          name,
          type,
          primaryBrand
        )
      `)
      .single()

    if (opportunityError) {
      logger.error('Failed to create opportunity in Supabase', { error: opportunityError })
      return NextResponse.json(
        { error: 'Failed to create opportunity', details: opportunityError.message },
        { status: 500 }
      )
    }

    logger.info('Opportunity created successfully in Supabase', { 
      opportunityId: newOpportunity.id,
      name: newOpportunity.name
    })

    return NextResponse.json({
      opportunity: newOpportunity,
      message: 'Opportunity created successfully'
    }, { status: 201 })
  } catch (error) {
    logger.error('Error creating opportunity in Supabase', { error })
    return NextResponse.json(
      { error: 'Failed to create opportunity', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}