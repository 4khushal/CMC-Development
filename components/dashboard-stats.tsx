'use client'

import { memo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus, Users, Building2, Target, DollarSign, FileText } from 'lucide-react'
import Link from 'next/link'

interface DashboardStatsProps {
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
  onRefresh: () => void
  loading: boolean
}

export const DashboardStats = memo(function DashboardStats({
  leads,
  accounts,
  opportunities,
  lastUpdated,
  onRefresh,
  loading
}: DashboardStatsProps) {
  return (
    <>
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.total}</div>
            <p className="text-xs text-muted-foreground">
              {leads.new} new, {leads.qualified} qualified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accounts.total}</div>
            <p className="text-xs text-muted-foreground">
              {accounts.customers} customers, {accounts.prospects} prospects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Opportunities</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{opportunities.total}</div>
            <p className="text-xs text-muted-foreground">
              ${opportunities.totalValue.toLocaleString()} pipeline value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${opportunities.totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {opportunities.closedWon} won, {opportunities.closedLost} lost
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Leads Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Leads Overview</CardTitle>
            <CardDescription>Lead status breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">New Leads</span>
              <Badge variant="outline">{leads.new}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Qualified</span>
              <Badge variant="outline">{leads.qualified}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Converted</span>
              <Badge variant="outline" className="bg-green-100 text-green-800">
                {leads.converted}
              </Badge>
            </div>
            <div className="pt-2 border-t">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/leads">View All Leads</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Accounts Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Accounts Overview</CardTitle>
            <CardDescription>Account type breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Customers</span>
              <Badge variant="outline" className="bg-green-100 text-green-800">
                {accounts.customers}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Prospects</span>
              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                {accounts.prospects}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Partners</span>
              <Badge variant="outline" className="bg-purple-100 text-purple-800">
                {accounts.partners}
              </Badge>
            </div>
            <div className="pt-2 border-t">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/accounts">View All Accounts</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Opportunities Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Opportunities Overview</CardTitle>
            <CardDescription>Opportunity stage breakdown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Prospecting</span>
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                {opportunities.prospecting}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">In Proposal</span>
              <Badge variant="outline" className="bg-purple-100 text-purple-800">
                {opportunities.proposal}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Closed Won</span>
              <Badge variant="outline" className="bg-green-100 text-green-800">
                {opportunities.closedWon}
              </Badge>
            </div>
            <div className="pt-2 border-t">
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link href="/opportunities">View All Opportunities</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/leads/new">
                <Users className="h-6 w-6 mb-2" />
                New Lead
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/accounts/new">
                <Building2 className="h-6 w-6 mb-2" />
                New Account
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/opportunities/new">
                <Target className="h-6 w-6 mb-2" />
                New Opportunity
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/quotes/new">
                <FileText className="h-6 w-6 mb-2" />
                New Quote
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  )
})
