import { Brand } from '@prisma/client'
import { env } from './env'
import { logger } from './logger'

export interface AcumaticaQuotePayload {
  header: {
    customerId: string
    externalRef: string
    terms?: string
    billTo?: any
    shipTo?: any
    headerDiscountPct: number
    tax: number
    shipping: number
  }
  lines: Array<{
    itemId: string
    description: string
    qty: number
    uom: string
    unitPrice: number
    discountPct: number
    customizations?: any
    brand: Brand
  }>
}

export interface AcumaticaOrderPayload {
  header: {
    customerId: string
    externalRef: string
    requestedShipDate?: string
    billTo?: any
    shipTo?: any
  }
  lines: Array<{
    itemId: string
    description: string
    qty: number
    uom: string
    unitPrice: number
    customizations?: any
    brand: Brand
  }>
}

export interface AcumaticaResponse {
  success: boolean
  id?: string
  lineGuids?: string[]
  error?: string
  fullError?: any
}

class AcumaticaClient {
  private baseUrl: string
  private username: string
  private password: string
  private clientId: string
  private clientSecret: string
  private scope: string
  private token: string | null = null
  private tokenExpiry: Date | null = null

  constructor() {
    this.baseUrl = env.ACUMATICA_BASE_URL
    this.username = env.ACUMATICA_USERNAME
    this.password = env.ACUMATICA_PASSWORD
    this.clientId = env.ACUMATICA_CLIENT_ID
    this.clientSecret = env.ACUMATICA_CLIENT_SECRET
    this.scope = env.ACUMATICA_SCOPE
  }

  private async getAuthToken(): Promise<string> {
    // Check if we have a valid token
    if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
      return this.token
    }

