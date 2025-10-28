import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const quoteId = searchParams.get('quoteId')
    const externalRef = searchParams.get('externalRef')

    if (!quoteId && !externalRef) {
      return NextResponse.json({
        error: 'Please provide either quoteId or externalRef parameter'
      }, { status: 400 })
    }

    logger.info('Getting quote number from Acumatica', { quoteId, externalRef })

    try {
      let response
      
      if (quoteId) {
        // Get quote by ID - use the correct Acumatica format
        response = await acumaticaClient.makeRequest(
          `/entity/Salesforce/20.200.001/SalesOrder/${quoteId}?$expand=Details`,
          'GET'
        )
      } else {
        // Search by External Reference
        const searchResponse = await acumaticaClient.makeRequest(
          `/entity/Salesforce/20.200.001/SalesOrder?$filter=ExternalRef eq '${externalRef}'&$expand=Details`,
          'GET'
        )
        
        if (Array.isArray(searchResponse) && searchResponse.length > 0) {
          response = searchResponse[0]
        } else if (searchResponse && !Array.isArray(searchResponse)) {
          response = searchResponse
        } else {
          return NextResponse.json({
            success: false,
            message: 'Quote not found',
            quoteId,
            externalRef
          }, { status: 404 })
        }
      }

      // Extract quote information
      const quoteNumber = response.QuoteNbr?.value || 
                         response.OrderNbr?.value || 
                         response.QuoteNbr || 
                         response.OrderNbr ||
                         ''

      const orderNumber = response.OrderNbr?.value || 
                         response.OrderNbr || 
                         ''

      const status = response.Status?.value || 
                    response.Status || 
                    'Unknown'

      const isOnHold = response.Hold?.value || 
                      response.Hold || 
                      false

      const isTaxValid = response.IsTaxValid?.value || 
                        response.IsTaxValid || 
                        false

      logger.info('Quote details retrieved', {
        quoteId: response.id,
        quoteNumber,
        orderNumber,
        status,
        isOnHold,
        isTaxValid
      })

      return NextResponse.json({
        success: true,
        quoteId: response.id,
        quoteNumber: quoteNumber,
        orderNumber: orderNumber,
        status: status,
        isOnHold: isOnHold,
        isTaxValid: isTaxValid,
        externalRef: response.ExternalRef?.value || response.ExternalRef,
        customerId: response.CustomerID?.value || response.CustomerID,
        description: response.Description?.value || response.Description,
        totalAmount: response.OrderTotal?.value || response.OrderTotal,
        lastModified: response.LastModified?.value || response.LastModified,
        message: quoteNumber ? 
          `Quote number: ${quoteNumber}` : 
          'Quote created but number not yet assigned (on hold)',
        fullResponse: response
      })

    } catch (error) {
      logger.error('Error getting quote number from Acumatica', { error, quoteId, externalRef })
      
      return NextResponse.json({
        success: false,
        message: 'Error retrieving quote from Acumatica',
        error: error instanceof Error ? error.message : 'Unknown error',
        quoteId,
        externalRef
      }, { status: 500 })
    }

  } catch (error) {
    logger.error('Error in get-quote-number endpoint', { error })
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
