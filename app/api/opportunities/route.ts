import { NextRequest, NextResponse } from 'next/server'

// GET /api/opportunities - List opportunities (redirects to Supabase API)
export async function GET(req: NextRequest) {
  try {
    // Redirect to Supabase API
    const { searchParams } = new URL(req.url)
    const accountId = searchParams.get('accountId')
    
    const supabaseUrl = new URL('/api/opportunities-supabase', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')
    if (accountId) {
      supabaseUrl.searchParams.set('accountId', accountId)
    }
    
    const response = await fetch(supabaseUrl.toString())
    const data = await response.json()
    
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch opportunities' },
      { status: 500 }
    )
  }
}

// POST /api/opportunities - Create opportunity (redirects to Supabase API)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Redirect to Supabase API
    const supabaseUrl = new URL('/api/opportunities-supabase', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')
    
    const response = await fetch(supabaseUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }
    
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create opportunity' },
      { status: 500 }
    )
  }
}
