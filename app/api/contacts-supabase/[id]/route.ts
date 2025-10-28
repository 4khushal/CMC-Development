import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { logger } from '@/lib/logger'

// GET /api/contacts-supabase/[id] - Get contact by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contactId = params.id

    logger.info({
      stage: 'CONTACT_FETCH',
      userFriendly: 'Fetching contact from Supabase',
      raw: `Contact ID: ${contactId}`,
      payload: { contactId }
    })

    const { data: contact, error } = await supabase
      .from('Contact')
      .select(`
        *,
        Account:accountId (
          id,
          name,
          type
        )
      `)
      .eq('id', contactId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
      }
      
      logger.error({
        stage: 'CONTACT_FETCH',
        userFriendly: 'Failed to fetch contact from Supabase',
        raw: error.message,
        payload: { contactId, error }
      })
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    logger.info({
      stage: 'CONTACT_FETCH',
      userFriendly: 'Contact fetched successfully from Supabase',
      raw: `Contact ID: ${contact.id}`,
      payload: { contactId: contact.id, name: `${contact.firstName} ${contact.lastName}` }
    })

    return NextResponse.json({ contact })
  } catch (error) {
    logger.error({
      stage: 'CONTACT_FETCH',
      userFriendly: 'Failed to fetch contact',
      raw: error instanceof Error ? error.message : 'Unknown error',
      payload: { error }
    })
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT /api/contacts-supabase/[id] - Update contact
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contactId = params.id
    const body = await req.json()

    logger.info({
      stage: 'CONTACT_UPDATE',
      userFriendly: 'Updating contact in Supabase',
      raw: `Contact ID: ${contactId}`,
      payload: { contactId, updates: body }
    })

    // Prepare update data
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    }

    // Remove fields that shouldn't be updated
    delete updateData.id
    delete updateData.createdAt

    const { data: contact, error } = await supabase
      .from('Contact')
      .update(updateData)
      .eq('id', contactId)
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
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
      }
      
      logger.error({
        stage: 'CONTACT_UPDATE',
        userFriendly: 'Failed to update contact in Supabase',
        raw: error.message,
        payload: { contactId, updateData, error }
      })
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    logger.info({
      stage: 'CONTACT_UPDATE',
      userFriendly: 'Contact updated successfully in Supabase',
      raw: `Contact ID: ${contact.id}`,
      payload: { contactId: contact.id, name: `${contact.firstName} ${contact.lastName}` }
    })

    return NextResponse.json({
      contact,
      message: 'Contact updated successfully'
    })
  } catch (error) {
    logger.error({
      stage: 'CONTACT_UPDATE',
      userFriendly: 'Failed to update contact',
      raw: error instanceof Error ? error.message : 'Unknown error',
      payload: { error }
    })
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// DELETE /api/contacts-supabase/[id] - Delete contact
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const contactId = params.id

    logger.info({
      stage: 'CONTACT_DELETE',
      userFriendly: 'Deleting contact from Supabase',
      raw: `Contact ID: ${contactId}`,
      payload: { contactId }
    })

    const { error } = await supabase
      .from('Contact')
      .delete()
      .eq('id', contactId)

    if (error) {
      logger.error({
        stage: 'CONTACT_DELETE',
        userFriendly: 'Failed to delete contact from Supabase',
        raw: error.message,
        payload: { contactId, error }
      })
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    logger.info({
      stage: 'CONTACT_DELETE',
      userFriendly: 'Contact deleted successfully from Supabase',
      raw: `Contact ID: ${contactId}`,
      payload: { contactId }
    })

    return NextResponse.json({
      message: 'Contact deleted successfully'
    })
  } catch (error) {
    logger.error({
      stage: 'CONTACT_DELETE',
      userFriendly: 'Failed to delete contact',
      raw: error instanceof Error ? error.message : 'Unknown error',
      payload: { error }
    })
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
