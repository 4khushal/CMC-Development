'use client'

import { useState, useCallback, memo, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, FileText, DollarSign, Calendar, Mail, Download, Import, Trash2, Edit, Search, RefreshCw, Eye } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAlertModals } from '@/lib/alert-utils'

interface Quote {
  id: string
  number: string
  status: string
  amount: number
  expirationDate?: string
  syncStatus: string
  lastSyncError?: string
  acumaticaSyncError?: string
  acumaticaQuoteId?: string
  createdAt: string
  description?: string
  accountId?: string
  opportunityId?: string
  billTo: {
    company: string
    contact: string
  }
  shipTo?: {
    company: string
    contact: string
    shipVia?: string
  }
  lineItems?: Array<{
    id: string
    productName: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
  QuoteLine?: Array<{
    id: string
    productName: string
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
  Opportunity?: {
    id: string
    name: string
    stage: string
    amount: number
    Account?: {
      id: string
      name: string
      type: string
      customerIdAcu?: string
    }
  }
}

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  SENT: 'bg-blue-100 text-blue-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800'
}

const syncStatusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  SUCCESS: 'bg-green-100 text-green-800',
  ERROR: 'bg-red-100 text-red-800',
  NOT_SYNCED: 'bg-gray-100 text-gray-800'
}

// Optimized fetch function for quotes
const fetchQuotes = async (): Promise<Quote[]> => {
  console.log('Fetching quotes from both sources...')
  
  // Try both APIs to ensure we get quotes from all sources
  const [mockResponse, supabaseResponse] = await Promise.allSettled([
    fetch('/api/quotes'),
    fetch('/api/quotes-supabase')
  ])
  
  let allQuotes: Quote[] = []
  
  // Process mock quotes response
  if (mockResponse.status === 'fulfilled' && mockResponse.value.ok) {
    const mockData = await mockResponse.value.json()
    allQuotes = [...allQuotes, ...(mockData.quotes || [])]
    console.log('Mock quotes loaded:', mockData.quotes?.length || 0)
  }
  
  // Process Supabase quotes response
  if (supabaseResponse.status === 'fulfilled' && supabaseResponse.value.ok) {
    const supabaseData = await supabaseResponse.value.json()
    allQuotes = [...allQuotes, ...(supabaseData.quotes || [])]
    console.log('Supabase quotes loaded:', supabaseData.quotes?.length || 0)
  }
  
  // Remove duplicates based on ID
  const uniqueQuotes = allQuotes.filter((quote, index, self) => 
    index === self.findIndex(q => q.id === quote.id)
  )
  
  console.log('Total unique quotes:', uniqueQuotes.length)
  return uniqueQuotes
}

