import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withBrandFilter, handleApiError } from '@/lib/api-helpers'
import { CreateLeadSchema, LeadFiltersSchema } from '@/lib/validation'
import { dedupeLead, updateLeadScore } from '@/lib/dedupe'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// GET /api/leads - List leads with filters
export const GET = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url)
    const filters = LeadFiltersSchema.parse({
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      brand: searchParams.get('brand') || undefined,
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      dataSource: searchParams.get('dataSource') || undefined,
      marketSegment: searchParams.get('marketSegment') || undefined,
      contactRole: searchParams.get('contactRole') || undefined,
    })

    const where: any = withBrandFilter(req.user)

    if (filters.brand) {
      where.brand = filters.brand
    }

    if (filters.status) {
      where.status = filters.status
    }

    if (filters.dataSource) {
      where.dataSource = filters.dataSource
    }

    if (filters.marketSegment) {
      where.marketSegment = filters.marketSegment
    }

    if (filters.contactRole) {
      where.contactRole = filters.contactRole
    }

    if (filters.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { company: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
        { productInterest: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        include: {
          convertedAccount: true,
          convertedContact: true,
          convertedOpportunity: true,
        },
      }),
      prisma.lead.count({ where }),
    ])

    return Response.json({
      leads,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
    })
  } catch (error) {
    return handleApiError(error, 'GET_LEADS')
  }
})

// POST /api/leads - Create new lead
export const POST = withAuth(async (req) => {
  try {
    const body = await req.json()
    const leadData = CreateLeadSchema.parse(body)

    // Check for duplicates
    const dedupeResult = await dedupeLead({
      email: leadData.email,
      phone: leadData.phone,
      company: leadData.company,
      firstName: leadData.firstName,
      lastName: leadData.lastName,
    })

    if (dedupeResult.isDuplicate && dedupeResult.existingLead) {
      // Update existing lead with new information
      const updatedLead = await prisma.lead.update({
        where: { id: dedupeResult.existingLead.id },
        data: {
          ...leadData,
          duplicateConfidence: dedupeResult.confidence,
          updatedAt: new Date(),
        },
        include: {
          convertedAccount: true,
          convertedContact: true,
          convertedOpportunity: true,
        },
      })

      // Update lead score
      await updateLeadScore(updatedLead.id)

      return Response.json({
        lead: updatedLead,
        isDuplicate: true,
        duplicateConfidence: dedupeResult.confidence,
        reason: dedupeResult.reason,
      })
    }

    // Create new lead
    const lead = await prisma.lead.create({
      data: leadData,
      include: {
        convertedAccount: true,
        convertedContact: true,
        convertedOpportunity: true,
      },
    })

    // Calculate initial lead score
    await updateLeadScore(lead.id)

    logger.info('Lead created', { leadId: lead.id, isDuplicate: false })

    return Response.json({ lead }, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'CREATE_LEAD')
  }
})









