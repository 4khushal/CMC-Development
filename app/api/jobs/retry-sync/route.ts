import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { acumaticaClient, buildQuotePayload, buildOrderPayload } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/jobs/retry-sync - Retry failed sync operations
export async function POST(req: NextRequest) {
  try {
    // This endpoint should be called by Vercel Cron or similar
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    logger.info('Starting retry sync job')

    // Get retryable errors from the last 24 hours
    const retryableErrors = await prisma.errorLog.findMany({
      where: {
        retryable: true,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      },
      orderBy: { createdAt: 'asc' },
      take: 10 // Limit to 10 retries per run
    })

    let retriesAttempted = 0
    let retriesSuccessful = 0

    for (const errorLog of retryableErrors) {
      try {
        if (errorLog.relatedType === 'QUOTE' && errorLog.relatedId) {
          await retryQuoteSync(errorLog.relatedId)
          retriesAttempted++
          retriesSuccessful++
        } else if (errorLog.relatedType === 'ORDER' && errorLog.relatedId) {
          await retryOrderSync(errorLog.relatedId)
          retriesAttempted++
          retriesSuccessful++
        }

        // Mark error as resolved
        await prisma.errorLog.update({
          where: { id: errorLog.id },
          data: { retryable: false }
        })
      } catch (error) {
        retriesAttempted++
        logger.error({
          stage: 'RETRY_SYNC',
          userFriendly: 'Retry failed',
          raw: error instanceof Error ? error.message : 'Unknown error',
          relatedType: errorLog.relatedType,
          relatedId: errorLog.relatedId,
          retryable: true
        })
      }
    }

    logger.info('Retry sync job completed', {
      retriesAttempted,
      retriesSuccessful,
      errorsProcessed: retryableErrors.length
    })

    return Response.json({
      success: true,
      retriesAttempted,
      retriesSuccessful,
      errorsProcessed: retryableErrors.length
    })
  } catch (error) {
    logger.error({
      stage: 'RETRY_SYNC',
      userFriendly: 'Retry sync job failed',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: true
    })

    return Response.json({ error: 'Job failed' }, { status: 500 })
  }
}

async function retryQuoteSync(quoteId: string) {
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    include: {
      opportunity: {
        include: {
          account: true,
          primaryContact: true,
        },
      },
      lines: {
        include: {
          product: true,
        },
      },
    },
  })

  if (!quote) {
    throw new Error('Quote not found')
  }

  if (!quote.opportunity.account.customerIdAcu) {
    throw new Error('Account not synced to Acumatica')
  }

  const payload = buildQuotePayload(quote)
  const syncResult = await acumaticaClient.createOrUpdateQuote(payload)

  if (syncResult.success) {
    await prisma.quote.update({
      where: { id: quoteId },
      data: {
        syncStatus: 'SUCCESS',
        acumaticaQuoteId: syncResult.id,
        lastSyncError: null,
        payloadAcu: payload,
      },
    })

    // Update line items with Acumatica GUIDs
    if (syncResult.lineGuids && syncResult.lineGuids.length > 0) {
      for (let i = 0; i < quote.lines.length && i < syncResult.lineGuids.length; i++) {
        await prisma.quoteLine.update({
          where: { id: quote.lines[i].id },
          data: { lineGuidAcu: syncResult.lineGuids[i] },
        })
      }
    }
  } else {
    throw new Error(syncResult.error || 'Sync failed')
  }
}

async function retryOrderSync(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      account: true,
      lines: {
        include: {
          product: true,
        },
      },
    },
  })

  if (!order) {
    throw new Error('Order not found')
  }

  if (!order.account.customerIdAcu) {
    throw new Error('Account not synced to Acumatica')
  }

  const payload = buildOrderPayload(order)
  const syncResult = await acumaticaClient.createSalesOrder(payload)

  if (syncResult.success) {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        syncStatus: 'SUCCESS',
        acumaticaSalesOrderId: syncResult.id,
        lastSyncError: null,
        payloadAcu: payload,
      },
    })

    // Update line items with Acumatica GUIDs
    if (syncResult.lineGuids && syncResult.lineGuids.length > 0) {
      for (let i = 0; i < order.lines.length && i < syncResult.lineGuids.length; i++) {
        await prisma.orderLine.update({
          where: { id: order.lines[i].id },
          data: { lineGuidAcu: syncResult.lineGuids[i] },
        })
      }
    }
  } else {
    throw new Error(syncResult.error || 'Sync failed')
  }
}