const QuotesClientPage = memo(function QuotesClientPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredQuotes, setFilteredQuotes] = useState<Quote[]>([])
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  // Use React Query for data fetching
  const { data: quotes = [], isLoading: loading, error, refetch } = useQuery({
    queryKey: ['quotes'],
    queryFn: fetchQuotes,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  })

  // Filter quotes based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredQuotes(quotes)
    } else {
      const filtered = quotes.filter(quote => 
        quote.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.billTo?.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.billTo?.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.shipTo?.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.shipTo?.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.syncStatus.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.acumaticaQuoteId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.Opportunity?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.Opportunity?.Account?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredQuotes(filtered)
    }
  }, [quotes, searchTerm])

  // Delete quote mutation
  const deleteQuoteMutation = useMutation({
    mutationFn: async (quoteId: string) => {
      const response = await fetch(`/api/quotes-supabase/${quoteId}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete quote')
      }
      return quoteId
    },
    onSuccess: (quoteId) => {
      // Invalidate and refetch quotes
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
      console.log('Quote deleted successfully')
      showSuccessAlert('Quote deleted successfully!')
    },
    onError: (error) => {
      console.error('Error deleting quote:', error)
      showErrorAlert('Failed to delete quote: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }
  })

  const deleteQuote = useCallback(async (quoteId: string) => {
    if (!confirm('Are you sure you want to delete this quote? This action cannot be undone.')) {
      return
    }
    deleteQuoteMutation.mutate(quoteId)
  }, [deleteQuoteMutation])

  // Sync quote mutation
  const syncQuoteMutation = useMutation({
    mutationFn: async (quoteId: string) => {
      const response = await fetch('/api/quotes-supabase/manual-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quoteId }),
      })
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to sync quote')
      }
      return response.json()
    },
    onSuccess: (result) => {
      // Invalidate and refetch quotes
      queryClient.invalidateQueries({ queryKey: ['quotes'] })
      console.log('Quote synced successfully:', result)
      showSuccessAlert(`Quote synced successfully! Acumatica ID: ${result.acumaticaQuoteId}`)
    },
    onError: (error) => {
      console.error('Error syncing quote:', error)
      showErrorAlert('Failed to sync quote: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }
  })

  const syncQuote = useCallback(async (quoteId: string) => {
    console.log(`Syncing quote: ${quoteId}`)
    syncQuoteMutation.mutate(quoteId)
  }, [syncQuoteMutation])

  // Debug logging
  console.log('Component render - loading:', loading, 'quotes count:', quotes.length)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quotes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quotes</h1>
              <p className="text-gray-600">Manage your sales quotes and proposals</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => refetch()} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button asChild>
                <Link href="/quotes/new">
                  <Plus className="h-4 w-4 mr-2" />
                  New Quote
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search quotes by number, name, company, status, Acumatica ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {searchTerm && (
              <p className="text-sm text-gray-500 mt-2">
                Showing {filteredQuotes.length} of {quotes.length} quotes
              </p>
            )}
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quote Summary</CardTitle>
            <CardDescription>Overview of all quotes in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{quotes.length}</div>
                <div className="text-sm text-gray-500">Total Quotes</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {quotes.filter(q => q.status === 'SENT').length}
                </div>
                <div className="text-sm text-gray-500">Sent</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {quotes.filter(q => q.status === 'DRAFT').length}
                </div>
                <div className="text-sm text-gray-500">Draft</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {quotes.filter(q => q.syncStatus === 'SUCCESS').length}
                </div>
                <div className="text-sm text-gray-500">Synced</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quotes Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quote Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bill To
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sync Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expires
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredQuotes.map((quote) => (
                    <tr key={quote.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{quote.number}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {quote.description || 'No description'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{quote.billTo?.company || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{quote.billTo?.contact || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ${(quote.amount || 0).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={statusColors[quote.status as keyof typeof statusColors]}>
                          {quote.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Badge className={syncStatusColors[quote.syncStatus as keyof typeof syncStatusColors]}>
                            {quote.syncStatus.replace('_', ' ')}
                          </Badge>
                          {quote.acumaticaQuoteId && (
                            <span className="text-xs text-gray-500">
                              ID: {quote.acumaticaQuoteId}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {quote.expirationDate ? new Date(quote.expirationDate).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/quotes/${quote.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/quotes/${quote.id}/edit`}>
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Link>
                          </Button>
                          {quote.syncStatus !== 'SUCCESS' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => syncQuote(quote.id)}
                              disabled={syncQuoteMutation.isPending}
                            >
                              {syncQuoteMutation.isPending ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => deleteQuote(quote.id)}
                            disabled={deleteQuoteMutation.isPending}
                          >
                            {deleteQuoteMutation.isPending ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {filteredQuotes.length === 0 && !loading && (
          <Card>
            <CardContent className="text-center py-12">
              {quotes.length === 0 ? (
                <>
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
                  <p className="text-gray-500 mb-4">
                    Get started by creating your first quote or importing from Acumatica.
                  </p>
                  <div className="flex justify-center space-x-4">
                    <Button asChild>
                      <Link href="/quotes/new">
                        <Plus className="h-4 w-4 mr-2" />
                        New Quote
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/quotes/import">
                        <Import className="h-4 w-4 mr-2" />
                        Import from Acumatica
                      </Link>
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
                  <p className="text-gray-500 mb-4">
                    No quotes match your search for "{searchTerm}".
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
})

export default QuotesClientPage