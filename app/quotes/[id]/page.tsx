'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, Send, Download, RefreshCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SyncStatus } from '@/components/sync-status'

interface Quote {
  id: string
  number: string
  status: string
  amount: number
  expirationDate?: string
  terms: string
  billTo: {
    company: string
    address: string
    contact: string
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  shipTo: {
    company: string
    address: string
    contact: string
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
    shipVia?: string
  }
  headerDiscountPct: number
  tax: number
  shipping: number
  syncStatus: string
  lastSyncError?: string
  createdAt: string
  updatedAt: string
  lineItems?: Array<{
    id: string
    productName: string
    description: string
    quantity: number
    unitPrice: number
    discountPct: number
    lineTotal: number
  }>
  QuoteLine?: Array<{
    id: string
    lineNbr: number
    productName: string
    lineDescription: string
    quantity: number
    unitPrice: number
    discountPct: number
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
    }
  }
}

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-800',
  SENT: 'bg-blue-100 text-blue-800',
  VIEWED: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800'
}

const syncStatusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  SUCCESS: 'bg-green-100 text-green-800',
  ERROR: 'bg-red-100 text-red-800'
}

export default function QuoteDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [quote, setQuote] = useState<Quote | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuote()
  }, [params.id])

  const fetchQuote = async () => {
    try {
      const response = await fetch(`/api/quotes-supabase/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setQuote(data.quote)
      } else {
        // Error handled by try-catch
        router.push('/quotes')
      }
    } catch (error) {
      // Error logged by error boundary
      router.push('/quotes')
    } finally {
      setLoading(false)
    }
  }

  const handleSendEmail = async () => {
    try {
      const response = await fetch(`/api/quotes/${params.id}/email`, {
        method: 'POST',
      })
      
      if (response.ok) {
        alert('Quote sent via email successfully!')
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      alert('An error occurred while sending the email')
    }
  }

  const handleSync = async () => {
    try {
      const response = await fetch(`/api/quotes/${params.id}/sync`, {
        method: 'POST',
      })
      
      if (response.ok) {
        alert('Quote synced to Acumatica successfully!')
        fetchQuote() // Refresh the quote
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      alert('An error occurred while syncing the quote')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this quote? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/quotes-supabase/${params.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        alert('Quote deleted successfully!')
        router.push('/quotes')
      } else {
        const errorData = await response.json()
        alert(`Failed to delete quote: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      alert('Error deleting quote. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quote...</p>
        </div>
      </div>
    )
  }

  if (!quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Quote Not Found</h1>
          <p className="mt-4 text-gray-600">The quote you're looking for doesn't exist.</p>
          <Link href="/quotes">
            <Button className="mt-6">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Quotes
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  // Get line items from either lineItems or QuoteLine
  const lineItems = quote.lineItems || quote.QuoteLine || []
  const subtotal = lineItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0)
  const discount = subtotal * ((quote.headerDiscountPct || 0) / 100)
  const total = subtotal - discount + (quote.tax || 0) + (quote.shipping || 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" asChild>
              <Link href="/quotes">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Quotes
              </Link>
            </Button>
          </div>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{quote.number}</h1>
              <p className="text-gray-600">Quote Details</p>
            </div>
            <div className="flex space-x-2">
              <Badge className={statusColors[quote.status as keyof typeof statusColors]}>
                {quote.status}
              </Badge>
              <Badge className={syncStatusColors[quote.syncStatus as keyof typeof syncStatusColors]}>
                {quote.syncStatus}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Quote Information */}
            <Card>
              <CardHeader>
                <CardTitle>Quote Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Quote Number</label>
                    <p className="text-sm text-gray-900">{quote.number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <p className="text-sm text-gray-900">{quote.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Terms</label>
                    <p className="text-sm text-gray-900">{quote.terms}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Valid Until</label>
                    <p className="text-sm text-gray-900">
                      {quote.expirationDate ? new Date(quote.expirationDate).toLocaleDateString() : 'No expiration'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Billing Information */}
            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{quote.billTo?.company || 'N/A'}</p>
                  <p className="text-sm text-gray-600">{quote.billTo?.contact || 'N/A'}</p>
                  <p className="text-sm text-gray-600 whitespace-pre-line">{quote.billTo?.address || 'N/A'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{quote.shipTo?.company || 'N/A'}</p>
                  <p className="text-sm text-gray-600">{quote.shipTo?.contact || 'N/A'}</p>
                  <p className="text-sm text-gray-600 whitespace-pre-line">{quote.shipTo?.address || 'N/A'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Line Items */}
            <Card>
              <CardHeader>
                <CardTitle>Line Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {lineItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium">{item.productName}</h4>
                          <p className="text-sm text-gray-600">{item.lineDescription || item.description || 'No description'}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${item.lineTotal.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>Qty: {item.quantity}</div>
                        <div>Price: ${item.unitPrice.toFixed(2)}</div>
                        <div>Discount: {item.discountPct}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Pricing Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount ({quote.headerDiscountPct}%):</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>${quote.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>${quote.shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" asChild>
                  <Link href={`/quotes/${quote.id}/edit`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Quote
                  </Link>
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={handleSendEmail}
                  disabled={quote.status === 'DRAFT'}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.open(`/api/quotes/${quote.id}/pdf`, '_blank')}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Quote
                </Button>
            <SyncStatus quoteId={quote.id} />
              </CardContent>
            </Card>

            {/* Sync Status */}
            {quote.lastSyncError && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-red-600">Sync Error</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-red-600">{quote.lastSyncError}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}



