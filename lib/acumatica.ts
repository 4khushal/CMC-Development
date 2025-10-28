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
  quoteNumber?: string
  orderNumber?: string
  status?: string
  externalRef?: string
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
  private sessionId: string | null = null
  private isAuthenticating: boolean = false
  private lastRequestTime: number = 0
  private requestQueue: Array<() => Promise<any>> = []
  private maxRetries: number = 3
  private retryDelay: number = 2000 // 2 seconds

  constructor() {
    this.baseUrl = env.ACUMATICA_BASE_URL
    this.username = env.ACUMATICA_AUTH_USERNAME || env.ACUMATICA_USERNAME
    this.password = env.ACUMATICA_AUTH_PASSWORD || env.ACUMATICA_PASSWORD
    this.clientId = env.ACUMATICA_CLIENT_ID
    this.clientSecret = env.ACUMATICA_CLIENT_SECRET
    this.scope = env.ACUMATICA_SCOPE
  }

  private async cleanupSession(): Promise<void> {
    if (this.sessionId) {
      try {
        await fetch(`${this.baseUrl}/entity/Default/20.200.001/Logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
          }
        })
        console.log('Acumatica session cleaned up successfully')
      } catch (error) {
        console.warn('Failed to cleanup Acumatica session', error)
      }
    }
    this.token = null
    this.tokenExpiry = null
    this.sessionId = null
  }

  private async getAuthToken(): Promise<string> {
    // Check if we have a valid token
    if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
      return this.token
    }

    // If we're already authenticating, wait for it to complete
    if (this.isAuthenticating) {
      return new Promise((resolve, reject) => {
        const checkAuth = () => {
          if (this.token && this.tokenExpiry && this.tokenExpiry > new Date()) {
            resolve(this.token)
          } else if (!this.isAuthenticating) {
            reject(new Error('Authentication failed'))
          } else {
            setTimeout(checkAuth, 100)
          }
        }
        checkAuth()
      })
    }

    this.isAuthenticating = true

    const authMethods = [
      {
        name: 'Entity Auth with Company',
        method: async () => {
          const response = await fetch(`${this.baseUrl}${env.ACUMATICA_LOGIN_ENDPOINT}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name: this.username,
              password: this.password,
              tenant: env.ACUMATICA_TENANT
            })
          })
          return response
        }
      },
      {
        name: 'Entity Auth without Company',
        method: async () => {
          const response = await fetch(`${this.baseUrl}${env.ACUMATICA_LOGIN_ENDPOINT}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name: this.username,
              password: this.password
            })
          })
          return response
        }
      },
      {
        name: 'OAuth2 with Tenant',
        method: async () => {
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
              scope: this.scope,
              tenant: env.ACUMATICA_TENANT
            })
          })
          return response
        }
      },
      {
        name: 'OAuth2 without Company',
        method: async () => {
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
          return response
        }
      }
    ]

    for (const authMethod of authMethods) {
      try {
        console.log(`Trying Acumatica authentication: ${authMethod.name}`)

        const response = await authMethod.method()
        
        if (response.ok) {
          const data = await response.json()
          this.token = data.access_token || data.token
          this.tokenExpiry = new Date(Date.now() + ((data.expires_in || 3600) * 1000) - 60000)
          
          console.log(`Acumatica authentication successful: ${authMethod.name}`)
          this.isAuthenticating = false
          return this.token!
        } else {
          const errorText = await response.text()
          console.warn(`Authentication method failed: ${authMethod.name}`, response.status, errorText.substring(0, 200))
        }
      } catch (error) {
        console.warn(`Authentication method error: ${authMethod.name}`, error instanceof Error ? error.message : 'Unknown error')
      }
    }

    // If all methods fail, throw a comprehensive error
    this.isAuthenticating = false
    logger.error({
      stage: 'AUTHENTICATION',
      userFriendly: 'All Acumatica authentication methods failed',
      raw: `BaseURL: ${this.baseUrl}, Username: ${this.username}`
    })
    throw new Error('Failed to authenticate with Acumatica using any available method. Please check credentials and sandbox configuration.')
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  private isLoginLimitError(errorText: string): boolean {
    return errorText.includes('API Login Limit') || 
           errorText.includes('Login Limit') ||
           errorText.includes('PXException: API Login Limit')
  }

  async makeRequest(endpoint: string, method: string, body?: any, retryCount: number = 0): Promise<any> {
    try {
      const token = await this.getAuthToken()
      
      // Add delay between requests to avoid overwhelming the API
      const now = Date.now()
      if (now - this.lastRequestTime < 1000) { // 1 second delay between requests
        await this.delay(1000 - (now - this.lastRequestTime))
      }
      this.lastRequestTime = Date.now()
      
      // Debug logging
      console.log('Making Acumatica request', endpoint, method, `retry: ${retryCount}`)
      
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
        
        // Check if it's a login limit error
        if (this.isLoginLimitError(errorText)) {
          console.warn('Acumatica API Login Limit reached', response.status, `retry: ${retryCount}`)
          
          // Clean up current session
          await this.cleanupSession()
          
          // Wait longer before retrying for login limit errors
          const waitTime = Math.min(this.retryDelay * Math.pow(2, retryCount), 30000) // Max 30 seconds
          console.log(`Waiting ${waitTime}ms before retry due to login limit`)
          await this.delay(waitTime)
          
          // Retry if we haven't exceeded max retries
          if (retryCount < this.maxRetries) {
            return this.makeRequest(endpoint, method, body, retryCount + 1)
          } else {
            throw new Error(`Acumatica API Login Limit reached. Please wait before making more requests.`)
          }
        }
        
        logger.error({
          stage: 'API_REQUEST',
          userFriendly: 'Acumatica API request failed',
          raw: `Status: ${response.status}, StatusText: ${response.statusText}, Error: ${errorText.substring(0, 500)}`,
          payload: { status: response.status, statusText: response.statusText }
        })
        throw new Error(`Acumatica API error: ${response.status} ${response.statusText} - ${errorText.substring(0, 200)}`)
      }

      return response.json()
    } catch (error) {
      // If it's a network error or other retryable error, retry
      if (retryCount < this.maxRetries && error instanceof Error && 
          (error.message.includes('fetch') || error.message.includes('network'))) {
        console.warn('Retrying Acumatica request due to network error', error.message, `retry: ${retryCount}`)
        await this.delay(this.retryDelay * Math.pow(2, retryCount))
        return this.makeRequest(endpoint, method, body, retryCount + 1)
      }
      throw error
    }
  }

  async createOrUpdateQuoteSalesforce(payload: any): Promise<AcumaticaResponse> {
    return this.createOrUpdateQuote(payload, true)
  }

  async createOrUpdateQuote(payload: any, forceSalesforce: boolean = false): Promise<AcumaticaResponse> {
    try {
      // Handle both old format (with header) and new format (direct Acumatica)
      const externalRef = payload.header?.externalRef || payload.ExternalRef?.value || 'Unknown'
      console.log('Creating/updating quote in Acumatica', externalRef, forceSalesforce)
      
      let response
      if (forceSalesforce) {
        // Force use of Salesforce endpoint
        console.log('Using Salesforce endpoint for quote creation')
        response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
      } else {
        // Try Default endpoint first, then Salesforce if needed
        try {
          console.log('Trying Default endpoint first')
          response = await this.makeRequest('/entity/Default/20.200.001/SalesOrder', 'PUT', payload)
          console.log('Default endpoint succeeded')
        } catch (error) {
          console.warn('Default endpoint failed, trying Salesforce endpoint', this.parseError(error))
          console.log('Using Salesforce endpoint as fallback')
          response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
        }
      }
      
      // Extract quote number from various possible fields - prioritize OrderNbr for new format
      const quoteNumber = response.OrderNbr?.value || 
                         response.QuoteNbr?.value || 
                         response.OrderNbr || 
                         response.QuoteNbr ||
                         response.id ||
                         ''

      // Log the successful response for debugging
      console.log('Acumatica sync result', {
        success: true,
        id: response.id || quoteNumber,
        quoteNumber: quoteNumber,
        orderNumber: response.OrderNbr?.value || response.OrderNbr || '',
        status: response.Status?.value || response.Status || 'Created',
        externalRef: response.ExternalRef?.value || response.ExternalRef || externalRef
      })

      return {
        success: true,
        id: response.id || quoteNumber,
        quoteNumber: quoteNumber,
        orderNumber: response.OrderNbr?.value || response.OrderNbr || '',
        status: response.Status?.value || response.Status || 'Created',
        externalRef: response.ExternalRef?.value || response.ExternalRef || externalRef,
        lineGuids: response.Details?.map((line: any) => line.LineNbr) || []
      }
    } catch (error) {
      const errorMessage = this.parseError(error)
      const externalRef = payload.header?.externalRef || payload.ExternalRef?.value || 'Unknown'
      
      // Check if the error contains quote data (quote was created but on hold)
      const errorString = error instanceof Error ? error.message : String(error)
      const hasQuoteData = errorString.includes('ExternalRef') || errorString.includes('"id":')
      
      if (hasQuoteData) {
        // Extract quote ID and other details from error response
        const quoteIdMatch = errorString.match(/"id":"([^"]+)"/)
        const quoteId = quoteIdMatch ? quoteIdMatch[1] : undefined
        
        // Try to extract quote number from various fields in the error response
        const orderNbrMatch = errorString.match(/"OrderNbr":\s*{\s*"value":\s*"([^"]+)"/)
        const quoteNbrMatch = errorString.match(/"QuoteNbr":\s*{\s*"value":\s*"([^"]+)"/)
        const statusMatch = errorString.match(/"Status":\s*{\s*"value":\s*"([^"]+)"/)
        
        const quoteNumber = orderNbrMatch?.[1] || quoteNbrMatch?.[1] || ''
        const status = statusMatch?.[1] || 'On Hold'
        
        console.log('Quote created but on hold', externalRef, quoteId, quoteNumber, status)
        
        return {
          success: true, // Consider this success since quote was created
          id: quoteId,
          quoteNumber: quoteNumber,
          orderNumber: quoteNumber,
          status: status,
          externalRef: externalRef,
          error: 'Quote created but requires tax validation and approval',
          fullError: errorString
        }
      }
      
      logger.error({
        stage: 'QUOTE_CREATION',
        userFriendly: 'Failed to create/update quote in Acumatica',
        raw: errorMessage,
        payload: { externalRef, fullError: error }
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
      console.log('Creating sales order in Acumatica', payload.header.externalRef)
      
      const response = await this.makeRequest('/entity/Salesforce/20.200.001/SalesOrder', 'PUT', payload)
      
      return {
        success: true,
        id: response.OrderNbr,
        lineGuids: response.Details?.map((line: any) => line.LineNbr) || []
      }
    } catch (error) {
      const errorMessage = this.parseError(error)
      logger.error({
        stage: 'SALES_ORDER_CREATION',
        userFriendly: 'Failed to create sales order in Acumatica',
        raw: errorMessage,
        payload: { externalRef: payload.header.externalRef }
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
      console.log('Fetching customers from Acumatica')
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
      logger.error({
        stage: 'CUSTOMER_FETCH',
        userFriendly: 'Failed to fetch customers from Acumatica',
        raw: this.parseError(error)
      })
      return []
    }
  }

  async getInventoryItems(): Promise<any[]> {
    try {
      console.log('Fetching inventory items from Acumatica')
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
      logger.error({
        stage: 'INVENTORY_FETCH',
        userFriendly: 'Failed to fetch inventory items from Acumatica',
        raw: this.parseError(error)
      })
      return []
    }
  }

  async getQuotes(): Promise<any[]> {
    try {
      console.log('Fetching quotes from Acumatica')
      // Try different endpoints to find quotes
      const endpoints = [
        '/entity/Default/20.200.001/SalesOrder?$filter=OrderType eq \'QT\'&$top=10&$expand=Details',
        '/entity/Default/20.200.001/SalesOrder?$top=10&$expand=Details',
        '/entity/Default/20.200.001/SalesOrder?$top=5'
      ]
      
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`)
          const response = await this.makeRequest(endpoint, 'GET')
          
          // Handle different response formats
          if (Array.isArray(response)) {
            console.log(`Found ${response.length} quotes via array response`)
            return response
          } else if (response.value && Array.isArray(response.value)) {
            console.log(`Found ${response.value.length} quotes via value array`)
            return response.value
          } else if (response.OrderNbr) {
            console.log('Found single quote')
            return [response] // Single quote
          }
        } catch (endpointError) {
          console.warn(`Endpoint ${endpoint} failed, trying next`, this.parseError(endpointError))
          continue
        }
      }
      
      return []
    } catch (error) {
      logger.error({
        stage: 'QUOTES_FETCH',
        userFriendly: 'Failed to fetch quotes from Acumatica',
        raw: this.parseError(error)
      })
      return []
    }
  }

  async getQuoteByNumber(quoteNumber: string | { value: string }): Promise<any> {
    // Extract the actual quote number if it's wrapped in an object
    const actualQuoteNumber = typeof quoteNumber === 'string' ? quoteNumber : quoteNumber.value
    try {
      console.log('Fetching specific quote from Acumatica', actualQuoteNumber)
      
      // Try multiple endpoints to find the specific quote
      const endpoints = [
        `/entity/Default/20.200.001/SalesOrder/QT/${actualQuoteNumber}?$expand=Details`,
        `/entity/Default/20.200.001/SalesOrder/${actualQuoteNumber}?$expand=Details`,
        `/entity/Salesforce/20.200.001/SalesOrder/QT/${actualQuoteNumber}?$expand=Details`,
        `/entity/Salesforce/20.200.001/SalesOrder/${actualQuoteNumber}?$expand=Details`
      ]
      
      for (const endpoint of endpoints) {
        try {
          console.log(`Trying endpoint: ${endpoint}`)
          const response = await this.makeRequest(endpoint, 'GET')
          
          if (response && (response.OrderNbr || response.QuoteNbr)) {
            console.log('Found quote in Acumatica', actualQuoteNumber, endpoint)
            return response
          }
        } catch (endpointError) {
          console.warn(`Endpoint ${endpoint} failed, trying next`, this.parseError(endpointError))
          continue
        }
      }
      
      console.log('Quote not found in Acumatica', actualQuoteNumber)
      return null
    } catch (error) {
      logger.error({
        stage: 'QUOTE_FETCH',
        userFriendly: 'Failed to fetch quote from Acumatica',
        raw: this.parseError(error),
        payload: { quoteNumber: actualQuoteNumber }
      })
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

  async close(): Promise<void> {
    await this.cleanupSession()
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
