import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// POST /api/test-supabase-simple - Test simple Supabase insert
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Testing simple Supabase insert', { testData: body })
    
    // Generate unique IDs
    const quoteId = `test-quote-${Date.now()}`
    const quoteNumber = `TEST-${Date.now()}`
    
    // Simple test data that matches the schema
    const testData = {
      id: quoteId,
      number: quoteNumber,
      status: 'DRAFT',
      amount: 1000.00,
      terms: 'N30',
      billTo: { company: 'Test Company' },
      shipTo: { company: 'Test Shipping' },
      headerDiscountPct: 0,
      tax: 0,
      shipping: 0,
      syncStatus: 'PENDING',
      opportunityId: 'standalone', // Use a simple string for testing
      orderType: 'QT',
      description: 'Test Quote from API',
      shipVia: 'CRWLWDA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    logger.info('Inserting test data into Supabase', { testData })

    // Insert into Supabase
    const { data: result, error } = await supabase
      .from('Quote')
      .insert([testData])
      .select('*')
      .single()

    if (error) {
      logger.error('Supabase insert failed', { error })
      return NextResponse.json(
        { 
          error: 'Failed to insert into Supabase', 
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      )
    }

    logger.info('Successfully inserted into Supabase', { result })

    return NextResponse.json({
      success: true,
      message: 'Successfully inserted test data into Supabase',
      data: result
    })
  } catch (error) {
    logger.error('Error in simple Supabase test', { error })
    return NextResponse.json(
      { 
        error: 'Failed to test Supabase', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

// GET /api/test-supabase-simple - Test simple Supabase select
export async function GET(req: NextRequest) {
  try {
    logger.info('Testing simple Supabase select')
    
    // Select from Supabase
    const { data: quotes, error } = await supabase
      .from('Quote')
      .select('*')
      .order('createdAt', { ascending: false })
      .limit(5)

    if (error) {
      logger.error('Supabase select failed', { error })
      return NextResponse.json(
        { 
          error: 'Failed to select from Supabase', 
          details: error.message,
          code: error.code,
          hint: error.hint
        },
        { status: 500 }
      )
    }

    logger.info('Successfully selected from Supabase', { count: quotes?.length || 0 })

    return NextResponse.json({
      success: true,
      message: 'Successfully selected data from Supabase',
      count: quotes?.length || 0,
      quotes: quotes || []
    })
  } catch (error) {
    logger.error('Error in simple Supabase select test', { error })
    return NextResponse.json(
      { 
        error: 'Failed to test Supabase select', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
