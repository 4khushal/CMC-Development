import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withBrandFilter, handleApiError } from '@/lib/api-helpers'
import { CreateAccountSchema, AccountFiltersSchema } from '@/lib/validation'

const prisma = new PrismaClient()

// GET /api/accounts - List accounts with filters
export const GET = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url)
    const filters = AccountFiltersSchema.parse({
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      brand: searchParams.get('brand') || undefined,
      type: searchParams.get('type') || undefined,
      search: searchParams.get('search') || undefined,
    })

    const where: any = withBrandFilter(req.user)

    if (filters.brand) {
      where.primaryBrand = filters.brand
    }

    if (filters.type) {
      where.type = filters.type
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { website: { contains: filters.search, mode: 'insensitive' } },
        { customerIdAcu: { contains: filters.search, mode: 'insensitive' } },
      ]
    }

    const [accounts, total] = await Promise.all([
      prisma.account.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        include: {
          contacts: {
            take: 3,
            orderBy: { createdAt: 'desc' },
          },
          opportunities: {
            take: 3,
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: {
              contacts: true,
              opportunities: true,
              orders: true,
            },
          },
        },
      }),
      prisma.account.count({ where }),
    ])

    return Response.json({
      accounts,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
    })
  } catch (error) {
    return handleApiError(error, 'GET_ACCOUNTS')
  }
})

// POST /api/accounts - Create new account
export const POST = withAuth(async (req) => {
  try {
    const body = await req.json()
    const accountData = CreateAccountSchema.parse(body)

    if (!validateBrandAccess(req.user, accountData.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const account = await prisma.account.create({
      data: accountData,
      include: {
        contacts: true,
        opportunities: true,
        _count: {
          select: {
            contacts: true,
            opportunities: true,
            orders: true,
          },
        },
      },
    })

    return Response.json({ account }, { status: 201 })
  } catch (error) {
    return handleApiError(error, 'CREATE_ACCOUNT')
  }
})









