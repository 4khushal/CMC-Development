import { NextRequest, NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    logger.info('Testing Acumatica connection...')
    
    // Test authentication
    const token = await (acumaticaClient as any).getAuthToken()
    
    if (!token) {
      return NextResponse.json({ 
        success: false, 
        error: 'Failed to get authentication token' 
      }, { status: 500 })
    }

    logger.info('Acumatica authentication successful')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Acumatica connection successful',
      token: token.substring(0, 20) + '...' // Only show first 20 chars for security
    })
    
  } catch (error) {
    logger.error('Acumatica connection test failed', { 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
    
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}



