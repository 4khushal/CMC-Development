'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit, Trash2, Calendar, DollarSign, Target, User, Building2, Loader2, FileText, Users, ChevronDown, Plus, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Account {
  id: string
  name: string
  type: string
  customerId?: string
  phone?: string
  email?: string
}

interface Opportunity {
  id: string
  name: string
  stage: string
  amount: number
  closeDate: string
  probability: number
  description: string
  accountId?: string
  createdAt: string
  updatedAt: string
  Account?: Account
}

interface Quote {
  id: string
  number: string
  status: string
  amount: number
  createdAt: string
  updatedAt: string
  opportunityId?: string
  billTo?: {
    company: string
  }
  syncStatus?: string
  acumaticaQuoteId?: string
  description?: string
  name?: string
  orderType?: string
  customerId?: string
  accountId?: string
  subTotal?: number
  tax?: number
  shipping?: number
  terms?: string
  branch?: string
  lastSyncError?: string
  acumaticaSyncAt?: string
  acumaticaSyncError?: string
  lineItems?: any[]
}

const stageColors = {
  PROSPECTING: 'bg-blue-100 text-blue-800',
  QUALIFICATION: 'bg-yellow-100 text-yellow-800',
  PROPOSAL: 'bg-purple-100 text-purple-800',
  NEGOTIATION: 'bg-orange-100 text-orange-800',
  CLOSED_WON: 'bg-green-100 text-green-800',
  CLOSED_LOST: 'bg-red-100 text-red-800'
}

