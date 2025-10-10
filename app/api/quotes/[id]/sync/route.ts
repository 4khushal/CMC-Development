import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withRBAC, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { acumaticaClient, buildQuotePayload } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/quotes/[id]/sync - Sync quote to Acumatica
export const POST = withRBAC('sync')(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    // Get quote with all related data
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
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
      return Response.json({ error: 'Quote not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, quote.opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Validate prerequisites
    if (!quote.opportunity.account.customerIdAcu) {
      return Response.json({ 
        error: 'Account must be synced to Acumatica first. Customer ID is missing.' 
      }, { status: 400 })
    }

    if (quote.lines.length === 0) {
      return Response.json({ error: 'Quote must have at least one line item' }, { status: 400 })
    }

    // Check if all products have Acumatica item IDs
    const missingItemIds = quote.lines.filter(line => !line.product.itemIdAcu)
    if (missingItemIds.length > 0) {
      return Response.json({ 
        error: `Products missing Acumatica item IDs: ${missingItemIds.map(l => l.product.sku).join(', ')}` 
      }, { status: 400 })
    }

    // Update sync status to pending
    await prisma.quote.update({
      where: { id: params.id },
      data: { 
        syncStatus: 'PENDING',
        lastSyncError: null,
      },
    })

    // Build payload and sync to Acumatica
    const payload = buildQuotePayload(quote)
    const syncResult = await acumaticaClient.createOrUpdateQuote(payload)

    if (syncResult.success) {
      // Update quote with Acumatica data
      const updatedQuote = await prisma.quote.update({
        where: { id: params.id },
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

      logger.info('Quote synced to Acumatica', { 
        quoteId: quote.id, 
        acumaticaQuoteId: syncResult.id,
        lineCount: quote.lines.length 
      })

      return Response.json({ 
        success: true,
        acumaticaQuoteId: syncResult.id,
        quote: updatedQuote 
      })
    } else {
      // Update quote with error
      await prisma.quote.update({
        where: { id: params.id },
        data: {
          syncStatus: 'ERROR',
          lastSyncError: syncResult.error,
          payloadAcu: payload,
        },
      })

      logger.error({
        stage: 'ACUMATICA_SYNC',
        userFriendly: 'Failed to sync quote to Acumatica',
        raw: syncResult.error || 'Unknown error',
        relatedType: 'QUOTE',
        relatedId: quote.id,
        retryable: true,
        payload: { quoteNumber: quote.number, accountName: quote.opportunity.account.name },
      })

      return Response.json({ 
        success: false,
        error: syncResult.error 
      }, { status: 500 })
    }
  } catch (error) {
    // Update quote with error
    await prisma.quote.update({
      where: { id: params.id },
      data: {
        syncStatus: 'ERROR',
        lastSyncError: error instanceof Error ? error.message : 'Unknown error',
      },
    })

    return handleApiError(error, 'SYNC_QUOTE')
  }
})









