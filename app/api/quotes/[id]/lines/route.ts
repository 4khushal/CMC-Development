import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { CreateQuoteLineSchema, UpdateQuoteLineSchema } from '@/lib/validation'

const prisma = new PrismaClient()

// POST /api/quotes/[id]/lines - Add line to quote
export const POST = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const body = await req.json()
    const lineData = CreateQuoteLineSchema.parse(body)

    // Check if quote exists and user has access
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: {
        opportunity: true,
      },
    })

    if (!quote) {
      return Response.json({ error: 'Quote not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, quote.opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get product details
    const product = await prisma.product.findUnique({
      where: { id: lineData.productId },
    })

    if (!product) {
      return Response.json({ error: 'Product not found' }, { status: 404 })
    }

    // Calculate line total
    const discountAmount = lineData.unitPrice * lineData.quantity * (lineData.discountPct / 100)
    const lineTotal = (lineData.unitPrice * lineData.quantity) - discountAmount

    const quoteLine = await prisma.quoteLine.create({
      data: {
        ...lineData,
        quoteId: params.id,
        lineTotal,
      },
      include: {
        product: true,
      },
    })

    return Response.json({ quoteLine }, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'CREATE_QUOTE_LINE')
  }
})

// PATCH /api/quotes/[id]/lines/[lineId] - Update quote line
export const PATCH = withAuth(async (req: NextRequest, { params }: { params: { id: string; lineId: string } }) => {
  try {
    const body = await req.json()
    const updateData = UpdateQuoteLineSchema.parse(body)

    // Check if quote line exists and user has access
    const existingLine = await prisma.quoteLine.findUnique({
      where: { id: params.lineId },
      include: {
        quote: {
          include: {
            opportunity: true,
          },
        },
      },
    })

    if (!existingLine) {
      return Response.json({ error: 'Quote line not found' }, { status: 404 })
    }

    if (existingLine.quoteId !== params.id) {
      return Response.json({ error: 'Quote line does not belong to this quote' }, { status: 400 })
    }

    if (!validateBrandAccess(req.user, existingLine.quote.opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Calculate new line total if quantity or price changed
    let lineTotal = existingLine.lineTotal
    if (updateData.quantity !== undefined || updateData.unitPrice !== undefined) {
      const quantity = updateData.quantity ?? existingLine.quantity
      const unitPrice = updateData.unitPrice ?? existingLine.unitPrice
      const discountPct = updateData.discountPct ?? existingLine.discountPct
      
      const discountAmount = unitPrice * quantity * (discountPct / 100)
      lineTotal = (unitPrice * quantity) - discountAmount
    }

    const quoteLine = await prisma.quoteLine.update({
      where: { id: params.lineId },
      data: {
        ...updateData,
        lineTotal,
      },
      include: {
        product: true,
      },
    })

    return Response.json({ quoteLine })
  } catch (error) {
    return handleApiError(error, 'UPDATE_QUOTE_LINE')
  }
})

// DELETE /api/quotes/[id]/lines/[lineId] - Delete quote line
export const DELETE = withAuth(async (req: NextRequest, { params }: { params: { id: string; lineId: string } }) => {
  try {
    // Check if quote line exists and user has access
    const existingLine = await prisma.quoteLine.findUnique({
      where: { id: params.lineId },
      include: {
        quote: {
          include: {
            opportunity: true,
          },
        },
      },
    })

    if (!existingLine) {
      return Response.json({ error: 'Quote line not found' }, { status: 404 })
    }

    if (existingLine.quoteId !== params.id) {
      return Response.json({ error: 'Quote line does not belong to this quote' }, { status: 400 })
    }

    if (!validateBrandAccess(req.user, existingLine.quote.opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.quoteLine.delete({
      where: { id: params.lineId },
    })

    return Response.json({ success: true })
  } catch (error) {
    return handleApiError(error, 'DELETE_QUOTE_LINE')
  }
})









