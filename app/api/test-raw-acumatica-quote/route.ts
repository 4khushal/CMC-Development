import { NextRequest, NextResponse } from 'next/server'
import { AcumaticaClient } from '@/lib/acumatica'

export async function POST(req: NextRequest) {
  try {
    const acumaticaPayload = await req.json()
    console.log('Testing raw Acumatica quote creation with payload:', JSON.stringify(acumaticaPayload, null, 2))
    
    const acumaticaClient = new AcumaticaClient()
    
    console.log('Sending raw payload to Acumatica...')
    const response = await acumaticaClient.createOrUpdateQuote(acumaticaPayload)
    
    console.log('Acumatica response:', response)
    
    return NextResponse.json({
      success: true,
      message: 'Raw quote payload sent to Acumatica successfully',
      acumaticaResponse: response,
      originalPayload: acumaticaPayload
    }, { status: 200 })
    
  } catch (error) {
    console.error('Error testing raw Acumatica quote creation:', error)
    
    return NextResponse.json({
      success: false,
      message: 'Failed to create quote in Acumatica with raw payload',
      error: error instanceof Error ? error.message : 'Unknown error',
      details: error
    }, { status: 500 })
  }
}
