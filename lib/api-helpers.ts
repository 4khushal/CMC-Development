import { NextRequest, NextResponse } from 'next/server'
import { getUserFromRequest, getUserProfile } from './auth'
import { UserProfile, canRead, canWrite, canDelete, canSync, canManageOrders, canViewErrors, getAccessibleBrands } from './rbac'
import { Brand } from '@prisma/client'
import { logger } from './logger'

export interface AuthenticatedRequest extends NextRequest {
  user: UserProfile
}

export async function withAuth(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    try {
      const user = await getUserFromRequest(req)
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }

      const profile = await getUserProfile(user.id)
      if (!profile) {
        return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
      }

      const authenticatedReq = req as AuthenticatedRequest
      authenticatedReq.user = profile

      return handler(authenticatedReq)
    } catch (error) {
      logger.error({
        stage: 'auth',
        userFriendly: 'Authentication failed',
        raw: error instanceof Error ? error.message : 'Unknown error'
      })
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
  }
}

export function withRBAC(
  permission: 'read' | 'write' | 'delete' | 'sync' | 'manageOrders' | 'viewErrors',
  brand?: Brand
) {
  return (handler: (req: AuthenticatedRequest) => Promise<NextResponse>) => {
    return withAuth(async (req: AuthenticatedRequest) => {
      const { user } = req

      let hasPermission = false
      switch (permission) {
        case 'read':
          hasPermission = brand ? canRead(user, brand) : true
          break
        case 'write':
          hasPermission = brand ? canWrite(user, brand) : true
          break
        case 'delete':
          hasPermission = brand ? canDelete(user, brand) : true
          break
        case 'sync':
          hasPermission = canSync(user)
          break
        case 'manageOrders':
          hasPermission = canManageOrders(user)
          break
        case 'viewErrors':
          hasPermission = canViewErrors(user)
          break
      }

      if (!hasPermission) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

      return handler(req)
    })
  }
}

export function withBrandFilter(user: UserProfile) {
  const accessibleBrands = getAccessibleBrands(user)
  return {
    brand: {
      in: accessibleBrands
    }
  }
}

export function handleApiError(error: any, context: string) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error'
  
  logger.error({
    stage: context,
    userFriendly: 'API request failed',
    raw: errorMessage,
    retryable: false
  })

  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
}

export function validateBrandAccess(user: UserProfile, brand: Brand): boolean {
  return getAccessibleBrands(user).includes(brand)
}









