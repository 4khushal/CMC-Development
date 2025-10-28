import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { supabaseAdmin } from '@/lib/supabase'
import { logger } from '@/lib/logger'
import { env } from '@/lib/env'

const JWT_SECRET = env.JWT_SECRET

export interface AuthenticatedUser {
  id: string
  email: string
  role: string
  brandScope: string[]
}

export interface AuthenticatedRequest extends NextRequest {
  user: AuthenticatedUser
}

export async function withAuth(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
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
        
        // Get user from database to ensure they're still active
        const { data: user, error: userError } = await supabaseAdmin
          .from('User')
          .select('id, email, role, brandScope, isActive')
          .eq('id', decoded.userId)
          .eq('isActive', true)
          .single()

        if (userError || !user) {
          logger.error({
            stage: 'auth',
            userFriendly: 'User not found or inactive',
            raw: `User not found for ID: ${decoded.userId}`
          })
          return NextResponse.json(
            { error: 'User not found or inactive' },
            { status: 401 }
          )
        }

        const authenticatedReq = req as AuthenticatedRequest
        authenticatedReq.user = {
          id: user.id,
          email: user.email,
          role: user.role,
          brandScope: user.brandScope
        }

        return handler(authenticatedReq)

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
        userFriendly: 'Authentication failed',
        raw: error instanceof Error ? error.message : 'Unknown error'
      })
      
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

export function withRBAC(
  permission: 'read' | 'write' | 'delete' | 'sync' | 'manageOrders' | 'viewErrors',
  brand?: string
) {
  return (handler: (req: AuthenticatedRequest) => Promise<NextResponse>) => {
    return withAuth(async (req: AuthenticatedRequest) => {
      const { user } = req

      // Check role-based permissions
      const hasPermission = checkPermission(user.role, permission)
      if (!hasPermission) {
        logger.warn({
          stage: 'auth',
          userFriendly: 'Insufficient permissions',
          raw: `User ${user.email} attempted to access ${permission} without permission`
        })
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }

      // Check brand scope if specified
      if (brand && !user.brandScope.includes(brand)) {
        logger.warn({
          stage: 'auth',
          userFriendly: 'Brand access denied',
          raw: `User ${user.email} attempted to access brand ${brand} without scope`
        })
        return NextResponse.json(
          { error: 'Access denied for this brand' },
          { status: 403 }
        )
      }

      return handler(req)
    })
  }
}

function checkPermission(role: string, permission: string): boolean {
  const permissions: Record<string, string[]> = {
    ADMIN: ['read', 'write', 'delete', 'sync', 'manageOrders', 'viewErrors'],
    SALES: ['read', 'write', 'sync'],
    OPS: ['read', 'write', 'sync', 'manageOrders'],
    VIEWER: ['read']
  }

  return permissions[role]?.includes(permission) || false
}

export async function getUserFromRequest(request: NextRequest): Promise<AuthenticatedUser | null> {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader?.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as any

    const { data: user, error } = await supabaseAdmin
      .from('User')
      .select('id, email, role, brandScope, isActive')
      .eq('id', decoded.userId)
      .eq('isActive', true)
      .single()

    if (error || !user) {
      return null
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      brandScope: user.brandScope
    }
  } catch (error) {
    return null
  }
}
