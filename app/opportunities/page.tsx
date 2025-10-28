'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, MoreHorizontal, TrendingUp, Search, Edit, Trash2, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Opportunity {
  id: string
  name: string
  stage: string
  amount: number
  closeDate: string
  probability: number
  description: string
  accountId?: string
  leadId?: string
  createdAt: string
  updatedAt: string
}

const stageColors = {
  PROSPECTING: 'bg-blue-100 text-blue-800',
  QUALIFICATION: 'bg-yellow-100 text-yellow-800',
  PROPOSAL: 'bg-purple-100 text-purple-800',
  NEGOTIATION: 'bg-orange-100 text-orange-800',
  CLOSED_WON: 'bg-green-100 text-green-800',
  CLOSED_LOST: 'bg-red-100 text-red-800'
}

export default function OpportunitiesPage() {
  const router = useRouter()
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStage, setFilterStage] = useState('all')
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchOpportunities()
  }, [searchQuery, filterStage]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOpportunities = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (filterStage !== 'all') params.append('stage', filterStage)

      const response = await fetch(`/api/opportunities-supabase?${params.toString()}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      setOpportunities(data.opportunities)
    } catch (error) {
      console.error('Failed to fetch opportunities:', error)
      setOpportunities([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this opportunity? This action cannot be undone.')) {
      return
    }

    setDeletingId(id)
    try {
      const response = await fetch(`/api/opportunities-supabase/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setOpportunities(opportunities.filter(opp => opp.id !== id))
      } else {
        const errorData = await response.json()
        showErrorAlert(`Failed to delete opportunity: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting opportunity:', error)
      showErrorAlert('An error occurred while deleting the opportunity.')
    } finally {
      setDeletingId(null)
    }
  }

  const totalPipeline = opportunities.reduce((sum, opp) => sum + (opp.amount || 0), 0)
  const activeOpportunities = opportunities.length
  const inProposal = opportunities.filter(opp => opp.stage === 'PROPOSAL').length
  const closedThisMonth = opportunities.filter(opp => opp.stage === 'CLOSED_WON').length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Opportunities</h1>
              <p className="text-gray-600">Manage your sales opportunities and pipeline</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={fetchOpportunities} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button asChild>
                <Link href="/opportunities/new">
                  <Plus className="h-4 w-4 mr-2" />
                  New Opportunity
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Pipeline Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Pipeline</p>
                  <p className="text-2xl font-bold text-gray-900">${totalPipeline.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold">{activeOpportunities}</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Opportunities</p>
                  <p className="text-2xl font-bold text-gray-900">{activeOpportunities}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <span className="text-yellow-600 font-bold">{inProposal}</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">In Proposal</p>
                  <p className="text-2xl font-bold text-gray-900">{inProposal}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold">{closedThisMonth}</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Closed This Month</p>
                  <p className="text-2xl font-bold text-gray-900">{closedThisMonth}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search opportunities..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={filterStage} onValueChange={setFilterStage}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="PROSPECTING">Prospecting</SelectItem>
              <SelectItem value="QUALIFICATION">Qualification</SelectItem>
              <SelectItem value="PROPOSAL">Proposal</SelectItem>
              <SelectItem value="NEGOTIATION">Negotiation</SelectItem>
              <SelectItem value="CLOSED_WON">Closed Won</SelectItem>
              <SelectItem value="CLOSED_LOST">Closed Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Opportunities Table */}
        <Card>
          <CardHeader>
            <CardTitle>Opportunities ({opportunities.length})</CardTitle>
            <CardDescription>
              A list of all opportunities in your pipeline
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <p>Loading opportunities...</p>
              </div>
            ) : opportunities.length === 0 ? (
              <div className="text-center p-8 border rounded-lg bg-white">
                <p className="text-gray-600">No opportunities found matching your criteria.</p>
                <Button variant="link" onClick={() => { setSearchQuery(''); setFilterStage('all'); }} className="mt-4">
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Stage</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Amount</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Probability</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Close Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opportunities.map((opportunity) => (
                      <tr 
                        key={opportunity.id} 
                        className="border-b hover:bg-gray-50 cursor-pointer"
                        onClick={() => {
                          console.log('🖱️ [OPPORTUNITY ROW CLICK]', {
                            opportunityId: opportunity.id,
                            opportunityName: opportunity.name,
                            timestamp: new Date().toISOString()
                          })
                          window.location.href = `/opportunities/${opportunity.id}`
                        }}
                      >
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium text-gray-900">{opportunity.name}</div>
                            <div className="text-sm text-gray-500">{opportunity.description}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={stageColors[opportunity.stage as keyof typeof stageColors]}>
                            {opportunity.stage}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm font-medium text-gray-900">
                            ${opportunity.amount?.toLocaleString() || '0'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center">
                            <div className="text-sm font-medium text-gray-900 mr-2">
                              {opportunity.probability}%
                            </div>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${opportunity.probability}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-900">
                            {new Date(opportunity.closeDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div 
                            className="flex space-x-2"
                            onClick={(e) => {
                              e.stopPropagation()
                              console.log('🖱️ [OPPORTUNITY ACTIONS CLICK]', {
                                opportunityId: opportunity.id,
                                timestamp: new Date().toISOString()
                              })
                            }}
                          >
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation()
                                console.log('View button clicked for opportunity:', opportunity.id)
                                window.location.href = `/opportunities/${opportunity.id}`
                              }}
                            >
                              View
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/opportunities/${opportunity.id}/edit`}>
                                <Edit className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDelete(opportunity.id)
                              }}
                              disabled={deletingId === opportunity.id}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}