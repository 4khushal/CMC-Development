import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/jobs/sync-status-poller - Poll Acumatica for status updates
export async function POST(req: NextRequest) {
  try {
    // This endpoint should be called by Vercel Cron or similar
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    logger.info('Starting sync status poller job')

    // Get pending quotes
    const pendingQuotes = await prisma.quote.findMany({
      where: {
        syncStatus: 'PENDING',
        acumaticaQuoteId: { not: null }
      },
      include: {
        opportunity: {
          include: { account: true }
        }
      }
    })

    // Get pending orders
    const pendingOrders = await prisma.order.findMany({
      where: {
        syncStatus: 'PENDING',
        acumaticaSalesOrderId: { not: null }
      },
      include: {
        account: true
      }
    })

    let quotesUpdated = 0
    let ordersUpdated = 0

    // Check quote statuses
    for (const quote of pendingQuotes) {
      try {
        if (!quote.acumaticaQuoteId) continue

        const statusResult = await acumaticaClient.getQuoteStatus(quote.acumaticaQuoteId)
        
        if (statusResult.status === 'ERROR') {
          await prisma.quote.update({
            where: { id: quote.id },
            data: {
              syncStatus: 'ERROR',
              lastSyncError: statusResult.error || 'Status check failed'
            }
          })
          quotesUpdated++
        } else if (statusResult.status === 'SUCCESS') {
          await prisma.quote.update({
            where: { id: quote.id },
            data: {
              syncStatus: 'SUCCESS',
              lastSyncError: null
            }
          })
          quotesUpdated++
        }
      } catch (error) {
        logger.error({
          stage: 'SYNC_STATUS_POLLER',
          userFriendly: 'Failed to check quote status',
          raw: error instanceof Error ? error.message : 'Unknown error',
          relatedType: 'QUOTE',
          relatedId: quote.id,
          retryable: true
        })
      }
    }

    // Check order statuses
    for (const order of pendingOrders) {
      try {
        if (!order.acumaticaSalesOrderId) continue

        const statusResult = await acumaticaClient.getOrderStatus(order.acumaticaSalesOrderId)
        
        if (statusResult.status === 'ERROR') {
          await prisma.order.update({
            where: { id: order.id },
            data: {
              syncStatus: 'ERROR',
              lastSyncError: statusResult.error || 'Status check failed'
            }
          })
          ordersUpdated++
        } else if (statusResult.status === 'SUCCESS') {
          await prisma.order.update({
            where: { id: order.id },
            data: {
              syncStatus: 'SUCCESS',
              lastSyncError: null
            }
          })
          ordersUpdated++
        }
      } catch (error) {
        logger.error({
          stage: 'SYNC_STATUS_POLLER',
          userFriendly: 'Failed to check order status',
          raw: error instanceof Error ? error.message : 'Unknown error',
          relatedType: 'ORDER',
          relatedId: order.id,
          retryable: true
        })
      }
    }

    logger.info('Sync status poller job completed', {
      quotesChecked: pendingQuotes.length,
      quotesUpdated,
      ordersChecked: pendingOrders.length,
      ordersUpdated
    })

    return Response.json({
      success: true,
      quotesChecked: pendingQuotes.length,
      quotesUpdated,
      ordersChecked: pendingOrders.length,
      ordersUpdated
    })
  } catch (error) {
    logger.error({
      stage: 'SYNC_STATUS_POLLER',
      userFriendly: 'Sync status poller job failed',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: true
    })

    return Response.json({ error: 'Job failed' }, { status: 500 })
  }
}









