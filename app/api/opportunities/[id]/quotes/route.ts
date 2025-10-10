import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { CreateQuoteSchema } from '@/lib/validation'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/opportunities/[id]/quotes - Create quote for opportunity
export const POST = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const body = await req.json()
    const quoteData = CreateQuoteSchema.parse(body)

    // Check if opportunity exists and user has access
    const opportunity = await prisma.opportunity.findUnique({
      where: { id: params.id },
      include: {
        account: true,
        primaryContact: true,
      },
    })

    if (!opportunity) {
      return Response.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Generate quote number if not provided
    const quoteNumber = quoteData.number || `Q-${Date.now()}`

    const quote = await prisma.quote.create({
      data: {
        ...quoteData,
        number: quoteNumber,
        opportunityId: params.id,
      },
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

    logger.info('Quote created', { 
      quoteId: quote.id, 
      opportunityId: params.id,
      quoteNumber: quote.number 
    })

    return Response.json({ quote }, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'CREATE_QUOTE')
  }
})









