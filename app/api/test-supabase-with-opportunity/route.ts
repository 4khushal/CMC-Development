import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// POST /api/test-supabase-with-opportunity - Test Supabase with opportunity creation
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Testing Supabase with opportunity creation', { testData: body })
    
    // First, create a test account
    const accountId = `test-account-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    const accountData = {
      id: accountId,
      name: `Test Account for Quote ${Date.now()}`,
      type: 'CUSTOMER',
      primaryBrand: 'PU',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    logger.info('Creating test account', { accountData })
    const { data: account, error: accountError } = await supabase
      .from('Account')
      .insert([accountData])
      .select('*')
      .single()

    if (accountError) {
      logger.error('Failed to create account', { error: accountError })
      return NextResponse.json(
        { 
          error: 'Failed to create account', 
          details: accountError.message 
        },
        { status: 500 }
      )
    }

    logger.info('Account created successfully', { account })

    // Then, create a test opportunity
    const opportunityId = `test-opportunity-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    const opportunityData = {
      id: opportunityId,
      name: `Test Opportunity for Quote ${Date.now()}`,
      accountId: accountId,
      stage: 'PROSPECTING',
      amount: 10000,
      probability: 25,
      description: 'Test opportunity for quote creation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    logger.info('Creating test opportunity', { opportunityData })
    const { data: opportunity, error: opportunityError } = await supabase
      .from('Opportunity')
      .insert([opportunityData])
      .select('*')
      .single()

    if (opportunityError) {
      logger.error('Failed to create opportunity', { error: opportunityError })
      return NextResponse.json(
        { 
          error: 'Failed to create opportunity', 
          details: opportunityError.message 
        },
        { status: 500 }
      )
    }

    logger.info('Opportunity created successfully', { opportunity })

    // Finally, create a test quote
    const quoteId = `test-quote-${Date.now()}-${Math.floor(Math.random() * 10000)}`
    const quoteNumber = `TEST-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    const quoteData = {
      id: quoteId,
      number: quoteNumber,
      status: 'DRAFT',
      amount: 5000.00,
      terms: 'N30',
      billTo: { 
        company: 'Test Billing Company',
        contact: 'John Test',
        street: '123 Test Street',
        city: 'Test City',
        state: 'CA',
        zipCode: '90210',
        country: 'United States'
      },
      shipTo: { 
        company: 'Test Shipping Company',
        contact: 'Jane Test',
        street: '456 Test Avenue',
        city: 'Test City',
        state: 'CA',
        zipCode: '90210',
        country: 'United States',
        shipVia: 'CRWLWDA'
      },
      headerDiscountPct: 10,
      tax: 0,
      shipping: 100,
      syncStatus: 'PENDING',
      opportunityId: opportunityId, // Use the real opportunity ID
      orderType: 'QT',
      description: 'Test Quote with Real Opportunity',
      shipVia: 'CRWLWDA',
      accountId: accountId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    logger.info('Creating test quote', { quoteData })
    const { data: quote, error: quoteError } = await supabase
      .from('Quote')
      .insert([quoteData])
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        )
      `)
      .single()

    if (quoteError) {
      logger.error('Failed to create quote', { error: quoteError })
      return NextResponse.json(
        { 
          error: 'Failed to create quote', 
          details: quoteError.message 
        },
        { status: 500 }
      )
    }

    logger.info('Quote created successfully', { quote })

    return NextResponse.json({
      success: true,
      message: 'Successfully created account, opportunity, and quote in Supabase',
      account: account,
      opportunity: opportunity,
      quote: quote
    })
  } catch (error) {
    logger.error('Error in Supabase test with opportunity', { error })
    return NextResponse.json(
      { 
        error: 'Failed to test Supabase with opportunity', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

// GET /api/test-supabase-with-opportunity - Get all quotes with relationships
export async function GET(req: NextRequest) {
  try {
    logger.info('Testing Supabase select with relationships')
    
    // Select quotes with relationships
    const { data: quotes, error } = await supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        )
      `)
      .order('createdAt', { ascending: false })
      .limit(10)

    if (error) {
      logger.error('Supabase select with relationships failed', { error })
      return NextResponse.json(
        { 
          error: 'Failed to select quotes with relationships', 
          details: error.message 
        },
        { status: 500 }
      )
    }

    logger.info('Successfully selected quotes with relationships', { count: quotes?.length || 0 })

    return NextResponse.json({
      success: true,
      message: 'Successfully selected quotes with relationships from Supabase',
      count: quotes?.length || 0,
      quotes: quotes || []
    })
  } catch (error) {
    logger.error('Error in Supabase select with relationships test', { error })
    return NextResponse.json(
      { 
        error: 'Failed to test Supabase select with relationships', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
