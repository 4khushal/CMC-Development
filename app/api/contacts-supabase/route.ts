import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// Function to generate a unique Contact ID
function generateContactId(): string {
  return `contact-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

// GET /api/contacts-supabase - Get all contacts
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const accountId = searchParams.get('accountId') || ''

    let query = supabase
      .from('Contact')
      .select(`
        *,
        Account:accountId (
          id,
          name,
          type
        )
      `)
      .order('createdAt', { ascending: false })

    // Apply filters
    if (search) {
      query = query.or(`firstName.ilike.%${search}%,lastName.ilike.%${search}%,email.ilike.%${search}%`)
    }
    if (accountId) {
      query = query.eq('accountId', accountId)
    }

    const { data: contacts, error } = await query

    if (error) {
      logger.error({
        stage: 'CONTACTS_FETCH',
        userFriendly: 'Failed to fetch contacts from Supabase',
        raw: error.message,
        payload: { error }
      })
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      contacts: contacts || [],
      total: contacts?.length || 0
    })
  } catch (error) {
    logger.error({
      stage: 'CONTACTS_FETCH',
      userFriendly: 'Failed to fetch contacts',
      raw: error instanceof Error ? error.message : 'Unknown error',
      payload: { error }
    })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/contacts-supabase - Create new contact
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    logger.info({
      stage: 'CONTACT_CREATION',
      userFriendly: 'Creating contact in Supabase',
      raw: `Contact: ${body.firstName} ${body.lastName}`,
      payload: { firstName: body.firstName, lastName: body.lastName, accountId: body.accountId }
    })

    // Validate required fields
    if (!body.firstName || !body.lastName) {
      return NextResponse.json(
        { error: 'First name and last name are required' },
        { status: 400 }
      )
    }

    // Generate unique ID
    const contactId = generateContactId()

    // Prepare contact data
    const contactData = {
      id: contactId,
      accountId: body.accountId || null,
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      title: body.title?.trim() || null,
      email: body.email?.trim() || null,
      phone: body.phone?.trim() || null,
      address: body.address?.trim() || null,
      brand: body.brand || null,
      dataSource: body.dataSource || 'WEBSITE',
      jobTitle: body.jobTitle?.trim() || null,
      role: body.role || 'HOMEOWNER',
      isPrimary: body.isPrimary || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    console.log('Creating contact with data:', contactData)

    const { data: contact, error } = await supabase
      .from('Contact')
      .insert([contactData])
      .select(`
        *,
        Account:accountId (
          id,
          name,
          type
        )
      `)
      .single()

    if (error) {
      logger.error({
        stage: 'CONTACT_CREATION',
        userFriendly: 'Failed to create contact in Supabase',
        raw: error.message,
        payload: { contactData, error }
      })
      return NextResponse.json(
        { error: 'Failed to create contact', details: error.message },
        { status: 500 }
      )
    }

    logger.info({
      stage: 'CONTACT_CREATION',
      userFriendly: 'Contact created successfully in Supabase',
      raw: `Contact ID: ${contact.id}`,
      payload: { contactId: contact.id, name: `${contact.firstName} ${contact.lastName}` }
    })

    return NextResponse.json({
      contact,
      message: 'Contact created successfully'
    }, { status: 201 })
  } catch (error) {
    logger.error({
      stage: 'CONTACT_CREATION',
      userFriendly: 'Failed to create contact',
      raw: error instanceof Error ? error.message : 'Unknown error',
      payload: { error }
    })
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
