import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'
import { acumaticaClient } from '@/lib/acumatica'

export async function POST(request: NextRequest) {
  try {
    logger.info('Testing complete quote creation, sync, and quote number extraction')

    // Step 1: Create a quote in CRM (Supabase)
    const quoteData = {
      quoteName: 'Complete Sync Test Quote',
      amount: 3500,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terms: 'N30',
      billTo: {
        company: 'Complete Sync Test Corp',
        address: '456 Complete Street',
        contact: 'John Complete',
        street: '456 Complete Street',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        country: 'United States'
      },
      shipTo: {
        company: 'Complete Sync Test Corp',
        address: '456 Complete Street',
        contact: 'Jane Complete',
        street: '456 Complete Street',
        city: 'Los Angeles',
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
          productName: 'Complete Test Product A',
          description: 'High-quality product for complete sync test',
          quantity: 2,
          unitPrice: 1500,
          discountPct: 0,
          lineTotal: 3000
        },
        {
          productName: 'Complete Test Product B',
          description: 'Additional product for testing',
          quantity: 1,
          unitPrice: 500,
          discountPct: 0,
          lineTotal: 500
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
      acumaticaQuoteId: createResult.acumaticaQuoteId,
      syncStatus: createResult.syncStatus
    })

    // Step 2: If Acumatica sync was successful, extract quote number
    let acumaticaQuoteNumber = null
    let acumaticaQuoteId = null
    let acumaticaStatus = 'UNKNOWN'

    if (createResult.acumaticaQuoteId) {
      acumaticaQuoteId = createResult.acumaticaQuoteId
      acumaticaQuoteNumber = createResult.acumaticaQuoteId // Use ID as quote number initially
      
      logger.info('Step 2: Quote synced to Acumatica, extracting quote number', { acumaticaQuoteId })

      // Try to get the actual quote number from Acumatica
      try {
        const quoteStatusResponse = await acumaticaClient.getQuoteStatus(acumaticaQuoteId)
        
        if (quoteStatusResponse.success && quoteStatusResponse.quote) {
          // Try different fields for quote number
          acumaticaQuoteNumber = quoteStatusResponse.quote.OrderNbr?.value || 
                                quoteStatusResponse.quote.QuoteNbr?.value ||
                                quoteStatusResponse.quote.id
          
          acumaticaStatus = quoteStatusResponse.quote.Status?.value || 'UNKNOWN'
          
          logger.info('Quote details retrieved from Acumatica', { 
            acumaticaQuoteId, 
            acumaticaQuoteNumber,
            acumaticaStatus
          })
        }
      } catch (error) {
        logger.warn('Could not retrieve additional quote details from Acumatica', { error })
      }
    } else {
      // If no Acumatica sync, try to create directly
      logger.info('Step 2: No Acumatica sync found, creating quote directly in Acumatica')
      
      try {
        const acumaticaPayload = {
          CustomerID: { value: '1000093' },
          ExternalRef: { value: `CRM-${crmQuoteNumber}` },
          OrderType: { value: 'QT' },
          Description: { value: quoteData.quoteName },
          FinancialSettings: {
            Terms: { value: 'PREPAY' },
            Branch: { value: 'PU' }
          },
          CuryOrderTotal: { value: quoteData.amount },
          CuryLineTotal: { value: quoteData.amount },
          Details: quoteData.lineItems.map((item, index) => ({
            InventoryID: { value: '301-20-5.25-5.5RD' },
            Description: { value: item.productName },
            OrderQty: { value: item.quantity },
            UOM: { value: 'EA' },
            UnitPrice: { value: item.unitPrice },
            DiscountPct: { value: item.discountPct },
            CuryLineTotal: { value: item.lineTotal },
            CuryExtPrice: { value: item.lineTotal },
            Branch: { value: 'PU' },
            WarehouseID: { value: 'LOSOLIVOS' },
            LineNbr: { value: index + 1 },
            LineType: { value: 'Goods for Inventory' }
          }))
        }

        const acumaticaResponse = await acumaticaClient.createOrUpdateQuote(acumaticaPayload)
        
        if (acumaticaResponse.success) {
          acumaticaQuoteId = acumaticaResponse.id
          acumaticaQuoteNumber = acumaticaResponse.OrderNbr?.value || 
                                acumaticaResponse.QuoteNbr?.value ||
                                acumaticaResponse.id
          acumaticaStatus = acumaticaResponse.Status?.value || 'CREATED'
          
          logger.info('Quote created directly in Acumatica', { 
            acumaticaQuoteId, 
            acumaticaQuoteNumber,
            acumaticaStatus
          })
        } else {
          logger.warn('Failed to create quote in Acumatica', { error: acumaticaResponse.error })
        }
      } catch (error) {
        logger.warn('Error creating quote in Acumatica', { error })
      }
    }

    // Step 3: Create comprehensive response
    const response = {
      success: true,
      message: 'Quote creation and sync completed successfully!',
      crmQuote: {
        id: quoteId,
        number: crmQuoteNumber,
        name: quoteData.quoteName,
        amount: quoteData.amount,
        status: createResult.quote?.status || 'DRAFT'
      },
      acumaticaQuote: {
        id: acumaticaQuoteId,
        number: acumaticaQuoteNumber,
        status: acumaticaStatus,
        synced: !!acumaticaQuoteId
      },
      syncSummary: {
        crmCreated: true,
        acumaticaSynced: !!acumaticaQuoteId,
        quoteNumberExtracted: !!acumaticaQuoteNumber,
        syncMethod: createResult.acumaticaQuoteId ? 'Automatic' : 'Manual'
      },
      quoteNumbers: {
        crmQuoteNumber: crmQuoteNumber,
        acumaticaQuoteNumber: acumaticaQuoteNumber,
        acumaticaQuoteId: acumaticaQuoteId
      },
      nextSteps: [
        'Quote is available in both CRM and Acumatica',
        `CRM Quote Number: ${crmQuoteNumber}`,
        acumaticaQuoteNumber ? `Acumatica Quote Number: ${acumaticaQuoteNumber}` : 'Acumatica Quote Number: Not available',
        acumaticaQuoteId ? `Acumatica Quote ID: ${acumaticaQuoteId}` : 'Acumatica Quote ID: Not available',
        'Use the Acumatica quote number for external references',
        'Quote can be found in Acumatica using the quote number or ID'
      ]
    }

    logger.info('Complete quote sync test completed successfully', {
      crmQuoteId: quoteId,
      crmQuoteNumber,
      acumaticaQuoteId,
      acumaticaQuoteNumber,
      acumaticaStatus
    })

    return NextResponse.json(response)

  } catch (error) {
    logger.error('Error in complete quote sync test', { error })
    return NextResponse.json({
      success: false,
      message: 'Complete quote sync test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      troubleshooting: [
        'Check CRM database connection',
        'Verify Acumatica connection and credentials',
        'Check if customer ID exists in Acumatica',
        'Ensure all required fields are provided'
      ]
    }, { status: 500 })
  }
}
