import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// GET /api/accounts/[id] - Get account by ID
export const GET = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const account = await prisma.account.findUnique({
      where: { id: params.id },
      include: {
        contacts: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        opportunities: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        _count: {
          select: {
            contacts: true,
            opportunities: true,
            orders: true
          }
        }
      }
    })

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, account.primaryBrand)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    logger.info('Account fetched successfully', { accountId: params.id })

    return NextResponse.json({ account })
  } catch (error) {
    return handleApiError(error, 'GET_ACCOUNT')
  }
})