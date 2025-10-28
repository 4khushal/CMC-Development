'use client'

import { memo, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { useDashboardData } from '@/lib/hooks/use-dashboard-data'
import { DashboardStats } from '@/components/dashboard-stats'

const Dashboard = memo(function Dashboard() {
  const { data: dashboardData, isLoading: loading, error, refetch } = useDashboardData()
  
  const handleRefresh = useCallback(() => {
    refetch()
  }, [refetch])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Failed to load dashboard data. Please try refreshing.</p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (!dashboardData) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Controls */}
        <div className="mb-8 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            {dashboardData.lastUpdated && (
              <div className="text-sm text-gray-500">
                Last updated: {dashboardData.lastUpdated}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>
        </div>

        <DashboardStats
          leads={dashboardData.leads}
          accounts={dashboardData.accounts}
          opportunities={dashboardData.opportunities}
          lastUpdated={dashboardData.lastUpdated}
          onRefresh={handleRefresh}
          loading={loading}
        />
      </div>
    </div>
  )
})

export default Dashboard