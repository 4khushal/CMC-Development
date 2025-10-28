import { persistentMockStore } from './persistent-mock-store'
import { acumaticaClient } from './acumatica'
import { connectionManager } from './acumatica-connection-manager'

interface QueuedQuote {
  id: string
  quoteId: string
  quoteNumber: string
  customerId: string
  priority: number
  retryCount: number
  maxRetries: number
  createdAt: Date
  lastAttempt: Date | null
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'RETRY'
}

class QuoteSyncQueue {
  private queue: QueuedQuote[] = []
  private isProcessing: boolean = false
  private processingInterval: NodeJS.Timeout | null = null
  private readonly PROCESS_INTERVAL = 120000 // 2 minutes - much slower processing
  private readonly MAX_RETRIES = 2 // Reduced retries
  private readonly RETRY_DELAY = 300000 // 5 minutes between retries

  constructor() {
    this.startProcessing()
  }

  async addQuote(quoteId: string, priority: number = 1): Promise<void> {
    try {
      // Fetch quote details from persistent mock store
      const quote = persistentMockStore.quotes.getById(quoteId)

      if (!quote) {
        console.error(`[SYNC_QUEUE] Failed to fetch quote ${quoteId}: Quote not found in mock store`)
        return
      }

      // Get account information for customer ID
      const account = persistentMockStore.accounts.getById(quote.accountId)
      const customerId = account?.customerId || quote.customerId || null

      const queuedQuote: QueuedQuote = {
        id: `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        quoteId: quote.id,
        quoteNumber: quote.number,
        customerId: customerId,
        priority,
        retryCount: 0,
        maxRetries: this.MAX_RETRIES,
        createdAt: new Date(),
        lastAttempt: null,
        status: 'PENDING'
      }

      // Check if quote is already in queue
      const existingIndex = this.queue.findIndex(q => q.quoteId === quoteId)
      if (existingIndex >= 0) {
        // Update existing entry
        this.queue[existingIndex] = { ...queuedQuote, id: this.queue[existingIndex].id }
        console.log(`[SYNC_QUEUE] Updated existing queue entry for quote ${quote.number}`)
      } else {
        // Add new entry
        this.queue.push(queuedQuote)
        console.log(`[SYNC_QUEUE] Added quote ${quote.number} to queue (priority: ${priority})`)
      }

      // Sort queue by priority (higher priority first)
      this.queue.sort((a, b) => b.priority - a.priority)

    } catch (error) {
      console.error(`[SYNC_QUEUE] Error adding quote ${quoteId} to queue:`, error)
    }
  }

  private startProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
    }

    this.processingInterval = setInterval(() => {
      this.processQueue()
    }, this.PROCESS_INTERVAL)

    console.log('[SYNC_QUEUE] Started processing queue')
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return
    }

    this.isProcessing = true
    console.log(`[SYNC_QUEUE] Processing queue with ${this.queue.length} items`)

    try {
      // Process only 1 quote at a time to avoid login limits
      const toProcess = this.queue
        .filter(q => q.status === 'PENDING' || (q.status === 'RETRY' && this.shouldRetry(q)))
        .slice(0, 1)

      const promises = toProcess.map(quote => this.processQuote(quote))
      await Promise.allSettled(promises)

    } catch (error) {
      console.error('[SYNC_QUEUE] Error processing queue:', error)
    } finally {
      this.isProcessing = false
    }
  }

  private shouldRetry(quote: QueuedQuote): boolean {
    if (quote.retryCount >= quote.maxRetries) {
      return false
    }

    if (!quote.lastAttempt) {
      return true
    }

    const timeSinceLastAttempt = Date.now() - quote.lastAttempt.getTime()
    return timeSinceLastAttempt >= this.RETRY_DELAY
  }

  private async processQuote(queuedQuote: QueuedQuote): Promise<void> {
    try {
      console.log(`[SYNC_QUEUE] Processing quote ${queuedQuote.quoteNumber} (attempt ${queuedQuote.retryCount + 1})`)
      
      queuedQuote.status = 'PROCESSING'
      queuedQuote.lastAttempt = new Date()

      // Use connection manager for the request
      const result = await connectionManager.executeRequest(async (connection) => {
        // Fetch fresh quote data from persistent mock store
        const quote = persistentMockStore.quotes.getById(queuedQuote.quoteId)

        if (!quote) {
          throw new Error(`Quote ${queuedQuote.quoteId} not found in mock store`)
        }

        // Get account information
        const account = persistentMockStore.accounts.getById(quote.accountId)
        if (!account) {
          throw new Error(`Account ${quote.accountId} not found for quote ${queuedQuote.quoteId}`)
        }

        // Create Acumatica payload
        const acumaticaPayload = await this.createAcumaticaPayload(quote)
        
        // Sync with Acumatica
        return await acumaticaClient.createOrUpdateQuote(acumaticaPayload, true)
      })

      if (result.success) {
        // Update quote in persistent mock store
        console.log(`[SYNC_QUEUE] Updating quote ${queuedQuote.quoteId} with sync status SUCCESS`)
        const updateResult = persistentMockStore.quotes.update(queuedQuote.quoteId, {
          acumaticaQuoteId: result.id,
          syncStatus: 'SUCCESS',
          acumaticaSyncAt: new Date().toISOString(),
          acumaticaSyncError: null,
          updatedAt: new Date().toISOString()
        })

        if (updateResult) {
          console.log(`[SYNC_QUEUE] Quote ${queuedQuote.quoteId} updated successfully in mock store`)
        } else {
          console.error(`[SYNC_QUEUE] Failed to update quote ${queuedQuote.quoteId} in mock store`)
        }

        queuedQuote.status = 'SUCCESS'
        console.log(`[SYNC_QUEUE] Successfully synced quote ${queuedQuote.quoteNumber} to Acumatica`)

        // Remove from queue
        this.removeFromQueue(queuedQuote.id)

      } else {
        throw new Error(result.error || 'Unknown sync error')
      }

    } catch (error) {
      console.error(`[SYNC_QUEUE] Failed to sync quote ${queuedQuote.quoteNumber}:`, error)
      
      queuedQuote.retryCount++
      
      if (queuedQuote.retryCount >= queuedQuote.maxRetries) {
        queuedQuote.status = 'FAILED'
        
        // Update quote in persistent mock store with error
        persistentMockStore.quotes.update(queuedQuote.quoteId, {
          syncStatus: 'ERROR',
          acumaticaSyncError: error instanceof Error ? error.message : 'Unknown error',
          updatedAt: new Date().toISOString()
        })

        console.log(`[SYNC_QUEUE] Quote ${queuedQuote.quoteNumber} failed after ${queuedQuote.maxRetries} attempts`)
        this.removeFromQueue(queuedQuote.id)
      } else {
        queuedQuote.status = 'RETRY'
        console.log(`[SYNC_QUEUE] Quote ${queuedQuote.quoteNumber} will be retried (attempt ${queuedQuote.retryCount + 1}/${queuedQuote.maxRetries})`)
      }
    }
  }

  private async createAcumaticaPayload(quote: any): Promise<any> {
    // This is a simplified version - you can expand this based on your needs
    const billTo = (quote.billTo as any) || {}
    const shipTo = (quote.shipTo as any) || {}
    const customerId = quote.customerIdAcu || quote.customerId || null

    return {
      "UsrCCSubTotal": { "value": quote.subTotal || 0 },
      "UsrCCRequestedTransferDate": { "value": quote.expirationDate ? new Date(quote.expirationDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0] },
      "Status": { "value": quote.status || "Draft" },
      "ShipVia": { "value": quote.shipVia || "CCWOLWDA" },
      "ShipToContactOverride": { "value": true },
      "ShipToContact": {
        "Phone1": { "value": shipTo.phone || "" },
        "Email": { "value": shipTo.email || "" },
        "BusinessName": { "value": shipTo.company || "" },
        "Attention": { "value": shipTo.contact || "" }
      },
      "ShipToAddressOverride": { "value": true },
      "ShipToAddress": {
        "RevisionID": { "value": "1" },
        "Validated": { "value": true },
        "IsValidated": { "value": true },
        "State": { "value": shipTo.state || "CA" },
        "PostalCode": { "value": this.formatPostalCode(shipTo.zipCode || "90210") },
        "Country": { "value": shipTo.country || "US" },
        "City": { "value": shipTo.city || "Los Angeles" },
        "AddressLine2": { "value": "" },
        "AddressLine1": { "value": shipTo.street || "123 Main Street" }
      },
      "OrderType": { "value": quote.orderType || "QT" },
      "OrderTotal": { "value": quote.amount || 0 },
      "OrderNbr": { "value": quote.number || "" },
      "ExternalRef": { "value": quote.externalRef || `CRM-${quote.number}` },
      "Description": { "value": quote.description || "" },
      "CustomerID": { "value": customerId },
      "BillToContactOverride": { "value": true },
      "BillToContact": {
        "Phone1": { "value": billTo.phone || "" },
        "Email": { "value": billTo.email || "" },
        "BusinessName": { "value": billTo.company || "" },
        "Attention": { "value": billTo.contact || "" }
      },
      "BillToAddressOverride": { "value": true },
      "BillToAddress": {
        "RevisionID": { "value": "1" },
        "Validated": { "value": true },
        "IsValidated": { "value": true },
        "State": { "value": billTo.state || "CA" },
        "PostalCode": { "value": this.formatPostalCode(billTo.zipCode || "90210") },
        "Country": { "value": billTo.country || "US" },
        "City": { "value": billTo.city || "Los Angeles" },
        "AddressLine2": { "value": "" },
        "AddressLine1": { "value": billTo.street || "123 Main Street" }
      },
      "Date": { "value": new Date().toISOString().split('T')[0] }
    }
  }

  private formatPostalCode(zipCode: string): string {
    const cleaned = zipCode.replace(/\D/g, '')
    if (cleaned.length >= 5) {
      return cleaned.substring(0, 5)
    }
    return cleaned.padEnd(5, '0')
  }

  private removeFromQueue(queueId: string): void {
    this.queue = this.queue.filter(q => q.id !== queueId)
  }

  getQueueStatus() {
    return {
      totalItems: this.queue.length,
      pending: this.queue.filter(q => q.status === 'PENDING').length,
      processing: this.queue.filter(q => q.status === 'PROCESSING').length,
      retry: this.queue.filter(q => q.status === 'RETRY').length,
      failed: this.queue.filter(q => q.status === 'FAILED').length,
      success: this.queue.filter(q => q.status === 'SUCCESS').length,
      isProcessing: this.isProcessing
    }
  }

  async cleanup(): Promise<void> {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
      this.processingInterval = null
    }
    this.queue = []
    console.log('[SYNC_QUEUE] Queue cleaned up')
  }
}

export const quoteSyncQueue = new QuoteSyncQueue()
