import { NextResponse } from 'next/server'

// Mock dashboard data for development
const mockDashboardData = {
  leads: {
    total: 24,
    new: 8,
    qualified: 12,
    converted: 4
  },
  accounts: {
    total: 18,
    customers: 12,
    prospects: 5,
    partners: 1
  },
  opportunities: {
    total: 15,
    totalValue: 125000,
    prospecting: 6,
    proposal: 4,
    closedWon: 3,
    closedLost: 2
  }
}

export async function GET() {
  try {
    // Simulate a small delay for realistic behavior
    await new Promise(resolve => setTimeout(resolve, 100))

    return NextResponse.json({
      ...mockDashboardData,
      lastUpdated: new Date().toISOString()
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60', // Cache for 1 minute
        'ETag': `"dashboard-${Date.now()}"`,
      }
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
