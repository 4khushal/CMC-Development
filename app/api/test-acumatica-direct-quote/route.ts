import { NextRequest, NextResponse } from 'next/server'
import { AcumaticaClient } from '@/lib/acumatica'

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json()
    console.log('Testing direct Acumatica quote creation with payload:', JSON.stringify(payload, null, 2))
    
    const acumaticaClient = new AcumaticaClient()
    
    console.log('Sending quote to Acumatica...')
    const response = await acumaticaClient.createOrUpdateQuote(payload)
    
    console.log('Acumatica response:', response)
    
    return NextResponse.json({
      success: true,
      message: 'Quote sent to Acumatica successfully',
      acumaticaResponse: response,
      payload: payload
    }, { status: 200 })
    
  } catch (error) {
    console.error('Error testing Acumatica quote creation:', error)
    
    return NextResponse.json({
      success: false,
      message: 'Failed to create quote in Acumatica',
      error: error instanceof Error ? error.message : 'Unknown error',
      details: error
    }, { status: 500 })
  }
}
