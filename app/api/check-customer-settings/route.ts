import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    logger.info('Checking available customer classes and terms in Acumatica')
    
    const results = {}
    
    // Check customer classes
    try {
      logger.info('Fetching customer classes...')
      const customerClassesResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/CustomerClass?$top=10', 'GET')
      logger.info('Customer classes response', { customerClassesResponse })
      
      let customerClasses = []
      if (Array.isArray(customerClassesResponse)) {
        customerClasses = customerClassesResponse
      } else if (customerClassesResponse.value && Array.isArray(customerClassesResponse.value)) {
        customerClasses = customerClassesResponse.value
      } else if (customerClassesResponse.CustomerClassID) {
        customerClasses = [customerClassesResponse]
      }
      
      results.customerClasses = customerClasses.map((cc: any) => ({
        id: cc.CustomerClassID?.value,
        description: cc.Description?.value,
        status: cc.Status?.value
      }))
    } catch (error) {
      logger.error('Failed to fetch customer classes', { error: error instanceof Error ? error.message : 'Unknown error' })
      results.customerClassesError = error instanceof Error ? error.message : 'Unknown error'
    }
    
    // Check terms
    try {
      logger.info('Fetching terms...')
      const termsResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Terms?$top=10', 'GET')
      logger.info('Terms response', { termsResponse })
      
      let terms = []
      if (Array.isArray(termsResponse)) {
        terms = termsResponse
      } else if (termsResponse.value && Array.isArray(termsResponse.value)) {
        terms = termsResponse.value
      } else if (termsResponse.TermsID) {
        terms = [termsResponse]
      }
      
      results.terms = terms.map((t: any) => ({
        id: t.TermsID?.value,
        description: t.Description?.value,
        status: t.Status?.value
      }))
    } catch (error) {
      logger.error('Failed to fetch terms', { error: error instanceof Error ? error.message : 'Unknown error' })
      results.termsError = error instanceof Error ? error.message : 'Unknown error'
    }
    
    // Check existing customers to see what classes they use
    try {
      logger.info('Fetching existing customers to see classes...')
      const customersResponse = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer?$top=5', 'GET')
      logger.info('Customers response', { customersResponse })
      
      let customers = []
      if (Array.isArray(customersResponse)) {
        customers = customersResponse
      } else if (customersResponse.value && Array.isArray(customersResponse.value)) {
        customers = customersResponse.value
      } else if (customersResponse.CustomerID) {
        customers = [customersResponse]
      }
      
      results.existingCustomers = customers.map((c: any) => ({
        id: c.CustomerID?.value,
        name: c.CustomerName?.value,
        class: c.CustomerClass?.value,
        status: c.Status?.value,
        terms: c.Terms?.value
      }))
    } catch (error) {
      logger.error('Failed to fetch existing customers', { error: error instanceof Error ? error.message : 'Unknown error' })
      results.customersError = error instanceof Error ? error.message : 'Unknown error'
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Customer settings check completed',
      results
    })
  } catch (error) {
    logger.error('Customer settings check failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Customer settings check failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
