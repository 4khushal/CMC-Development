import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function GET(req: NextRequest) {
  try {
    logger.info('🔍 Debugging Acumatica authentication...')
    
    const baseUrl = process.env.ACUMATICA_BASE_URL
    const username = process.env.ACUMATICA_USERNAME
    const password = process.env.ACUMATICA_PASSWORD
    const clientId = process.env.ACUMATICA_CLIENT_ID
    const clientSecret = process.env.ACUMATICA_CLIENT_SECRET
    const scope = process.env.ACUMATICA_SCOPE
    
    logger.info('Environment variables:', {
      baseUrl,
      username,
      password: password ? '***' + password.slice(-4) : 'undefined',
      clientId,
      clientSecret: clientSecret ? '***' + clientSecret.slice(-4) : 'undefined',
      scope
    })
    
    const authUrl = `${baseUrl}/identity/connect/token`
    const body = new URLSearchParams({
      grant_type: 'password',
      username: username || '',
      password: password || '',
      client_id: clientId || '',
      client_secret: clientSecret || '',
      scope: scope || 'api'
    })
    
    logger.info('Auth request details:', {
      url: authUrl,
      body: body.toString()
    })
    
    const response = await fetch(authUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString()
    })
    
    const responseText = await response.text()
    logger.info('Auth response:', {
      status: response.status,
      statusText: response.statusText,
      body: responseText
    })
    
    return NextResponse.json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      response: responseText,
      environment: {
        baseUrl,
        username,
        password: password ? '***' + password.slice(-4) : 'undefined',
        clientId,
        clientSecret: clientSecret ? '***' + clientSecret.slice(-4) : 'undefined',
        scope
      }
    })
    
  } catch (error) {
    logger.error('Auth debug failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
