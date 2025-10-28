import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing opportunity-quote relationship flow')

    // Step 1: Create a test opportunity
    const opportunityData = {
      name: 'Test Opportunity for Quote Flow',
      stage: 'PROPOSAL',
      amount: 100000,
      closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      probability: 75,
      description: 'Test opportunity to verify quote creation and relationship',
      accountId: 'test-account-123'
    }

    logger.info('Step 1: Creating test opportunity', { opportunityName: opportunityData.name })

    // Create opportunity in Supabase
    const opportunityResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/opportunities-supabase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(opportunityData),
    })

    if (!opportunityResponse.ok) {
      throw new Error(`Failed to create opportunity: ${opportunityResponse.status}`)
    }

    const opportunityResult = await opportunityResponse.json()
    const opportunityId = opportunityResult.opportunity?.id

    if (!opportunityId) {
      throw new Error('Opportunity created but no ID returned')
    }

    logger.info('Opportunity created successfully', { opportunityId })

    // Step 2: Create a quote for this opportunity
    const quoteData = {
      opportunityId: opportunityId,
      quoteName: 'Test Quote for Opportunity Flow',
      amount: 50000,
      expirationDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terms: 'N30',
      billTo: {
        company: 'Test Company Inc',
        address: '123 Test Street',
        contact: 'John Test',
        street: '123 Test Street',
        city: 'Test City',
        state: 'CA',
        zipCode: '90210',
        country: 'United States'
      },
      shipTo: {
        company: 'Test Company Inc',
        address: '123 Test Street',
        contact: 'Jane Test',
        street: '123 Test Street',
        city: 'Test City',
        state: 'CA',
        zipCode: '90210',
        country: 'United States',
        shipVia: 'GROUND'
      },
      headerDiscountPct: 0,
      tax: 0,
      shipping: 0,
      lineItems: [
        {
          productName: 'Test Product 1',
          description: 'High-quality test product',
          quantity: 2,
          unitPrice: 15000,
          discountPct: 0,
          lineTotal: 30000
        },
        {
          productName: 'Test Product 2',
          description: 'Premium test product',
          quantity: 1,
          unitPrice: 20000,
          discountPct: 0,
          lineTotal: 20000
        }
      ]
    }

    logger.info('Step 2: Creating quote for opportunity', { 
      opportunityId,
      quoteName: quoteData.quoteName 
    })

    // Create quote in Supabase
    const quoteResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    })

    if (!quoteResponse.ok) {
      throw new Error(`Failed to create quote: ${quoteResponse.status}`)
    }

    const quoteResult = await quoteResponse.json()
    const quoteId = quoteResult.quote?.id

    if (!quoteId) {
      throw new Error('Quote created but no ID returned')
    }

    logger.info('Quote created successfully', { quoteId, opportunityId })

    // Step 3: Verify the relationship by fetching quotes for the opportunity
    logger.info('Step 3: Verifying quote-opportunity relationship')

    const relatedQuotesResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase?opportunityId=${opportunityId}`)
    
    if (!relatedQuotesResponse.ok) {
      throw new Error(`Failed to fetch related quotes: ${relatedQuotesResponse.status}`)
    }

    const relatedQuotesResult = await relatedQuotesResponse.json()
    const relatedQuotes = relatedQuotesResult.quotes || []

    // Check if our quote is in the related quotes
    const foundQuote = relatedQuotes.find((quote: any) => quote.id === quoteId)

    if (!foundQuote) {
      throw new Error('Quote not found in opportunity related quotes')
    }

    logger.info('Quote-opportunity relationship verified', {
      opportunityId,
      quoteId,
      relatedQuotesCount: relatedQuotes.length
    })

    // Step 4: Verify the quote appears in the main quotes list
    logger.info('Step 4: Verifying quote appears in main quotes list')

    const allQuotesResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`)
    
    if (!allQuotesResponse.ok) {
      throw new Error(`Failed to fetch all quotes: ${allQuotesResponse.status}`)
    }

    const allQuotesResult = await allQuotesResponse.json()
    const allQuotes = allQuotesResult.quotes || []

    // Check if our quote is in the main quotes list
    const foundInMainList = allQuotes.find((quote: any) => quote.id === quoteId)

    if (!foundInMainList) {
      throw new Error('Quote not found in main quotes list')
    }

    logger.info('Quote found in main quotes list', {
      quoteId,
      totalQuotesCount: allQuotes.length
    })

    return NextResponse.json({
      success: true,
      message: 'Opportunity-quote relationship flow test successful!',
      opportunity: {
        id: opportunityId,
        name: opportunityData.name,
        stage: opportunityData.stage,
        amount: opportunityData.amount
      },
      quote: {
        id: quoteId,
        name: quoteData.quoteName,
        amount: quoteData.amount,
        opportunityId: opportunityId
      },
      verification: {
        relatedQuotesCount: relatedQuotes.length,
        totalQuotesCount: allQuotes.length,
        relationshipVerified: true,
        mainListVerified: true
      },
      note: 'Quote is properly linked to opportunity and visible in both related and main lists'
    })

  } catch (error) {
    logger.error('Error in opportunity-quote flow test', { error })
    return NextResponse.json({
      success: false,
      message: 'Opportunity-quote relationship flow test failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
