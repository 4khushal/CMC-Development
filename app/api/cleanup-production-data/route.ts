import { NextRequest, NextResponse } from 'next/server'
import { logger } from '@/lib/logger'

export async function POST(req: NextRequest) {
  try {
    logger.info('🚨 PRODUCTION CLEANUP REQUIRED - Manual action needed')
    
    // List of test data created in production that needs manual cleanup
    const productionTestData = {
      quotes: [
        'QT1138616',
        'QT1043194', 
        'QT1043193',
        'QTEXACT',
        'QTMATCH',
        'QTCOMMIT',
        'QTPERSIST',
        'QTDEBUG',
        'QTSANDBOX',
        'QTTEST001'
      ],
      customers: [
        '1138616' // API Test Customer Final
      ]
    }
    
    logger.error('🚨 CRITICAL: Test data was created in PRODUCTION and needs manual cleanup', {
      productionTestData,
      message: 'Please manually delete these items from production Acumatica UI'
    })
    
    return NextResponse.json({ 
      success: false, 
      message: '🚨 PRODUCTION CLEANUP REQUIRED',
      productionTestData,
      instructions: {
        quotes: 'Go to Sales Orders in production and delete these quote numbers',
        customers: 'Go to Customers in production and delete this customer ID',
        productionUrl: 'https://carlsbadmfg.acumatica.com',
        sandboxUrl: 'https://carlsbadmfg-sandbox.acumatica.com'
      }
    })
  } catch (error) {
    logger.error('Production cleanup check failed', { error: error instanceof Error ? error.message : 'Unknown error' })
    return NextResponse.json({ 
      success: false, 
      message: 'Production cleanup check failed',
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
