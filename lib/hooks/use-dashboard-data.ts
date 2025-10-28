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
    staleTime: 5 * 60 * 1000, // 5 minutes - increased for better performance
    gcTime: 15 * 60 * 1000, // 15 minutes - increased for better caching
    refetchInterval: 2 * 60 * 1000, // Auto-refresh every 2 minutes
    refetchIntervalInBackground: false, // Don't refetch when tab is not active
  })
}