    try {
      const response = await fetch(`${this.baseUrl}/identity/connect/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: this.username,
          password: this.password,
          client_id: this.clientId,
          client_secret: this.clientSecret,
          scope: this.scope
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Auth failed: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      this.token = data.access_token
      this.tokenExpiry = new Date(Date.now() + (data.expires_in * 1000) - 60000) // 1 minute buffer

      logger.info('Acumatica authentication successful')
      return this.token
    } catch (error) {
      logger.error('Acumatica auth failed', { error: error instanceof Error ? error.message : 'Unknown error' })
      throw new Error('Failed to authenticate with Acumatica')
    }
  }

  async makeRequest(endpoint: string, method: string, body?: any): Promise<any> {
    const token = await this.getAuthToken()
    
    // Debug logging
    logger.info('Making Acumatica request', { 
      endpoint, 
      method, 
      body: body ? JSON.stringify(body, null, 2) : 'No body' 
    })
    
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: body ? JSON.stringify(body) : undefined
    })

    if (!response.ok) {
      const errorText = await response.text()
      logger.error('Acumatica API error', { 
        status: response.status, 
        statusText: response.statusText, 
        errorText 
      })
      throw new Error(`Acumatica API error: ${response.status} ${response.statusText} - ${errorText}`)
    }

    return response.json()
  }

  async createOrUpdateQuote(payload: any, forceSalesforce: boolean = false): Promise<AcumaticaResponse> {
    try {
      // Handle both old format (with header) and new format (direct Acumatica)
      const externalRef = payload.header?.externalRef || payload.ExternalRef?.value || 'Unknown'
      logger.info('Creating/updating quote in Acumatica', { externalRef, forceSalesforce })
      
      let response
      if (forceSalesforce) {
        // Force use of Salesforce endpoint
        response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
      } else {
        // Try Default endpoint first, then Salesforce if needed
        try {
          response = await this.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', payload)
        } catch (error) {
          logger.warn('Default endpoint failed, trying Salesforce endpoint', { error: this.parseError(error) })
          response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
        }
      }
      
      return {
        success: true,
        id: response.QuoteNbr || response.OrderNbr,
        lineGuids: response.Details?.map((line: any) => line.LineNbr) || []
      }
    } catch (error) {
      const errorMessage = this.parseError(error)
      const externalRef = payload.header?.externalRef || payload.ExternalRef?.value || 'Unknown'
      logger.error('Failed to create/update quote in Acumatica', { 
        error: errorMessage,
        externalRef,
        fullError: error
      })
      
      return {
        success: false,
        error: errorMessage,
        fullError: error instanceof Error ? error.message : String(error)
      }
    }
  }

  async createSalesOrder(payload: AcumaticaOrderPayload): Promise<AcumaticaResponse> {
    try {
      logger.info('Creating sales order in Acumatica', { externalRef: payload.header.externalRef })
      
      const response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
      
      return {
        success: true,
        id: response.OrderNbr,
        lineGuids: response.Details?.map((line: any) => line.LineNbr) || []
      }
    } catch (error) {
      const errorMessage = this.parseError(error)
      logger.error('Failed to create sales order in Acumatica', { 
        error: errorMessage,
        externalRef: payload.header.externalRef 
      })
      
      return {
        success: false,
        error: errorMessage
      }
    }
  }

  async getQuoteStatus(acumaticaQuoteId: string): Promise<{ status: string; error?: string }> {
    try {
      const response = await this.makeRequest(`/entity/Salesforce/20.200.001/SalesOrder/QT/${acumaticaQuoteId}?$expand=Details`, 'GET')
      return { status: response.Status || 'Unknown' }
    } catch (error) {
      const errorMessage = this.parseError(error)
      return { status: 'ERROR', error: errorMessage }
    }
  }

  async getOrderStatus(acumaticaOrderId: string): Promise<{ status: string; error?: string }> {
    try {
      const response = await this.makeRequest(`/entity/Salesforce/20.200.001/SalesOrder/${acumaticaOrderId}?$expand=Details`, 'GET')
      return { status: response.Status || 'Unknown' }
    } catch (error) {
      const errorMessage = this.parseError(error)
      return { status: 'ERROR', error: errorMessage }
    }
  }

  async getCustomers(): Promise<any[]> {
    try {
      logger.info('Fetching customers from Acumatica')
      const response = await this.makeRequest('/entity/Default/20.200.001/Customer?$top=10', 'GET')
      
      // Handle different response formats
      if (Array.isArray(response)) {
        return response
      } else if (response.value && Array.isArray(response.value)) {
        return response.value
      } else if (response.CustomerID) {
        return [response] // Single customer
      }
      
      return []
    } catch (error) {
      logger.error('Failed to fetch customers from Acumatica', { error: this.parseError(error) })
      return []
    }
  }

  async getInventoryItems(): Promise<any[]> {
    try {
      logger.info('Fetching inventory items from Acumatica')
      const response = await this.makeRequest('/entity/Default/20.200.001/InventoryItem?$top=10', 'GET')
      
      // Handle different response formats
      if (Array.isArray(response)) {
        return response
      } else if (response.value && Array.isArray(response.value)) {
        return response.value
      } else if (response.InventoryID) {
        return [response] // Single item
      }
      
      return []
    } catch (error) {
      logger.error('Failed to fetch inventory items from Acumatica', { error: this.parseError(error) })
      return []
    }
  }

  async getQuotes(): Promise<any[]> {
    try {
      logger.info('Fetching quotes from Acumatica')
      // Try different endpoints to find quotes
      const endpoints = [
        '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=10&$expand=Details',
        '/entity/Default/20.200.001/SalesOrder?$top=10&$expand=Details',
        '/entity/Default/20.200.001/SalesOrder?$top=5'
      ]
      
      for (const endpoint of endpoints) {
        try {
          logger.info(`Trying endpoint: ${endpoint}`)
          const response = await this.makeRequest(endpoint, 'GET')
          
          // Handle different response formats
          if (Array.isArray(response)) {
            logger.info(`Found ${response.length} quotes via array response`)
            return response
          } else if (response.value && Array.isArray(response.value)) {
            logger.info(`Found ${response.value.length} quotes via value array`)
            return response.value
          } else if (response.OrderNbr) {
            logger.info('Found single quote')
            return [response] // Single quote
          }
        } catch (endpointError) {
          logger.warn(`Endpoint ${endpoint} failed, trying next`, { error: this.parseError(endpointError) })
          continue
        }
      }
      
      return []
    } catch (error) {
      logger.error('Failed to fetch quotes from Acumatica', { error: this.parseError(error) })
      return []
    }
  }

  async getQuoteByNumber(quoteNumber: string | { value: string }): Promise<any> {
    try {
      // Extract the actual quote number if it's wrapped in an object
      const actualQuoteNumber = typeof quoteNumber === 'string' ? quoteNumber : quoteNumber.value
      logger.info('Fetching specific quote from Acumatica', { quoteNumber: actualQuoteNumber })
      
      // Try multiple endpoints to find the specific quote
      const endpoints = [
        `/entity/Default/20.200.001/SalesOrder/QT/${actualQuoteNumber}?$expand=Details`,
        `/entity/Default/20.200.001/SalesOrder/${actualQuoteNumber}?$expand=Details`,
        `/entity/Salesforce/20.200.001/SalesOrder/QT/${actualQuoteNumber}?$expand=Details`,
        `/entity/Salesforce/20.200.001/SalesOrder/${actualQuoteNumber}?$expand=Details`
      ]
      
      for (const endpoint of endpoints) {
        try {
          logger.info(`Trying endpoint: ${endpoint}`)
          const response = await this.makeRequest(endpoint, 'GET')
          
          if (response && (response.OrderNbr || response.QuoteNbr)) {
            logger.info('Found quote in Acumatica', { quoteNumber: actualQuoteNumber, endpoint })
            return response
          }
        } catch (endpointError) {
          logger.warn(`Endpoint ${endpoint} failed, trying next`, { error: this.parseError(endpointError) })
          continue
        }
      }
      
      logger.info('Quote not found in Acumatica', { quoteNumber: actualQuoteNumber })
      return null
    } catch (error) {
      logger.error('Failed to fetch quote from Acumatica', { error: this.parseError(error), quoteNumber: actualQuoteNumber })
      return null
    }
  }

  private parseError(error: any): string {
    if (error instanceof Error) {
      // Try to extract meaningful error from Acumatica response
      if (error.message.includes('Acumatica API error')) {
        try {
          const match = error.message.match(/- (.+)$/)
          if (match) {
            const errorBody = JSON.parse(match[1])
            return errorBody.message || errorBody.error || error.message
          }
        } catch {
          // If parsing fails, return the original message
        }
      }
      return error.message
    }
    return 'Unknown error occurred'
  }
}

export const acumaticaClient = new AcumaticaClient()

// Helper functions for building payloads
export function buildQuotePayload(quote: any): AcumaticaQuotePayload {
  const lines = quote.lines.map((line: any) => ({
    itemId: line.product.itemIdAcu,
    description: line.product.name,
    qty: line.quantity,
    uom: line.product.uom || 'EA',
    unitPrice: line.unitPrice,
    discountPct: line.discountPct,
    customizations: line.customizationsJson,
    brand: line.brand
  }))

  return {
    header: {
      customerId: quote.opportunity.account.customerIdAcu!,
      externalRef: quote.number,
      terms: quote.terms,
      billTo: quote.billTo,
      shipTo: quote.shipTo,
      headerDiscountPct: quote.headerDiscountPct,
      tax: quote.tax,
      shipping: quote.shipping
    },
    lines
  }
}

export function buildOrderPayload(order: any): AcumaticaOrderPayload {
  const lines = order.lines.map((line: any) => ({
    itemId: line.product.itemIdAcu,
    description: line.product.name,
    qty: line.quantity,
    uom: line.product.uom || 'EA',
    unitPrice: line.unitPrice,
    customizations: line.customizationsJson,
    brand: line.product.brand
  }))

  return {
    header: {
      customerId: order.account.customerIdAcu!,
      externalRef: order.number,
      requestedShipDate: order.requestedShipDate?.toISOString(),
      billTo: order.billTo,
      shipTo: order.shipTo
    },
    lines
  }
}
