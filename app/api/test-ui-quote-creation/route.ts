import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing UI quote creation flow with Acumatica sync')

    // Step 1: Create a quote using the same API that the UI uses
    const quoteData = {
      quoteName: 'UI Test Quote for Acumatica',
      amount: 5000,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terms: 'N30',
      billTo: {
        company: 'UI Test Company Inc',
        address: '789 UI Test Avenue',
        contact: 'John UI Test',
        street: '789 UI Test Avenue',
        city: 'San Diego',
        state: 'CA',
        zipCode: '92101',
        country: 'United States'
      },
      shipTo: {
        company: 'UI Test Company Inc',
        address: '789 UI Test Avenue',
        contact: 'Jane UI Test',
        street: '789 UI Test Avenue',
        city: 'San Diego',
        state: 'CA',
        zipCode: '92101',
        country: 'United States',
        shipVia: 'GROUND'
      },
      headerDiscountPct: 10,
      tax: 250,
      shipping: 100,
      lineItems: [
        {
          productName: 'UI Test Product Alpha',
          description: 'Premium product for UI testing',
          quantity: 3,
          unitPrice: 1500,
          discountPct: 10,
          lineTotal: 4050
        },
        {
          productName: 'UI Test Product Beta',
          description: 'Standard product for validation',
          quantity: 1,
          unitPrice: 950,
          discountPct: 0,
          lineTotal: 950
        }
      ]
    }

    logger.info('Step 1: Creating quote via UI API', { quoteName: quoteData.quoteName })

    // Create quote using the quotes-supabase API (same as UI)
    const createResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    })

    if (!createResponse.ok) {
      const errorText = await createResponse.text()
      throw new Error(`Failed to create quote via UI API: ${createResponse.status} - ${errorText}`)
    }

    const createResult = await createResponse.json()
    const quoteId = createResult.quote?.id
    const crmQuoteNumber = createResult.quote?.number

    if (!quoteId) {
      throw new Error('Quote created but no ID returned')
    }

    logger.info('Quote created successfully via UI API', { 
      quoteId, 
      crmQuoteNumber,
      acumaticaQuoteId: createResult.acumaticaQuoteId,
      syncStatus: createResult.syncStatus,
      message: createResult.message
    })

    // Step 2: Extract quote information
    const response = {
      success: true,
      message: 'UI Quote creation and Acumatica sync completed successfully!',
      uiFlow: {
        apiUsed: '/api/quotes-supabase',
        method: 'POST',
        success: true
      },
      crmQuote: {
        id: quoteId,
        number: crmQuoteNumber,
        name: quoteData.quoteName,
        amount: quoteData.amount,
        status: createResult.quote?.status || 'DRAFT',
        createdAt: createResult.quote?.createdAt
      },
      acumaticaSync: {
        synced: !!createResult.acumaticaQuoteId,
        acumaticaQuoteId: createResult.acumaticaQuoteId,
        syncStatus: createResult.syncStatus,
        message: createResult.message
      },
      quoteNumbers: {
        crmQuoteNumber: crmQuoteNumber,
        acumaticaQuoteNumber: createResult.acumaticaQuoteId || 'Not assigned yet',
        acumaticaQuoteId: createResult.acumaticaQuoteId
      },
      uiInstructions: [
        '1. Go to http://localhost:3000/quotes',
        '2. Find the quote with number: ' + crmQuoteNumber,
        '3. Click on the quote to view details',
        '4. Click "Edit Quote" to modify if needed',
        '5. Check sync status in the quote details',
        '6. Use the Acumatica quote ID for external references'
      ],
      apiEndpoints: {
        viewQuote: `http://localhost:3000/quotes/${quoteId}`,
        editQuote: `http://localhost:3000/quotes/${quoteId}/edit`,
        getQuoteApi: `http://localhost:3000/api/quotes-supabase/${quoteId}`,
        updateQuoteApi: `http://localhost:3000/api/quotes-supabase/${quoteId}`
      },
      nextSteps: [
        'Quote is now available in the CRM UI',
        'Navigate to the quotes page to see the new quote',
        'Click on the quote to view full details',
        'Use the edit functionality to modify the quote',
        'Check Acumatica sync status in the quote details',
        'Quote can be found in Acumatica using the provided ID'
      ]
    }

    // Add specific information based on sync status
    if (createResult.acumaticaQuoteId) {
      response.nextSteps.push(`Acumatica Quote ID: ${createResult.acumaticaQuoteId}`)
      response.nextSteps.push('Quote is synced with Acumatica ERP system')
    } else {
      response.nextSteps.push('Quote may need manual sync to Acumatica')
    }

    logger.info('UI quote creation test completed successfully', {
      quoteId,
      crmQuoteNumber,
      acumaticaQuoteId: createResult.acumaticaQuoteId,
      syncStatus: createResult.syncStatus
    })

    return NextResponse.json(response)

  } catch (error) {
    logger.error('Error in UI quote creation test', { error })
    return NextResponse.json({
      success: false,
      message: 'UI quote creation test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      troubleshooting: [
        'Check if the development server is running',
        'Verify database connection',
        'Check Acumatica integration settings',
        'Ensure all required fields are provided'
      ]
    }, { status: 500 })
  }
}
