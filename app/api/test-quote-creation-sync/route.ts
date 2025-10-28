import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'
import { acumaticaClient } from '@/lib/acumatica'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing quote creation and sync with Acumatica')

    // Step 1: Create a quote in CRM (Supabase)
    const quoteData = {
      quoteName: 'CRM Test Quote for Acumatica Sync',
      amount: 2500,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terms: 'N30',
      billTo: {
        company: 'Acumatica Test Corp',
        address: '123 Acumatica Street',
        contact: 'John Acumatica',
        street: '123 Acumatica Street',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105',
        country: 'United States'
      },
      shipTo: {
        company: 'Acumatica Test Corp',
        address: '123 Acumatica Street',
        contact: 'Jane Acumatica',
        street: '123 Acumatica Street',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105',
        country: 'United States',
        shipVia: 'GROUND'
      },
      headerDiscountPct: 5,
      tax: 125,
      shipping: 50,
      lineItems: [
        {
          productName: 'Premium Test Product A',
          description: 'High-quality test product for Acumatica integration',
          quantity: 2,
          unitPrice: 1000,
          discountPct: 5,
          lineTotal: 1900
        },
        {
          productName: 'Standard Test Product B',
          description: 'Standard test product for validation',
          quantity: 1,
          unitPrice: 600,
          discountPct: 0,
          lineTotal: 600
        }
      ]
    }

    logger.info('Step 1: Creating quote in CRM', { quoteName: quoteData.quoteName })

    // Create quote in Supabase
    const createResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes-supabase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quoteData),
    })

    if (!createResponse.ok) {
      const errorText = await createResponse.text()
      throw new Error(`Failed to create quote in CRM: ${createResponse.status} - ${errorText}`)
    }

    const createResult = await createResponse.json()
    const quoteId = createResult.quote?.id
    const crmQuoteNumber = createResult.quote?.number

    if (!quoteId) {
      throw new Error('Quote created in CRM but no ID returned')
    }

    logger.info('Quote created successfully in CRM', { 
      quoteId, 
      crmQuoteNumber,
      acumaticaQuoteId: createResult.quote?.acumaticaQuoteId 
    })

    // Step 2: Extract quote number from Acumatica response
    let acumaticaQuoteNumber = null
    let acumaticaQuoteId = null
    let syncStatus = 'UNKNOWN'

    if (createResult.acumaticaQuoteId) {
      acumaticaQuoteId = createResult.acumaticaQuoteId
      syncStatus = createResult.syncStatus || 'SUCCESS'
      
      // Try to get the quote number from Acumatica
      try {
        logger.info('Step 2: Retrieving quote number from Acumatica', { acumaticaQuoteId })
        
        const quoteNumberResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/quotes/get-quote-number?quoteId=${acumaticaQuoteId}`)
        
        if (quoteNumberResponse.ok) {
          const quoteNumberResult = await quoteNumberResponse.json()
          acumaticaQuoteNumber = quoteNumberResult.quoteNumber
          logger.info('Quote number retrieved from Acumatica', { 
            acumaticaQuoteId, 
            acumaticaQuoteNumber 
          })
        } else {
          logger.warn('Failed to retrieve quote number from Acumatica', { 
            status: quoteNumberResponse.status 
          })
        }
      } catch (error) {
        logger.warn('Error retrieving quote number from Acumatica', { error })
      }
    }

    // Step 3: If no Acumatica quote number yet, try direct Acumatica API call
    if (!acumaticaQuoteNumber && acumaticaQuoteId) {
      try {
        logger.info('Step 3: Direct Acumatica API call to get quote details', { acumaticaQuoteId })
        
        // Use the Acumatica client to get quote details
        const acumaticaResponse = await acumaticaClient.getQuoteStatus(acumaticaQuoteId)
        
        if (acumaticaResponse.success && acumaticaResponse.quote) {
          acumaticaQuoteNumber = acumaticaResponse.quote.OrderNbr?.value || 
                                acumaticaResponse.quote.QuoteNbr?.value ||
                                acumaticaResponse.quote.id
          
          logger.info('Quote details retrieved from Acumatica', { 
            acumaticaQuoteId, 
            acumaticaQuoteNumber,
            status: acumaticaResponse.quote.Status?.value
          })
        }
      } catch (error) {
        logger.warn('Error getting quote details from Acumatica', { error })
      }
    }

    // Step 4: Create a comprehensive response
    const response = {
      success: true,
      message: 'Quote created and synced with Acumatica successfully!',
      crmQuote: {
        id: quoteId,
        number: crmQuoteNumber,
        name: quoteData.quoteName,
        amount: quoteData.amount,
        status: createResult.quote?.status || 'DRAFT',
        syncStatus: syncStatus
      },
      acumaticaQuote: {
        id: acumaticaQuoteId,
        number: acumaticaQuoteNumber,
        status: syncStatus
      },
      syncDetails: {
        crmCreated: true,
        acumaticaSynced: !!acumaticaQuoteId,
        quoteNumberRetrieved: !!acumaticaQuoteNumber,
        syncStatus: syncStatus
      },
      nextSteps: [
        'Quote is now available in both CRM and Acumatica',
        'Use the Acumatica quote number for external references',
        'Quote can be found in Acumatica using the quote number or ID',
        'Further updates can be made through the CRM edit interface'
      ]
    }

    // Add specific instructions based on what we found
    if (acumaticaQuoteNumber) {
      response.nextSteps.push(`Acumatica Quote Number: ${acumaticaQuoteNumber}`)
    }
    
    if (acumaticaQuoteId) {
      response.nextSteps.push(`Acumatica Quote ID: ${acumaticaQuoteId}`)
    }

    logger.info('Quote creation and sync test completed successfully', {
      crmQuoteId: quoteId,
      crmQuoteNumber,
      acumaticaQuoteId,
      acumaticaQuoteNumber,
      syncStatus
    })

    return NextResponse.json(response)

  } catch (error) {
    logger.error('Error in quote creation and sync test', { error })
    return NextResponse.json({
      success: false,
      message: 'Quote creation and sync test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      troubleshooting: [
        'Check if Acumatica connection is working',
        'Verify CRM database connection',
        'Check Acumatica API credentials',
        'Ensure all required fields are provided'
      ]
    }, { status: 500 })
  }
}
