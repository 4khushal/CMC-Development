import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    console.log('Test lead creation with body:', body)
    
    // Minimal lead data
    const leadPayload = {
      id: `test-lead-${Date.now()}`,
      firstName: body.firstName || 'Test',
      lastName: body.lastName || 'User',
      email: body.email || 'test@example.com',
      phone: body.phone || null,
      company: body.company || null,
      source: 'WEBSITE',
      status: 'NEW',
      marketSegment: 'RESIDENTIAL',
      contactRole: 'HOMEOWNER',
      brand: 'APU',
      assignedTo: 'Default',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    console.log('Creating lead with payload:', leadPayload)
    
    const { data: lead, error } = await supabase
      .from('Lead')
      .insert([leadPayload])
      .select()
      .single()
    
    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ 
        error: `Database error: ${error.message}`,
        details: error
      }, { status: 500 })
    }
    
    console.log('Lead created successfully:', lead)
    
    return NextResponse.json({ 
      lead,
      message: 'Test lead created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Test lead creation error:', error)
    return NextResponse.json({ 
      error: 'Test lead creation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
