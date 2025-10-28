import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { logger } from '@/lib/logger'
import { env } from '@/lib/env'
import jwt from 'jsonwebtoken'

const JWT_SECRET = env.JWT_SECRET

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'No authorization token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    
    try {
      // Verify and decode the JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as any
      const userId = decoded.userId

      // Update user's last logout time
      await supabaseAdmin
        .from('User')
        .update({ 
          lastLogoutAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
        .eq('id', userId)

      logger.info({
        stage: 'auth',
        userFriendly: 'User logged out successfully',
        raw: `User ${decoded.email} logged out successfully`
      })

      return NextResponse.json({
        success: true,
        message: 'Logged out successfully'
      })

    } catch (jwtError) {
      // Token is invalid or expired, but we still want to allow logout
      logger.warn({
        stage: 'auth',
        userFriendly: 'Invalid token during logout',
        raw: 'JWT token verification failed during logout'
      })

      return NextResponse.json({
        success: true,
        message: 'Logged out successfully'
      })
    }

  } catch (error) {
    logger.error({
      stage: 'auth',
      userFriendly: 'Logout failed',
      raw: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
