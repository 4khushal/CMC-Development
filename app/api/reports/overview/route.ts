import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, withBrandFilter, handleApiError } from '@/lib/api-helpers'

const prisma = new PrismaClient()

// GET /api/reports/overview - Get dashboard overview data
export const GET = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url)
    const brand = searchParams.get('brand')
    const days = parseInt(searchParams.get('days') || '30')

    const brandFilter = withBrandFilter(req.user)
    const dateFilter = {
      createdAt: {
        gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      }
    }

    const where = brand ? { ...brandFilter, brand } : brandFilter

    // Leads this week
    const leadsThisWeek = await prisma.lead.count({
      where: {
        ...where,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    })

    // Quotes in progress
    const quotesInProgress = await prisma.quote.count({
      where: {
        ...where,
        syncStatus: 'PENDING'
      }
    })

    // Win rate calculation
    const [totalOpportunities, wonOpportunities] = await Promise.all([
      prisma.opportunity.count({
        where: {
          ...where,
          stage: { in: ['CLOSED_WON', 'CLOSED_LOST'] }
        }
      }),
      prisma.opportunity.count({
        where: {
          ...where,
          stage: 'CLOSED_WON'
        }
      })
    ])

    const winRate = totalOpportunities > 0 ? (wonOpportunities / totalOpportunities) * 100 : 0

    // Invoice aging
    const invoiceAging = await prisma.invoice.groupBy({
      by: ['status'],
      where: {
        ...where,
        order: {
          account: {
            primaryBrand: brand ? brand : undefined
          }
        }
      },
      _count: {
        id: true
      },
      _sum: {
        balance: true
      }
    })

    // Lead funnel
    const leadFunnel = await prisma.lead.groupBy({
      by: ['status'],
      where: {
        ...where,
        createdAt: dateFilter
      },
      _count: {
        id: true
      }
    })

    // Quote cycle time (average days from creation to close)
    const quoteCycleData = await prisma.opportunity.findMany({
      where: {
        ...where,
        stage: { in: ['CLOSED_WON', 'CLOSED_LOST'] },
        createdAt: dateFilter
      },
      include: {
        quotes: {
          orderBy: { createdAt: 'asc' },
          take: 1
        }
      }
    })

    const quoteCycleTimes = quoteCycleData
      .filter(opp => opp.quotes.length > 0)
      .map(opp => {
        const quoteCreated = opp.quotes[0].createdAt
        const oppUpdated = opp.updatedAt
        return Math.ceil((oppUpdated.getTime() - quoteCreated.getTime()) / (1000 * 60 * 60 * 24))
      })

    const avgQuoteCycleTime = quoteCycleTimes.length > 0 
      ? quoteCycleTimes.reduce((a, b) => a + b, 0) / quoteCycleTimes.length 
      : 0

    // Discount averages by brand
    const discountAverages = await prisma.quoteLine.groupBy({
      by: ['brand'],
      where: {
        ...where,
        discountPct: { gt: 0 },
        quote: {
          createdAt: dateFilter
        }
      },
      _avg: {
        discountPct: true
      },
      _count: {
        id: true
      }
    })

    return Response.json({
      leadsThisWeek,
      quotesInProgress,
      winRate: Math.round(winRate * 100) / 100,
      invoiceAging: invoiceAging.reduce((acc, item) => {
        acc[item.status] = {
          count: item._count.id,
          totalBalance: item._sum.balance || 0
        }
        return acc
      }, {} as Record<string, { count: number; totalBalance: number }>),
      leadFunnel: leadFunnel.reduce((acc, item) => {
        acc[item.status] = item._count.id
        return acc
      }, {} as Record<string, number>),
      avgQuoteCycleTime: Math.round(avgQuoteCycleTime * 10) / 10,
      discountAverages: discountAverages.reduce((acc, item) => {
        acc[item.brand] = {
          avgDiscount: Math.round((item._avg.discountPct || 0) * 100) / 100,
          lineCount: item._count.id
        }
        return acc
      }, {} as Record<string, { avgDiscount: number; lineCount: number }>)
    })
  } catch (error) {
    return handleApiError(error, 'GET_OVERVIEW_REPORT')
  }
})









