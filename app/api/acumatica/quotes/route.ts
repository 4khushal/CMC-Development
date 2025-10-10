import { NextResponse } from 'next/server'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    logger.info('Fetching quotes from Acumatica')
    const quotes = await acumaticaClient.getQuotes()
    return NextResponse.json({ success: true, quotes })
  } catch (error) {
    logger.error('Failed to fetch quotes from Acumatica', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}