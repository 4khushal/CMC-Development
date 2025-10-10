import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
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

// POST /api/leads/[id]/convert - Convert lead to account, contact, and opportunity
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
    const { data: lead, error: leadError } = await supabase
      .from('Lead')
      .select('*')
      .eq('id', leadId)
      .single()

    if (leadError || !lead) {
      console.error('Error fetching lead:', leadError)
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
      type: body.accountType || 'CUSTOMER',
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
      employeeCount: body.employeeCount || null,
      description: body.description || `Converted from lead: ${lead.firstName} ${lead.lastName}`,
      taxZone: 'AVALARA',
      taxRegistrationId: null,
      primaryBrand: body.primaryBrand || lead.brand || null,
      customerId: customerId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create contact data
    const contactData = {
      id: contactId,
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      jobTitle: lead.jobTitle || 'Contact',
      accountId: accountId,
      isPrimary: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create opportunity data
    const opportunityData = {
      id: opportunityId,
      name: body.opportunityName || `Opportunity for ${lead.firstName} ${lead.lastName}`,
      stage: body.opportunityStage || 'PROSPECTING',
      amount: body.opportunityAmount || 0,
      closeDate: body.opportunityCloseDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      probability: body.opportunityProbability || 10,
      description: body.opportunityDescription || `Opportunity created from lead conversion`,
      accountId: accountId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Create account in Supabase
    const { data: account, error: accountError } = await supabase
      .from('Account')
      .insert([accountData])
      .select()
      .single()

    if (accountError) {
      console.error('Error creating account:', accountError)
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
    }

    // Create contact in Supabase
    const { data: contact, error: contactError } = await supabase
      .from('Contact')
      .insert([contactData])
      .select()
      .single()

    if (contactError) {
      console.error('Error creating contact:', contactError)
      // Rollback account creation
      await supabase.from('Account').delete().eq('id', accountId)
      return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 })
    }

    // Create opportunity in Supabase
    const { data: opportunity, error: opportunityError } = await supabase
      .from('Opportunity')
      .insert([opportunityData])
      .select()
      .single()

    if (opportunityError) {
      console.error('Error creating opportunity:', opportunityError)
      // Rollback account and contact creation
      await supabase.from('Account').delete().eq('id', accountId)
      await supabase.from('Contact').delete().eq('id', contactId)
      return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 })
    }

    // Sync account to Acumatica
    let acumaticaResult = null
    let acumaticaError = null

    try {
      console.log('Syncing account to Acumatica...', { accountId: account.id, customerId: account.customerId })

      acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(account)

      if (acumaticaResult && acumaticaResult.customerId) {
        console.log('Customer created successfully in Acumatica:', acumaticaResult.customerId)

        // Update account with Acumatica details
        const { error: updateError } = await supabase
          .from('Account')
          .update({
            acumaticaId: acumaticaResult.acumaticaId,
            customerId: acumaticaResult.customerId, // Update with Acumatica Customer ID
            acumaticaStatus: 'SYNCED',
            acumaticaSyncAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .eq('id', account.id)

        if (updateError) {
          console.error('Error updating account with Acumatica details:', updateError)
        }
      } else {
        throw new Error('Failed to create customer in Acumatica - no CustomerID returned')
      }

    } catch (acumaticaErr) {
      console.error('Error creating customer in Acumatica:', acumaticaErr)
      acumaticaError = acumaticaErr instanceof Error ? acumaticaErr.message : 'Unknown Acumatica error'

      // Update account with error status
      await supabase
        .from('Account')
        .update({
          acumaticaStatus: 'ERROR',
          acumaticaSyncError: acumaticaError,
          updatedAt: new Date().toISOString()
        })
        .eq('id', account.id)
    }

    // Update lead with conversion details (use existing status instead of CONVERTED)
    const { error: leadUpdateError } = await supabase
      .from('Lead')
      .update({
        status: 'QUALIFIED', // Use existing status instead of CONVERTED
        convertedAt: new Date().toISOString(),
        convertedToAccountId: accountId,
        convertedToContactId: contactId,
        convertedToOpportunityId: opportunityId,
        updatedAt: new Date().toISOString()
      })
      .eq('id', leadId)

    if (leadUpdateError) {
      console.error('Error updating lead:', leadUpdateError)
      // Don't fail the conversion for this error
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Lead converted successfully',
        data: {
        account: {
          id: account.id,
          name: account.name,
          customerId: account.customerId,
          acumaticaStatus: acumaticaResult ? 'SYNCED' : 'ERROR'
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
        },
        acumatica: {
          success: acumaticaResult && acumaticaResult.customerId,
          error: acumaticaError,
          customerId: acumaticaResult?.customerId || account.customerId,
          acumaticaId: acumaticaResult?.acumaticaId
        }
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