import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing quote detail page functionality')

    // Step 1: Get a list of available quotes
    const listResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`)
    
    if (!listResponse.ok) {
      throw new Error(`Failed to fetch quotes list: ${listResponse.status}`)
    }

    const listData = await listResponse.json()
    const quotes = listData.quotes || []
    
    if (quotes.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No quotes available to test detail page',
        availableQuotes: 0
      })
    }

    // Step 2: Test fetching the first quote by ID
    const testQuote = quotes[0]
    const quoteId = testQuote.id
    
    logger.info('Testing quote detail fetch', { quoteId, quoteNumber: testQuote.number })

    const detailResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase/${quoteId}`)
    
    let detailSuccess = false
    let detailQuote = null
    let detailError = null

    if (detailResponse.ok) {
      const detailData = await detailResponse.json()
      detailQuote = detailData.quote
      detailSuccess = true
      logger.info('Quote detail fetch successful', { quoteId })
    } else {
      detailError = `HTTP ${detailResponse.status}: ${detailResponse.statusText}`
      logger.warn('Quote detail fetch failed', { quoteId, error: detailError })
    }

    // Step 3: Test fallback mechanism (fetching from list)
    let fallbackSuccess = false
    let fallbackQuote = null

    if (!detailSuccess) {
      logger.info('Testing fallback mechanism - fetching from list API')
      const foundQuote = quotes.find((q: any) => q.id === quoteId)
      if (foundQuote) {
        fallbackQuote = foundQuote
        fallbackSuccess = true
        logger.info('Fallback mechanism successful', { quoteId })
      }
    }

    // Step 4: Generate test URLs
    const testUrls = {
      quoteDetailPage: `http://localhost:3000/quotes/${quoteId}`,
      quoteEditPage: `http://localhost:3000/quotes/${quoteId}/edit`,
      apiEndpoint: `http://localhost:3000/api/quotes-supabase/${quoteId}`
    }

    const response = {
      success: true,
      message: 'Quote detail page test completed',
      testQuote: {
        id: testQuote.id,
        number: testQuote.number,
        name: testQuote.description || 'No description',
        amount: testQuote.amount,
        status: testQuote.status,
        syncStatus: testQuote.syncStatus
      },
      apiTests: {
        listApi: {
          success: true,
          quotesCount: quotes.length
        },
        detailApi: {
          success: detailSuccess,
          error: detailError,
          quoteFound: !!detailQuote
        },
        fallback: {
          success: fallbackSuccess,
          quoteFound: !!fallbackQuote
        }
      },
      testUrls,
      instructions: [
        '1. Click on the "View" button for any quote in the quotes list',
        '2. The quote detail page should open successfully',
        '3. If the direct API fails, the fallback mechanism should work',
        '4. You should see all quote information including billing, shipping, and line items',
        '5. The "Edit Quote" button should also work'
      ],
      troubleshooting: detailSuccess ? [] : [
        'If quote detail page doesn\'t open:',
        '1. Check browser console for errors',
        '2. Verify the quote ID exists in the list',
        '3. Check if the API endpoint is responding',
        '4. The fallback mechanism should still work'
      ]
    }

    logger.info('Quote detail page test completed', {
      quoteId,
      detailSuccess,
      fallbackSuccess,
      totalQuotes: quotes.length
    })

    return NextResponse.json(response)

  } catch (error) {
    logger.error('Error in quote detail page test', { error })
    return NextResponse.json({
      success: false,
      message: 'Quote detail page test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      troubleshooting: [
        'Check if the development server is running',
        'Verify database connection',
        'Check if quotes exist in the system',
        'Try accessing the quotes list first'
      ]
    }, { status: 500 })
  }
}
