import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withRBAC, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { UpdateLeadSchema } from '@/lib/validation'
import { updateLeadScore } from '@/lib/dedupe'
import { logger } from '@/lib/logger'
import { getLeadAssignment } from '@/lib/lead-assignment'

const prisma = new PrismaClient()

// GET /api/leads/[id] - Get single lead
export const GET = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: params.id },
      include: {
        convertedAccount: true,
        convertedContact: true,
        convertedOpportunity: true,
        emailMessages: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    })

    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, lead.brand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    return Response.json({ lead })
  } catch (error) {
    return handleApiError(error, 'GET_LEAD')
  }
})

// PATCH /api/leads/[id] - Update lead
export const PATCH = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const body = await req.json()
    const updateData = UpdateLeadSchema.parse(body)

    // Check if lead exists and user has access
    const existingLead = await prisma.lead.findUnique({
      where: { id: params.id },
    })

    if (!existingLead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, existingLead.brand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Determine automatic assignment if state is being updated
    let finalUpdateData = { ...updateData }
    if (updateData.state !== undefined) {
      const state = updateData.state?.trim() || null
      const assignment = getLeadAssignment(state)
      
      console.log('Lead assignment updated:', {
        leadId: params.id,
        state,
        assignedTo: assignment.assignedTo,
        reason: assignment.assignmentReason
      })

      // Add automatic assignment to update data
      finalUpdateData.assignedTo = assignment.assignedTo
    }

    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: finalUpdateData,
      include: {
        convertedAccount: true,
        convertedContact: true,
        convertedOpportunity: true,
      },
    })

    // Update lead score if relevant fields changed
    if (updateData.status || updateData.qualificationNotes || updateData.leadScore !== undefined) {
      await updateLeadScore(lead.id)
    }

    logger.info('Lead updated', { 
      leadId: lead.id,
      assignedTo: finalUpdateData.assignedTo || existingLead.assignedTo
    })

    return Response.json({ lead })
  } catch (error) {
    return handleApiError(error, 'UPDATE_LEAD')
  }
})

// DELETE /api/leads/[id] - Delete lead
export const DELETE = withRBAC('delete')(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: params.id },
    })

    if (!lead) {
      return Response.json({ error: 'Lead not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, lead.brand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.lead.delete({
      where: { id: params.id },
    })

    logger.info('Lead deleted', { leadId: params.id })

    return Response.json({ success: true })
  } catch (error) {
    return handleApiError(error, 'DELETE_LEAD')
  }
})









