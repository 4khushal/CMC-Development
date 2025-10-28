import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

// GET /api/leads-supabase/[id] - Get lead by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id
    console.log('🔍 [DEBUG] Fetching lead with ID:', leadId)
    
    // Find lead in mock data
    const lead = persistentMockStore.leads.getById(leadId)
    
    if (!lead) {
      console.log('❌ [DEBUG] Lead not found:', leadId)
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      )
    }
    
    console.log('✅ [DEBUG] Lead found:', `${lead.firstName} ${lead.lastName}`)
    
    return NextResponse.json({
      lead
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      }
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error fetching lead:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lead' },
      { status: 500 }
    )
  }
}

// PUT /api/leads-supabase/[id] - Update lead
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id
    const body = await req.json()
    
    console.log('🔄 [DEBUG] Updating lead:', leadId, body)
    
    // Find lead in mock data
    const lead = persistentMockStore.leads.getById(leadId)
    
    if (!lead) {
      console.log('❌ [DEBUG] Lead not found for update:', leadId)
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      )
    }
    
    // Update lead
    const updatedLead = persistentMockStore.leads.update(leadId, body)
    
    console.log('✅ [DEBUG] Lead updated:', `${updatedLead.firstName} ${updatedLead.lastName}`)
    
    return NextResponse.json({
      lead: updatedLead
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error updating lead:', error)
    return NextResponse.json(
      { error: 'Failed to update lead' },
      { status: 500 }
    )
  }
}

// DELETE /api/leads-supabase/[id] - Delete lead
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const leadId = params.id
    
    console.log('🗑️ [DEBUG] Deleting lead:', leadId)
    
    // Find lead in mock data
    const lead = persistentMockStore.leads.getById(leadId)
    
    if (!lead) {
      console.log('❌ [DEBUG] Lead not found for deletion:', leadId)
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      )
    }
    
    const deletedLead = persistentMockStore.leads.delete(leadId)
    
    console.log('✅ [DEBUG] Lead deleted:', `${deletedLead.firstName} ${deletedLead.lastName}`)
    
    return NextResponse.json({
      message: 'Lead deleted successfully',
      lead: deletedLead
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error deleting lead:', error)
    return NextResponse.json(
      { error: 'Failed to delete lead' },
      { status: 500 }
    )
  }
}