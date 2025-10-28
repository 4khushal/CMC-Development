import { logger } from './logger'

interface ConnectionPool {
  connections: Array<{
    id: string
    lastUsed: Date
    isActive: boolean
    token: string
    tokenExpiry: Date
  }>
  maxConnections: number
  requestQueue: Array<() => Promise<any>>
  isProcessingQueue: boolean
}

class AcumaticaConnectionManager {
  private pool: ConnectionPool
  private rateLimiter: Map<string, number> = new Map()
  private lastRequestTime: number = 0
  private readonly RATE_LIMIT_WINDOW = 60000 // 1 minute
  private readonly MAX_REQUESTS_PER_WINDOW = 3 // Very conservative limit - only 3 requests per minute
  private readonly CONNECTION_COOLDOWN = 10000 // 10 seconds between connections
  private readonly MIN_REQUEST_INTERVAL = 20000 // 20 seconds minimum between any requests

  constructor() {
    this.pool = {
      connections: [],
      maxConnections: 3, // Limit concurrent connections
      requestQueue: [],
      isProcessingQueue: false
    }
  }

  private getRateLimitKey(): string {
    const now = Date.now()
    const window = Math.floor(now / this.RATE_LIMIT_WINDOW)
    return `window_${window}`
  }

  private canMakeRequest(): boolean {
    const key = this.getRateLimitKey()
    const currentCount = this.rateLimiter.get(key) || 0
    return currentCount < this.MAX_REQUESTS_PER_WINDOW
  }

  private incrementRateLimit(): void {
    const key = this.getRateLimitKey()
    const currentCount = this.rateLimiter.get(key) || 0
    this.rateLimiter.set(key, currentCount + 1)
  }

  private async enforceMinimumInterval(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    
    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      const waitTime = this.MIN_REQUEST_INTERVAL - timeSinceLastRequest
      console.log(`[CONNECTION_POOL] Enforcing minimum interval: waiting ${waitTime}ms`)
      await this.delay(waitTime)
    }
  }

  private async waitForRateLimit(): Promise<void> {
    while (!this.canMakeRequest()) {
      console.log('[RATE_LIMITER] Waiting for rate limit reset...')
      await this.delay(1000) // Wait 1 second and check again
    }
  }

  private async getAvailableConnection(): Promise<any> {
    // Clean up expired connections
    const now = new Date()
    this.pool.connections = this.pool.connections.filter(conn => 
      conn.isActive && conn.tokenExpiry > now
    )

    // Find an available connection
    const availableConnection = this.pool.connections.find(conn => 
      conn.isActive && conn.tokenExpiry > now
    )

    if (availableConnection) {
      availableConnection.lastUsed = now
      return availableConnection
    }

    // If no available connection and under limit, create new one
    if (this.pool.connections.length < this.pool.maxConnections) {
      return await this.createNewConnection()
    }

    // Wait for a connection to become available
    return await this.waitForConnection()
  }

  private async createNewConnection(): Promise<any> {
    const connectionId = `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Add cooldown between connection attempts
    if (this.pool.connections.length > 0) {
      await this.delay(this.CONNECTION_COOLDOWN)
    }

    const connection = {
      id: connectionId,
      lastUsed: new Date(),
      isActive: true,
      token: '', // Will be set by the caller
      tokenExpiry: new Date()
    }

    this.pool.connections.push(connection)
    console.log(`[CONNECTION_POOL] Created new connection: ${connectionId}`)
    
    return connection
  }

  private async waitForConnection(): Promise<any> {
    return new Promise((resolve) => {
      const checkConnection = () => {
        const availableConnection = this.pool.connections.find(conn => 
          conn.isActive && conn.tokenExpiry > new Date()
        )
        
        if (availableConnection) {
          availableConnection.lastUsed = new Date()
          resolve(availableConnection)
        } else {
          setTimeout(checkConnection, 1000)
        }
      }
      checkConnection()
    })
  }

  async executeRequest<T>(requestFn: (connection: any) => Promise<T>): Promise<T> {
    // Enforce minimum interval between requests
    await this.enforceMinimumInterval()
    
    // Wait for rate limit
    await this.waitForRateLimit()

    // Get available connection
    const connection = await this.getAvailableConnection()

    try {
      // Increment rate limit counter
      this.incrementRateLimit()
      
      // Update last request time
      this.lastRequestTime = Date.now()
      
      // Execute the request
      const result = await requestFn(connection)
      
      console.log(`[CONNECTION_POOL] Request completed successfully with connection: ${connection.id}`)
      return result
    } catch (error) {
      console.error(`[CONNECTION_POOL] Request failed with connection: ${connection.id}`, error)
      
      // If it's a login limit error, mark connection as inactive and wait longer
      if (error instanceof Error && error.message.includes('Login Limit')) {
        connection.isActive = false
        console.log(`[CONNECTION_POOL] Marked connection ${connection.id} as inactive due to login limit`)
        // Wait 2 minutes before allowing new requests
        this.lastRequestTime = Date.now() + 120000
      }
      
      throw error
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  async cleanup(): Promise<void> {
    console.log('[CONNECTION_POOL] Cleaning up connections...')
    this.pool.connections.forEach(conn => {
      conn.isActive = false
    })
    this.pool.connections = []
  }

  getPoolStatus() {
    return {
      activeConnections: this.pool.connections.filter(conn => conn.isActive).length,
      totalConnections: this.pool.connections.length,
      queuedRequests: this.pool.requestQueue.length,
      rateLimitStatus: {
        currentWindow: this.getRateLimitKey(),
        requestsInWindow: this.rateLimiter.get(this.getRateLimitKey()) || 0,
        maxRequests: this.MAX_REQUESTS_PER_WINDOW
      }
    }
  }
}

export const connectionManager = new AcumaticaConnectionManager()
