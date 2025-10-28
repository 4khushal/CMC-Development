import { NextResponse } from 'next/server'
import { quoteSyncQueue } from '@/lib/quote-sync-queue'
import { connectionManager } from '@/lib/acumatica-connection-manager'

export async function GET() {
  try {
    const queueStatus = quoteSyncQueue.getQueueStatus()
    const connectionStatus = connectionManager.getPoolStatus()
    
    return NextResponse.json({
      success: true,
      queue: queueStatus,
      connections: connectionStatus,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('[QUEUE_STATUS] Error fetching queue status:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch queue status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
