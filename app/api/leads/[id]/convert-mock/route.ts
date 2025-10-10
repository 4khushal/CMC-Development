import { NextRequest } from 'next/server'
import { withAuth, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { ConvertLeadSchema } from '@/lib/validation'
import { logger } from '@/lib/logger'

// Mock lead conversion endpoint that works without database
export const POST = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const body = await req.json()
    const convertData = ConvertLeadSchema.parse(body)

    // Mock lead data
    const mockLead = {
      id: params.id,
      firstName: 'John',
      lastName: 'Doe',
      company: 'ABC Corp',
      email: 'john@abc.com',
      brand: 'APU',
    }

    // Validate brand access
    if (!validateBrandAccess(req.user, mockLead.brand as any)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Mock conversion result
    const mockResult = {
      account: {
        id: `acc_${Date.now()}`,
        name: convertData.accountName,
        type: convertData.accountType,
        website: convertData.accountWebsite,
        primaryBrand: convertData.opportunityPrimaryBrand,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      contact: {
        id: `cont_${Date.now()}`,
        firstName: convertData.contactFirstName,
        lastName: convertData.contactLastName,
        email: convertData.contactEmail,
        phone: convertData.contactPhone,
        title: convertData.contactTitle,
        contactRole: convertData.contactRole,
        brandPreference: convertData.brandPreference,
        marketingOptIn: convertData.marketingOptIn,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      opportunity: {
        id: `opp_${Date.now()}`,
        stage: 'PROSPECTING',
        useCase: convertData.opportunityUseCase,
        estimatedInstallDate: convertData.opportunityEstimatedInstallDate,
        budget: convertData.opportunityBudget,
        primaryBrand: convertData.opportunityPrimaryBrand,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      updatedLead: {
        ...mockLead,
        status: 'CONVERTED',
        convertedAccountId: `acc_${Date.now()}`,
        convertedContactId: `cont_${Date.now()}`,
        convertedOpportunityId: `opp_${Date.now()}`,
        updatedAt: new Date().toISOString(),
      }
    }

    logger.info('Lead converted (mock)', { 
      leadId: params.id, 
      accountId: mockResult.account.id,
      contactId: mockResult.contact.id,
      opportunityId: mockResult.opportunity.id
    })

    return Response.json({
      success: true,
      message: 'Lead converted successfully!',
      ...mockResult
    })
  } catch (error) {
    return handleApiError(error, 'CONVERT_LEAD_MOCK')
  }
})









