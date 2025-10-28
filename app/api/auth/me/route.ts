import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { logger } from '@/lib/logger'
import { env } from '@/lib/env'
import jwt from 'jsonwebtoken'

const JWT_SECRET = env.JWT_SECRET

export async function GET(req: NextRequest) {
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

      // Get user from database
      const { data: user, error: userError } = await supabaseAdmin
        .from('User')
        .select('*')
        .eq('id', userId)
        .eq('isActive', true)
        .single()

      if (userError || !user) {
        logger.error({
          stage: 'auth',
          userFriendly: 'User not found',
          raw: `User not found for ID: ${userId}`
        })
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          brandScope: user.brandScope,
          lastLoginAt: user.lastLoginAt,
          createdAt: user.createdAt
        }
      })

    } catch (jwtError) {
      logger.error({
        stage: 'auth',
        userFriendly: 'Invalid token',
        raw: 'JWT token verification failed'
      })
      
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

  } catch (error) {
    logger.error({
      stage: 'auth',
      userFriendly: 'Failed to get user info',
      raw: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