export default function OpportunityDetailPage() {
  const params = useParams()
  const opportunityId = params.id as string
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [activeTab, setActiveTab] = useState<'details' | 'related'>('details')
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [quotesLoading, setQuotesLoading] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  const fetchOpportunity = async () => {
    try {
      setLoading(true)
      console.log('Fetching opportunity:', opportunityId)
      const response = await fetch(`/api/opportunities-supabase/${opportunityId}`)
      console.log('Response status:', response.status)
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      console.log('Opportunity data:', data)
      setOpportunity(data.opportunity)
    } catch (err) {
      console.error('Failed to fetch opportunity:', err)
      setError('Failed to load opportunity details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (opportunityId) {
      fetchOpportunity()
    }
  }, [opportunityId])

  useEffect(() => {
    if (activeTab === 'related' && opportunityId) {
      fetchQuotes()
    }
  }, [activeTab, opportunityId])

  const fetchQuotes = async () => {
    try {
      setQuotesLoading(true)
      console.log('Fetching quotes for opportunity:', opportunityId)
      
      // Fetch quotes from Supabase API (primary source)
      const response = await fetch(`/api/quotes-supabase?opportunityId=${opportunityId}`)
      
      if (response.ok) {
        const data = await response.json()
        const quotes = data.quotes || []
        
        // Sort quotes by creation date (newest first)
        const sortedQuotes = quotes.sort((a: Quote, b: Quote) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        
        console.log(`Found ${sortedQuotes.length} quotes for opportunity ${opportunityId}:`, sortedQuotes)
        setQuotes(sortedQuotes)
      } else {
        console.error('Failed to fetch quotes:', response.status, response.statusText)
        setQuotes([])
      }
    } catch (err) {
      console.error('Failed to fetch quotes:', err)
      setQuotes([])
    } finally {
      setQuotesLoading(false)
    }
  }


  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this opportunity? This action cannot be undone.')) {
      return
    }

    setDeleting(true)
    try {
      const response = await fetch(`/api/opportunities-supabase/${opportunityId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        // Redirect to opportunities list
        window.location.href = '/opportunities'
      } else {
        const errorData = await response.json()
        showErrorAlert(`Failed to delete opportunity: ${errorData.error || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Error deleting opportunity:', err)
      showErrorAlert('An error occurred while deleting the opportunity.')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading opportunity details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button asChild>
            <Link href="/opportunities">Back to Opportunities</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (!opportunity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Opportunity Not Found</h1>
          <p className="text-gray-600 mb-4">The opportunity you&apos;re looking for doesn&apos;t exist.</p>
          <Button asChild>
            <Link href="/opportunities">Back to Opportunities</Link>
          </Button>
        </div>
      </div>
    )
  }

  const daysUntilClose = Math.ceil((new Date(opportunity.closeDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/opportunities">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Opportunities
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{opportunity.name}</h1>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge className={stageColors[opportunity.stage as keyof typeof stageColors]}>
                    {opportunity.stage}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    Created {new Date(opportunity.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button asChild>
                <Link href={`/opportunities/${opportunity.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={handleDelete}
                disabled={deleting}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'details'
                    ? 'border-blue-500 text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <FileText className="h-4 w-4 inline mr-2" />
                Details
              </button>
              <button
                onClick={() => setActiveTab('related')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'related'
                    ? 'border-blue-500 text-gray-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Users className="h-4 w-4 inline mr-2" />
                Related
              </button>
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {activeTab === 'details' && (
              <>
                {/* Opportunity Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Target className="h-6 w-6 mr-2" />
                      Opportunity Details
                    </CardTitle>
                    <CardDescription>
                      Comprehensive information about this opportunity
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Opportunity Name</label>
                        <p className="text-gray-900 mt-1">{opportunity.name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Stage</label>
                        <div className="mt-1">
                          <Badge className={stageColors[opportunity.stage as keyof typeof stageColors]}>
                            {opportunity.stage}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Amount</label>
                        <p className="text-gray-900 mt-1 text-lg font-semibold">
                          ${opportunity.amount?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Probability</label>
                        <div className="mt-1">
                          <div className="flex items-center">
                            <div className="text-lg font-semibold text-gray-900 mr-2">
                              {opportunity.probability}%
                            </div>
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${opportunity.probability}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Close Date</label>
                        <p className="text-gray-900 mt-1 flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(opportunity.closeDate).toLocaleDateString()}
                          <span className={`ml-2 text-sm ${
                            daysUntilClose < 0 ? 'text-red-600' : 
                            daysUntilClose < 7 ? 'text-orange-600' : 
                            'text-gray-500'
                          }`}>
                            ({daysUntilClose < 0 ? 'Overdue' : 
                              daysUntilClose === 0 ? 'Today' : 
                              `${daysUntilClose} days`})
                          </span>
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Expected Value</label>
                        <p className="text-gray-900 mt-1 text-lg font-semibold">
                          ${Math.round((opportunity.amount || 0) * (opportunity.probability / 100)).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Based on probability</p>
                      </div>
                    </div>
                    
                    {opportunity.description && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Description</label>
                        <p className="text-gray-900 mt-1 whitespace-pre-wrap">{opportunity.description}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'related' && (
              <>
                {/* Related Account */}
                {opportunity.accountId && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Building2 className="h-6 w-6 mr-2" />
                        Related Account
                      </CardTitle>
                      <CardDescription>
                        Account associated with this opportunity
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Account ID</p>
                          <p className="text-gray-900 font-mono">{opportunity.accountId}</p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/accounts/${opportunity.accountId}`}>
                            View Account
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Related Quotes */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center mr-3">
                          <FileText className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Quotes ({quotes.length})</CardTitle>
                          <CardDescription>
                            Quotes associated with this opportunity
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={fetchQuotes}
                          disabled={quotesLoading}
                        >
                          <RefreshCw className={`h-4 w-4 mr-2 ${quotesLoading ? 'animate-spin' : ''}`} />
                          Refresh
                        </Button>
                        <Button asChild>
                          <Link href={`/quotes/create-advanced?opportunityId=${opportunityId}`}>
                            <Plus className="h-4 w-4 mr-2" />
                            Advanced Quote
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    {quotesLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-600 mr-2" />
                        <span className="text-gray-600">Loading quotes...</span>
                      </div>
                    ) : quotes.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 border-b">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Quote Number
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Quote Name
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Amount
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Sync Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Created Date
                              </th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {quotes.map((quote) => (
                              <tr key={quote.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Link 
                                    href={`/quotes/${quote.id}`}
                                    className="text-blue-600 hover:text-blue-800 underline font-medium"
                                  >
                                    {quote.number || 'N/A'}
                                  </Link>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex flex-col">
                                    <Link 
                                      href={`/quotes/${quote.id}`}
                                      className="text-blue-600 hover:text-blue-800 underline font-medium"
                                    >
                                      {quote.name || quote.description || 'Unnamed Quote'}
                                    </Link>
                                    {quote.orderType && (
                                      <span className="text-xs text-gray-500 mt-1">
                                        {quote.orderType}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge 
                                    variant={quote.status === 'Draft' ? 'secondary' : 
                                           quote.status === 'Sent' ? 'default' : 
                                           quote.status === 'Approved' ? 'default' : 'outline'}
                                    className="text-xs"
                                  >
                                    {quote.status || 'Unknown'}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                  ${(quote.amount || 0).toLocaleString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex flex-col">
                                    <Badge 
                                      variant={quote.syncStatus === 'SUCCESS' ? 'default' : 
                                             quote.syncStatus === 'PENDING' ? 'secondary' : 
                                             quote.syncStatus === 'FAILED' ? 'destructive' : 'outline'}
                                      className="text-xs w-fit"
                                    >
                                      {quote.syncStatus || 'Unknown'}
                                    </Badge>
                                    {quote.acumaticaQuoteId && (
                                      <span className="text-xs text-gray-500 mt-1">
                                        ID: {quote.acumaticaQuoteId.substring(0, 8)}...
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  <div className="flex flex-col">
                                    <span>{new Date(quote.createdAt).toLocaleDateString()}</span>
                                    <span className="text-xs text-gray-500">
                                      {new Date(quote.createdAt).toLocaleTimeString()}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <div className="flex items-center justify-end space-x-2">
                                    <Link 
                                      href={`/quotes/${quote.id}`}
                                      className="text-blue-600 hover:text-blue-800 text-xs"
                                    >
                                      View
                                    </Link>
                                    <Link 
                                      href={`/quotes/${quote.id}/edit`}
                                      className="text-gray-600 hover:text-gray-800 text-xs"
                                    >
                                      Edit
                                    </Link>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="px-6 py-3 bg-gray-50 text-center">
                          <Link 
                            href={`/quotes?opportunityId=${opportunity.id}`}
                            className="text-blue-600 hover:text-blue-800 underline text-sm"
                          >
                            View All
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
                        <p className="text-gray-500 mb-4">This opportunity doesn't have any associated quotes yet.</p>
                        <Button asChild>
                          <Link href={`/quotes/create-advanced?opportunityId=${opportunityId}`}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Advanced Quote
                          </Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Related Contacts */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Users className="h-6 w-6 mr-2" />
                      Related Contacts
                    </CardTitle>
                    <CardDescription>
                      Contacts associated with this opportunity
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No contacts found for this opportunity</p>
                      <Button className="mt-4" asChild>
                        <Link href={`/contacts/new?opportunityId=${opportunity.id}`}>
                          Add Contact
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Deal Value</span>
                  <span className="text-lg font-bold text-gray-900">
                    ${opportunity.amount?.toLocaleString() || '0'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Win Probability</span>
                  <span className="text-lg font-bold text-gray-900">
                    {opportunity.probability}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Expected Value</span>
                  <span className="text-lg font-bold text-green-600">
                    ${Math.round((opportunity.amount || 0) * (opportunity.probability / 100)).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Days to Close</span>
                  <span className={`text-lg font-bold ${
                    daysUntilClose < 0 ? 'text-red-600' : 
                    daysUntilClose < 7 ? 'text-orange-600' : 
                    'text-gray-900'
                  }`}>
                    {daysUntilClose < 0 ? 'Overdue' : 
                     daysUntilClose === 0 ? 'Today' : 
                     daysUntilClose}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Opportunity Created</p>
                    <p className="text-xs text-gray-500">
                      {new Date(opportunity.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-gray-300 rounded-full mt-2"></div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Last Updated</p>
                    <p className="text-xs text-gray-500">
                      {new Date(opportunity.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-2 h-2 bg-gray-300 rounded-full mt-2"></div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Expected Close</p>
                    <p className="text-xs text-gray-500">
                      {new Date(opportunity.closeDate).toLocaleString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button asChild className="w-full">
                  <Link href={`/opportunities/${opportunity.id}/edit`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Opportunity
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/opportunities">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to List
                  </Link>
                </Button>
                {opportunity.accountId && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/accounts/${opportunity.accountId}`}>
                      <Building2 className="h-4 w-4 mr-2" />
                      View Account
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

    </div>
  )
}