import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

// GET /api/opportunities-supabase/[id] - Get opportunity by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id
    console.log('🔍 [DEBUG] Fetching opportunity with ID:', opportunityId)
    
    // Find opportunity in persistent mock store
    const opportunity = persistentMockStore.opportunities.getById(opportunityId)
    
    if (!opportunity) {
      console.log('❌ [DEBUG] Opportunity not found:', opportunityId)
      return NextResponse.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      )
    }
    
    console.log('✅ [DEBUG] Opportunity found:', opportunity.name)
    
    return NextResponse.json({
      opportunity
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      }
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error fetching opportunity:', error)
    return NextResponse.json(
      { error: 'Failed to fetch opportunity' },
      { status: 500 }
    )
  }
}

// PUT /api/opportunities-supabase/[id] - Update opportunity
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id
    const body = await req.json()
    
    console.log('🔄 [DEBUG] Updating opportunity:', opportunityId, body)
    
    // Find opportunity in persistent mock store
    const opportunity = persistentMockStore.opportunities.getById(opportunityId)
    
    if (!opportunity) {
      console.log('❌ [DEBUG] Opportunity not found for update:', opportunityId)
      return NextResponse.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      )
    }
    
    // Update opportunity
    const updatedOpportunity = persistentMockStore.opportunities.update(opportunityId, {
      ...body,
      updatedAt: new Date().toISOString()
    })
    
    console.log('✅ [DEBUG] Opportunity updated:', updatedOpportunity.name)
    
    return NextResponse.json({
      opportunity: updatedOpportunity
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error updating opportunity:', error)
    return NextResponse.json(
      { error: 'Failed to update opportunity' },
      { status: 500 }
    )
  }
}

// DELETE /api/opportunities-supabase/[id] - Delete opportunity
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const opportunityId = params.id
    
    console.log('🗑️ [DEBUG] Deleting opportunity:', opportunityId)
    
    // Find opportunity in persistent mock store
    const opportunity = persistentMockStore.opportunities.getById(opportunityId)
    
    if (!opportunity) {
      console.log('❌ [DEBUG] Opportunity not found for deletion:', opportunityId)
      return NextResponse.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      )
    }
    
    const deletedOpportunity = persistentMockStore.opportunities.delete(opportunityId)
    
    console.log('✅ [DEBUG] Opportunity deleted:', deletedOpportunity.name)
    
    return NextResponse.json({
      message: 'Opportunity deleted successfully',
      opportunity: deletedOpportunity
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error deleting opportunity:', error)
    return NextResponse.json(
      { error: 'Failed to delete opportunity' },
      { status: 500 }
    )
  }
}