import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing quote edit flow')

    // Step 1: Create a test quote first
    const quoteData = {
      quoteName: 'Test Quote for Edit Flow',
      amount: 1000,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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
          description: 'Original test product',
          quantity: 2,
          unitPrice: 500,
          discountPct: 0,
          lineTotal: 1000
        }
      ]
    }

    logger.info('Step 1: Creating test quote', { quoteName: quoteData.quoteName })

    // Create quote in Supabase
    const createResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    })

    if (!createResponse.ok) {
      throw new Error(`Failed to create quote: ${createResponse.status}`)
    }

    const createResult = await createResponse.json()
    const quoteId = createResult.quote?.id

    if (!quoteId) {
      throw new Error('Quote created but no ID returned')
    }

    logger.info('Quote created successfully', { quoteId })

    // Step 2: Update the quote with new information
    const updateData = {
      status: 'SENT',
      expirationDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terms: 'N45',
      billTo: {
        company: 'Updated Test Company Inc',
        address: '456 Updated Street',
        contact: 'John Updated',
        street: '456 Updated Street',
        city: 'Updated City',
        state: 'NY',
        zipCode: '10001',
        country: 'United States'
      },
      shipTo: {
        company: 'Updated Test Company Inc',
        address: '456 Updated Street',
        contact: 'Jane Updated',
        street: '456 Updated Street',
        city: 'Updated City',
        state: 'NY',
        zipCode: '10001',
        country: 'United States',
        shipVia: 'EXPRESS'
      },
      headerDiscountPct: 10,
      tax: 50,
      shipping: 25,
      description: 'Updated quote description',
      externalRef: 'UPDATED-REF-123',
      orderType: 'QT',
      customerIdAcu: '1000093',
      currencyId: 'USD',
      branch: 'PU',
      salespersonId: '200105',
      lineItems: [
        {
          id: 'line-1',
          productName: 'Updated Test Product 1',
          description: 'Updated test product description',
          quantity: 3,
          unitPrice: 600,
          discountPct: 5,
          lineTotal: 1710
        },
        {
          id: 'line-2',
          productName: 'New Test Product 2',
          description: 'Brand new test product',
          quantity: 1,
          unitPrice: 200,
          discountPct: 0,
          lineTotal: 200
        }
      ]
    }

    logger.info('Step 2: Updating quote', { quoteId, updateData })

    // Update quote in Supabase
    const updateResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase/${quoteId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    })

    if (!updateResponse.ok) {
      throw new Error(`Failed to update quote: ${updateResponse.status}`)
    }

    const updateResult = await updateResponse.json()
    const updatedQuote = updateResult.quote

    if (!updatedQuote) {
      throw new Error('Quote update failed - no updated quote returned')
    }

    logger.info('Quote updated successfully', { 
      quoteId, 
      newStatus: updatedQuote.status,
      newAmount: updatedQuote.amount 
    })

    // Step 3: Verify the quote was updated correctly
    logger.info('Step 3: Verifying quote updates')

    const verifyResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase/${quoteId}`)
    
    if (!verifyResponse.ok) {
      throw new Error(`Failed to verify quote: ${verifyResponse.status}`)
    }

    const verifyResult = await verifyResponse.json()
    const verifiedQuote = verifyResult.quote

    // Check key updates
    const updatesVerified = {
      statusUpdated: verifiedQuote.status === 'SENT',
      termsUpdated: verifiedQuote.terms === 'N45',
      companyUpdated: verifiedQuote.billTo?.company === 'Updated Test Company Inc',
      discountUpdated: verifiedQuote.headerDiscountPct === 10,
      taxUpdated: verifiedQuote.tax === 50,
      shippingUpdated: verifiedQuote.shipping === 25,
      descriptionUpdated: verifiedQuote.description === 'Updated quote description',
      lineItemsUpdated: verifiedQuote.QuoteLine?.length === 2
    }

    const allUpdatesVerified = Object.values(updatesVerified).every(Boolean)

    if (!allUpdatesVerified) {
      throw new Error(`Some updates were not verified: ${JSON.stringify(updatesVerified)}`)
    }

    logger.info('All quote updates verified successfully', updatesVerified)

    return NextResponse.json({
      success: true,
      message: 'Quote edit flow test successful!',
      originalQuote: {
        id: quoteId,
        name: quoteData.quoteName,
        amount: quoteData.amount,
        status: 'DRAFT'
      },
      updatedQuote: {
        id: quoteId,
        name: verifiedQuote.name || verifiedQuote.description,
        amount: verifiedQuote.amount,
        status: verifiedQuote.status,
        terms: verifiedQuote.terms,
        company: verifiedQuote.billTo?.company,
        discount: verifiedQuote.headerDiscountPct,
        tax: verifiedQuote.tax,
        shipping: verifiedQuote.shipping,
        lineItemsCount: verifiedQuote.QuoteLine?.length || 0
      },
      verification: {
        allUpdatesVerified,
        updatesVerified
      },
      note: 'Quote was successfully created, updated, and verified with all necessary fields'
    })

  } catch (error) {
    logger.error('Error in quote edit flow test', { error })
    return NextResponse.json({
      success: false,
      message: 'Quote edit flow test failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
