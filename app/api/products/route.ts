import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withBrandFilter, handleApiError } from '@/lib/api-helpers'

const prisma = new PrismaClient()

// GET /api/products - List products with filters
export const GET = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search')
    const brand = searchParams.get('brand')
    const active = searchParams.get('active')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = withBrandFilter(req.user)

    if (brand) {
      where.brand = brand
    }

    if (active !== null) {
      where.active = active === 'true'
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { family: { contains: search, mode: 'insensitive' } },
        { finish: { contains: search, mode: 'insensitive' } },
        { material: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ])

    return Response.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return handleApiError(error, 'GET_PRODUCTS')
  }
})









