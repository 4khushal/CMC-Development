import { useQuery } from '@tanstack/react-query'

interface DashboardData {
  leads: {
    total: number
    new: number
    qualified: number
    converted: number
  }
  accounts: {
    total: number
    customers: number
    prospects: number
    partners: number
  }
  opportunities: {
    total: number
    totalValue: number
    prospecting: number
    proposal: number
    closedWon: number
    closedLost: number
  }
  lastUpdated: string
}

async function fetchDashboardData(): Promise<DashboardData> {
  const response = await fetch('/api/dashboard')
  
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data')
  }
  
  const data = await response.json()
  
  return {
    leads: data.leads,
    accounts: data.accounts,
    opportunities: data.opportunities,
    lastUpdated: new Date(data.lastUpdated).toLocaleString()
  }
}

export function useDashboardData() {
  return useQuery({
    queryKey: ['dashboard-data'],
    queryFn: fetchDashboardData,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}
