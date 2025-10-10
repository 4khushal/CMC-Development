'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus, FileText, DollarSign, Calendar, Mail, Download, Import, Trash2, Edit } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Quote {
  id: string
  number: string
  status: string
  amount: number
  expirationDate?: string
  syncStatus: string
  lastSyncError?: string
  acumaticaSyncError?: string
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

export default function QuotesClientPage() {
  const router = useRouter()
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  // Fetch quotes from Supabase
  const fetchQuotes = async () => {
    try {
      setLoading(true)
      console.log('Fetching quotes from /api/quotes-supabase...')
      const response = await fetch('/api/quotes-supabase')
      console.log('Response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Quotes data received:', data)
        console.log('Number of quotes:', data.quotes?.length || 0)
        setQuotes(data.quotes || [])
      } else {
        console.error('Failed to fetch quotes, status:', response.status)
        const errorText = await response.text()
        console.error('Error response:', errorText)
      }
    } catch (error) {
      console.error('Error fetching quotes:', error)
    } finally {
      setLoading(false)
    }
  }

  // Delete quote
  const deleteQuote = async (quoteId: string) => {
    if (!confirm('Are you sure you want to delete this quote? This action cannot be undone.')) {
      return
    }

    try {
      setDeleting(quoteId)
      const response = await fetch(`/api/quotes-supabase/${quoteId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        const result = await response.json()
        console.log('Quote deleted successfully:', result)
        // Remove quote from local state
        setQuotes(quotes.filter(quote => quote.id !== quoteId))
        // Show success message (you could add a toast notification here)
        alert('Quote deleted successfully!')
      } else {
        const errorData = await response.json()
        console.error('Failed to delete quote:', errorData)
        alert(`Failed to delete quote: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error deleting quote:', error)
      alert('Error deleting quote. Please try again.')
    } finally {
      setDeleting(null)
    }
  }

  useEffect(() => {
    fetchQuotes()
  }, [])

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
              <p className="text-gray-600">Manage and track your sales quotes</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" asChild>
                <Link href="/quotes/import">
                  <Import className="h-4 w-4 mr-2" />
                  Import from Acumatica
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/quotes/create-acumatica">
                  <Plus className="h-4 w-4 mr-2" />
                  Create in Acumatica
                </Link>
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
                  ${quotes.reduce((sum, q) => sum + q.amount, 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Total Value</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quotes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quotes.map((quote) => (
            <Card key={quote.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{quote.number}</CardTitle>
                    <CardDescription className="mt-1">
                      {quote.description || quote.billTo?.company || 'No description'}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Badge className={statusColors[quote.status as keyof typeof statusColors]}>
                      {quote.status}
                    </Badge>
                    <Badge className={syncStatusColors[quote.syncStatus as keyof typeof syncStatusColors]}>
                      {quote.syncStatus.replace('_', ' ')}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Contact */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Contact</p>
                    <p className="text-sm text-gray-600">{quote.billTo?.contact || 'N/A'}</p>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-xl font-semibold">
                      ${(quote.amount || 0).toLocaleString()}
                    </span>
                  </div>

                  {/* Valid Until */}
                  {quote.expirationDate && (
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">
                        Valid until {new Date(quote.expirationDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}

                  {/* Lines Count */}
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-600">
                      {(quote.lineItems?.length || quote.QuoteLine?.length || 0)} line{(quote.lineItems?.length || quote.QuoteLine?.length || 0) !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Sync Error */}
                  {(quote.lastSyncError || quote.acumaticaSyncError) && (
                    <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                      <strong>Sync Error:</strong> {quote.lastSyncError || quote.acumaticaSyncError}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-4 border-t">
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/quotes/${quote.id}`}>
                          <FileText className="h-4 w-4 mr-2" />
                          View
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/quotes/${quote.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={quote.status === 'DRAFT'}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={quote.syncStatus === 'SUCCESS'}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Sync
                      </Button>
                    </div>

                    {/* Delete Button */}
                    <div className="mt-2">
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="w-full"
                        onClick={() => deleteQuote(quote.id)}
                        disabled={deleting === quote.id}
                      >
                        {deleting === quote.id ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Deleting...
                          </>
                        ) : (
                          <>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {quotes.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
              <p className="text-gray-500 mb-4">
                Get started by creating your first quote or importing from Acumatica.
              </p>
              <div className="text-xs text-gray-400 mb-4">
                Debug: Loading={loading.toString()}, Quotes count={quotes.length}
              </div>
              <Button asChild>
                <Link href="/quotes/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Quote
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
