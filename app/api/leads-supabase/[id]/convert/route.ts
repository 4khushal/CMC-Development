import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { CustomerSyncService } from '@/lib/customer-sync'

// Helper function to generate unique IDs
function generateAccountId(): string {
  return `acc-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

function generateContactId(): string {
  return `contact-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

function generateOpportunityId(): string {
  return `opp-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

function generateCustomerId(): string {
  return `C${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
}

// POST /api/leads-supabase/[id]/convert - Convert lead to account, contact, and opportunity
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id

    if (!leadId) {
      return NextResponse.json({ error: 'Lead ID is required' }, { status: 400 })
    }

    let body
    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    // Get the lead first
    const lead = persistentMockStore.leads.getById(leadId)

    if (!lead) {
      console.error('Lead not found:', leadId)
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    // Check if lead is already converted
    if (lead.convertedToAccountId) {
      return NextResponse.json({ 
        error: 'Lead already converted',
        message: 'This lead has already been converted to an account, contact, and opportunity.',
        convertedAccountId: lead.convertedToAccountId
      }, { status: 400 })
    }

    // Generate unique IDs
    const accountId = generateAccountId()
    const contactId = generateContactId()
    const opportunityId = generateOpportunityId()
    const customerId = generateCustomerId()

    console.log('Converting lead:', { leadId, accountId, contactId, opportunityId, customerId })

    // Create account data with unique name to avoid duplicates
    const baseAccountName = body.accountName || lead.company || `${lead.firstName} ${lead.lastName}`
    const uniqueAccountName = `${baseAccountName} (${Date.now()})`
    
    const accountData = {
      id: accountId,
      name: uniqueAccountName,
      website: body.accountWebsite || null,
      email: lead.email,
      phone: lead.phone,
      address: lead.address,
      city: lead.city,
      state: lead.state,
      zipCode: lead.zipCode,
      country: lead.country || 'US',
      industry: body.industry || null,
      annualRevenue: body.annualRevenue || null,
      employees: body.employeeCount || null,
      status: 'ACTIVE',
      owner: 'System',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create contact data with mapping from Lead to Contact
    const contactData = {
      id: contactId,
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      accountId: accountId,
      accountName: uniqueAccountName,
      jobTitle: lead.jobTitle || null,
      department: 'N/A',
      status: 'ACTIVE',
      owner: 'System',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create opportunity data
    const opportunityData = {
      id: opportunityId,
      name: body.opportunityName || `Opportunity for ${lead.firstName} ${lead.lastName}`,
      accountId: accountId,
      accountName: uniqueAccountName,
      stage: body.opportunityStage || 'PROSPECTING',
      amount: body.opportunityAmount || 0,
      probability: body.opportunityProbability || 10,
      closeDate: body.opportunityCloseDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      owner: 'System',
      description: body.opportunityDescription || `Opportunity created from lead conversion`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create account using mock store
    const account = persistentMockStore.accounts.add(accountData)
    if (!account) {
      console.error('Error creating account')
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
    }

    // Create contact using mock store
    const contact = persistentMockStore.contacts.add(contactData)
    if (!contact) {
      console.error('Error creating contact')
      // Rollback account creation
      persistentMockStore.accounts.delete(accountId)
      return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 })
    }

    // Create opportunity using mock store
    const opportunity = persistentMockStore.opportunities.add(opportunityData)
    if (!opportunity) {
      console.error('Error creating opportunity')
      // Rollback account and contact creation
      persistentMockStore.accounts.delete(accountId)
      persistentMockStore.contacts.delete(contactId)
      return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 })
    }

    // Sync account with Acumatica to get real customer ID
    let acumaticaResult = null
    let acumaticaError = null

    try {
      console.log('Syncing converted account to Acumatica...', { 
        accountId: account.id, 
        accountName: account.name 
      })

      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(account)

      if (acumaticaResult && acumaticaResult.success && acumaticaResult.customerId) {
        console.log('Account synced successfully to Acumatica:', { 
          accountId: account.id,
          customerId: acumaticaResult.customerId
        })

        // Update account with real Acumatica customer ID
        const updatedAccount = persistentMockStore.accounts.update(account.id, {
          acumaticaStatus: 'SYNCED',
          acumaticaSyncAt: new Date().toISOString(),
          acumaticaId: acumaticaResult.acumaticaId,
          customerId: acumaticaResult.customerId, // Real customer ID from Acumatica
          acumaticaSyncError: null,
          updatedAt: new Date().toISOString()
        })

        if (updatedAccount) {
          // Update the account object for response
          account.acumaticaStatus = 'SYNCED'
          account.acumaticaSyncAt = new Date().toISOString()
          account.acumaticaId = acumaticaResult.acumaticaId
          account.customerId = acumaticaResult.customerId
          account.acumaticaSyncError = null
        }
      } else {
        throw new Error('Acumatica sync failed - no customer ID returned')
      }

    } catch (syncError) {
      acumaticaError = syncError instanceof Error ? syncError.message : 'Unknown Acumatica error'
      console.error('Error syncing account to Acumatica:', syncError)

      // Update account with error status
      const updatedAccount = persistentMockStore.accounts.update(account.id, {
        acumaticaStatus: 'ERROR',
        acumaticaSyncError: acumaticaError,
        updatedAt: new Date().toISOString()
      })

      if (updatedAccount) {
        account.acumaticaStatus = 'ERROR'
        account.acumaticaSyncError = acumaticaError
      }
    }

    // Update lead with conversion details using mock store
    const updatedLead = persistentMockStore.leads.update(leadId, {
      status: 'QUALIFIED',
      convertedAt: new Date().toISOString(),
      convertedToAccountId: accountId,
      convertedToContactId: contactId,
      convertedToOpportunityId: opportunityId,
      updatedAt: new Date().toISOString()
    })

    if (!updatedLead) {
      console.error('Error updating lead:', leadId)
      // Don't fail the conversion for this error
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Lead converted successfully with Acumatica sync',
      data: {
        account: {
          id: account.id,
          name: account.name,
          status: account.status,
          customerId: account.customerId, // Real customer ID from Acumatica
          acumaticaStatus: account.acumaticaStatus,
          acumaticaId: account.acumaticaId,
          acumaticaSyncAt: account.acumaticaSyncAt,
          acumaticaSyncError: account.acumaticaSyncError
        },
        contact: {
          id: contact.id,
          name: `${contact.firstName} ${contact.lastName}`,
          email: contact.email
        },
        opportunity: {
          id: opportunity.id,
          name: opportunity.name,
          stage: opportunity.stage,
          amount: opportunity.amount
        }
      },
      acumatica: {
        success: acumaticaResult?.success || false,
        customerId: acumaticaResult?.customerId || null,
        acumaticaId: acumaticaResult?.acumaticaId || null,
        error: acumaticaError,
        message: acumaticaResult?.message || (acumaticaError ? 'Acumatica sync failed' : 'Acumatica sync completed')
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error converting lead:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
