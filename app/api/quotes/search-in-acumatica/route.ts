import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const quoteId = searchParams.get('quoteId')
    const externalRef = searchParams.get('externalRef')
    const customerId = searchParams.get('customerId')

    logger.info('Searching for quote in Acumatica', { quoteId, externalRef, customerId })

    if (!quoteId && !externalRef && !customerId) {
      return NextResponse.json({
        error: 'Please provide quoteId, externalRef, or customerId parameter'
      }, { status: 400 })
    }

    let searchResults = []

    try {
      // Search by External Reference (most reliable)
      if (externalRef) {
        logger.info('Searching by External Reference', { externalRef })
        const response = await acumaticaClient.makeRequest(
          `/entity/Salesforce/20.200.001/SalesOrder?$filter=ExternalRef eq '${externalRef}'`,
          'GET'
        )
        searchResults.push({
          searchType: 'External Reference',
          searchValue: externalRef,
          results: response
        })
      }

      // Search by Customer ID
      if (customerId) {
        logger.info('Searching by Customer ID', { customerId })
        const response = await acumaticaClient.makeRequest(
          `/entity/Salesforce/20.200.001/SalesOrder?$filter=CustomerID eq '${customerId}'&$orderby=LastModified desc&$top=10`,
          'GET'
        )
        searchResults.push({
          searchType: 'Customer ID',
          searchValue: customerId,
          results: response
        })
      }

      // Search by Quote ID (if it's stored in a specific field)
      if (quoteId) {
        logger.info('Searching by Quote ID', { quoteId })
        try {
          const response = await acumaticaClient.makeRequest(
            `/entity/Salesforce/20.200.001/SalesOrder?$filter=OrderNbr eq '${quoteId}' or id eq '${quoteId}'`,
            'GET'
          )
          searchResults.push({
            searchType: 'Quote ID',
            searchValue: quoteId,
            results: response
          })
        } catch (error) {
          logger.warn('Quote ID search failed', { quoteId, error: error instanceof Error ? error.message : 'Unknown error' })
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Search completed',
        searchResults: searchResults,
        summary: {
          totalSearches: searchResults.length,
          totalResults: searchResults.reduce((sum, result) => sum + (result.results?.length || 0), 0)
        }
      })

    } catch (error) {
      logger.error('Error searching in Acumatica', { error })
      return NextResponse.json({
        success: false,
        message: 'Error searching in Acumatica',
        error: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 })
    }

  } catch (error) {
    logger.error('Error in search endpoint', { error })
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
