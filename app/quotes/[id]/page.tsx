'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, Send, Download, RefreshCw, Trash2, FileText, List, Plus, X, Search, Check, Pencil, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SyncStatus } from '@/components/sync-status'
import { SyncStatusIndicator } from '@/components/sync-status-indicator'
import { ManualSyncButton } from '@/components/manual-sync-button'
import { useAlertModals } from '@/lib/alert-utils'
import { Checkbox } from '@/components/ui/checkbox'

interface Quote {
  id: string
  number: string
  description?: string
  status: string
  amount: number
  expirationDate?: string
  terms: string
  orderType?: string
  shipVia?: string
  billTo: {
    company?: string
    address?: string
    contact?: string
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  shipTo: {
    company?: string
    address?: string
    contact?: string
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
  acumaticaQuoteId?: string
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
      customerIdAcu?: string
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
  const [activeTab, setActiveTab] = useState<'details' | 'related'>('details')
  const [showAddProductModal, setShowAddProductModal] = useState(false)
  const [showEditProductsModal, setShowEditProductsModal] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  useEffect(() => {
    fetchQuote()
  }, [params.id])

  const handleDeleteLineItem = async (lineItemId: string) => {
    if (!confirm('Are you sure you want to delete this line item?')) {
      return
    }

    try {
      const response = await fetch(`/api/quotes-supabase/${params.id}/lines/${lineItemId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        showSuccessAlert('Line item deleted successfully!')
        fetchQuote() // Refresh the quote to update the UI
      } else {
        const errorData = await response.json()
        console.error('Error deleting line item:', errorData)
        showErrorAlert(errorData.error || 'Failed to delete line item')
      }
    } catch (error) {
      console.error('Error deleting line item:', error)
      showErrorAlert('An error occurred while deleting the line item')
    }
  }

  const fetchQuote = async () => {
    try {
      // Add cache-busting timestamp to prevent stale data
      const response = await fetch(`/api/quotes-supabase/${params.id}?t=${Date.now()}`)
      if (response.ok) {
        const data = await response.json()
        console.log('📦 [QUOTE DETAIL] Quote fetched:', {
          quoteId: data.quote?.id,
          quoteNumber: data.quote?.number,
          lineItemsCount: data.quote?.lineItems?.length || 0,
          lineItems: data.quote?.lineItems
        })
        setQuote(data.quote)
      } else {
        console.error('Failed to fetch quote:', response.status, response.statusText)
        // Try to get quote from the list API as fallback
        try {
          const listResponse = await fetch('/api/quotes-supabase')
          if (listResponse.ok) {
            const listData = await listResponse.json()
            const foundQuote = listData.quotes?.find((q: any) => q.id === params.id)
            if (foundQuote) {
              setQuote(foundQuote)
              return
            }
          }
        } catch (fallbackError) {
          console.error('Fallback fetch also failed:', fallbackError)
        }
        router.push('/quotes')
      }
    } catch (error) {
      console.error('Error fetching quote:', error)
      // Try to get quote from the list API as fallback
      try {
        const listResponse = await fetch('/api/quotes-supabase')
        if (listResponse.ok) {
          const listData = await listResponse.json()
          const foundQuote = listData.quotes?.find((q: any) => q.id === params.id)
          if (foundQuote) {
            setQuote(foundQuote)
            return
          }
        }
      } catch (fallbackError) {
        console.error('Fallback fetch also failed:', fallbackError)
      }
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
        showSuccessAlert('Quote sent via email successfully!')
      } else {
        const error = await response.json()
        showErrorAlert(`Error: ${error.error}`)
      }
    } catch (error) {
      showErrorAlert('An error occurred while sending the email')
    }
  }

  const handleSync = async () => {
    try {
      const response = await fetch(`/api/quotes/${params.id}/sync`, {
        method: 'POST',
      })
      
      if (response.ok) {
        showSuccessAlert('Quote synced to Acumatica successfully!')
        fetchQuote() // Refresh the quote
      } else {
        const error = await response.json()
        showErrorAlert(`Error: ${error.error}`)
      }
    } catch (error) {
      showErrorAlert('An error occurred while syncing the quote')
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
        showSuccessAlert('Quote deleted successfully!')
        router.push('/quotes')
      } else {
        const errorData = await response.json()
        showErrorAlert(`Failed to delete quote: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      showErrorAlert('Error deleting quote. Please try again.')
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
          <p className="mt-4 text-gray-600">The quote you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/quotes">
            <Button className="mt-6">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Quotes
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  // Get line items from either lineItems or QuoteLine and normalize the data structure
  const rawLineItems = quote.lineItems || quote.QuoteLine || []
  console.log('🔍 [QUOTE UI] Raw line items:', {
    count: rawLineItems.length,
    items: rawLineItems
  })
  
  // Filter out invalid line items (no product, no price, etc)
  const validLineItems = rawLineItems.filter((item: any) => {
    // Must have at least a product name or product ID
    const hasProduct = item.productName || item.product?.name || item.productId
    // Must have a valid unit price
    const hasPrice = item.unitPrice && item.unitPrice > 0
    // Must have valid quantity
    const hasQuantity = item.quantity && item.quantity > 0
    
    return hasProduct && hasPrice && hasQuantity
  })
  
  const lineItems = validLineItems.map((item: any) => ({
    id: item.id,
    productName: item.productName || item.product?.name || 'Unknown Product',
    description: item.lineDescription || item.description || '',
    quantity: item.quantity || item.orderQty || 0,
    unitPrice: item.unitPrice || 0,
    discountPct: item.discountPct || 0,
    lineTotal: item.lineTotal || item.extendedPrice || 0
  }))
  
  console.log('🔍 [QUOTE UI] Normalized line items:', {
    count: lineItems.length,
    filteredOut: rawLineItems.length - validLineItems.length,
    items: lineItems
  })
  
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
                <List className="h-4 w-4 inline mr-2" />
                Related
              </button>
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'details' && (
              <>
            {/* Quote Information */}
            <Card>
              <CardHeader>
                <CardTitle>Quote Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Quote Number</label>
                    <p className="text-sm text-gray-900 font-mono">{quote.number}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Quote Name</label>
                    <p className="text-sm text-gray-900">{quote.description || 'Unnamed Quote'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <p className="text-sm text-gray-900">{quote.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Order Type</label>
                    <p className="text-sm text-gray-900">{quote.orderType || 'QT'}</p>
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
                  <div>
                    <label className="text-sm font-medium text-gray-500">Ship Via</label>
                    <p className="text-sm text-gray-900">{quote.shipVia || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Created</label>
                    <p className="text-sm text-gray-900">{new Date(quote.createdAt).toLocaleDateString()}</p>
                  </div>
                  {quote.Opportunity?.Account?.customerIdAcu && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Customer ID</label>
                      <p className="text-sm text-gray-900 font-mono">{quote.Opportunity.Account.customerIdAcu}</p>
                    </div>
                  )}
                </div>
                {quote.description && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Description</label>
                    <p className="text-sm text-gray-900">{quote.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Billing Information */}
            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Company</label>
                    <p className="text-sm text-gray-900">{quote.billTo?.company || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Contact</label>
                    <p className="text-sm text-gray-900">{quote.billTo?.contact || 'N/A'}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Street Address</label>
                      <p className="text-sm text-gray-900">{quote.billTo?.street || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">City</label>
                      <p className="text-sm text-gray-900">{quote.billTo?.city || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">State</label>
                      <p className="text-sm text-gray-900">{quote.billTo?.state || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">ZIP Code</label>
                      <p className="text-sm text-gray-900">{quote.billTo?.zipCode || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Country</label>
                      <p className="text-sm text-gray-900">{quote.billTo?.country || 'N/A'}</p>
                    </div>
                  </div>
                  {quote.billTo?.address && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Full Address</label>
                      <p className="text-sm text-gray-900 whitespace-pre-line">{quote.billTo.address}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Company</label>
                    <p className="text-sm text-gray-900">{quote.shipTo?.company || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Contact</label>
                    <p className="text-sm text-gray-900">{quote.shipTo?.contact || 'N/A'}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Street Address</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.street || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">City</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.city || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">State</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.state || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">ZIP Code</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.zipCode || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Country</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.country || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Ship Via</label>
                      <p className="text-sm text-gray-900">{quote.shipTo?.shipVia || quote.shipVia || 'N/A'}</p>
                    </div>
                  </div>
                  {quote.shipTo?.address && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Full Address</label>
                      <p className="text-sm text-gray-900 whitespace-pre-line">{quote.shipTo.address}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Opportunity Information */}
            {quote.Opportunity && (
              <Card>
                <CardHeader>
                  <CardTitle>Related Opportunity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Opportunity Name</label>
                      {quote.Opportunity?.id ? (
                        <Link 
                          href={`/opportunities/${quote.Opportunity.id}`}
                          className="text-sm text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                        >
                          <Target className="h-4 w-4" />
                          {quote.Opportunity.name}
                        </Link>
                      ) : (
                        <p className="text-sm text-gray-900">{quote.Opportunity?.name || 'No opportunity linked'}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500">Stage</label>
                        <p className="text-sm text-gray-900">{quote.Opportunity.stage}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500">Amount</label>
                        <p className="text-sm text-gray-900">${quote.Opportunity.amount.toFixed(2)}</p>
                      </div>
                    </div>
                    {quote.Opportunity.Account && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Account</label>
                        <p className="text-sm text-gray-900">{quote.Opportunity.Account.name} ({quote.Opportunity.Account.type})</p>
                        {quote.Opportunity.Account.customerIdAcu && (
                          <p className="text-sm text-gray-600 font-mono mt-1">Customer ID: {quote.Opportunity.Account.customerIdAcu}</p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
              </>
            )}

            {activeTab === 'related' && (
              <>
            {/* Line Items */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Line Items</CardTitle>
                  <div className="flex gap-2">
                    {lineItems.length > 0 && (
                      <Button 
                        onClick={() => setShowEditProductsModal(true)}
                        variant="outline"
                        size="sm"
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit Products
                      </Button>
                    )}
                    <Button 
                      onClick={() => setShowAddProductModal(true)}
                      variant="outline"
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Products
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {lineItems.length > 0 ? (
                    lineItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4 relative group">
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteLineItem(item.id)}
                            className="h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex justify-between items-start mb-2 pr-8">
                          <div className="flex-1">
                            <h4 className="font-medium">{item.productName}</h4>
                            <p className="text-sm text-gray-600">{item.description || 'No description'}</p>
                          </div>
                          <div className="text-right ml-4">
                            <p className="font-medium">${item.lineTotal.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm text-gray-600 mt-2">
                          <div>Qty: {item.quantity}</div>
                          <div>Price: ${item.unitPrice.toFixed(2)}</div>
                          <div>Discount: {item.discountPct}%</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No line items found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
              </>
            )}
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

            {/* Quote Details */}
            <Card>
              <CardHeader>
                <CardTitle>Quote Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Quote ID:</span>
                    <span className="text-sm font-mono">{quote.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Amount:</span>
                    <span className="text-sm">${quote.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Created:</span>
                    <span className="text-sm">{new Date(quote.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Last Updated:</span>
                    <span className="text-sm">{new Date(quote.updatedAt).toLocaleDateString()}</span>
                  </div>
                  {quote.acumaticaQuoteId && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Acumatica ID:</span>
                      <span className="text-sm font-mono">{quote.acumaticaQuoteId}</span>
                    </div>
                  )}
                  {quote.Opportunity?.Account?.customerIdAcu && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">Customer ID:</span>
                      <span className="text-sm font-mono">{quote.Opportunity.Account.customerIdAcu}</span>
                    </div>
                  )}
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
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={handleSync}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sync to Acumatica
                </Button>
                <SyncStatus quoteId={quote.id} />
              </CardContent>
            </Card>

            {/* Sync Status */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Acumatica Sync Status</CardTitle>
                  <ManualSyncButton
                    quoteId={quote.id}
                    quoteNumber={quote.number}
                    variant="outline"
                    size="sm"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <SyncStatusIndicator
                  quoteId={quote.id}
                  initialSyncStatus={quote.syncStatus}
                  initialAcumaticaId={quote.acumaticaQuoteId}
                  initialSyncError={quote.lastSyncError}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Product Modal */}
        {showAddProductModal && (
          <AddProductModal
            isOpen={showAddProductModal}
            onClose={() => setShowAddProductModal(false)}
            quoteId={params.id}
            onSuccess={() => {
              setShowAddProductModal(false)
              fetchQuote() // Refresh the quote
            }}
          />
        )}

        {/* Edit Products Modal */}
        {showEditProductsModal && quote && (
          <EditProductsModal
            isOpen={showEditProductsModal}
            onClose={() => setShowEditProductsModal(false)}
            quoteId={params.id}
            lineItems={lineItems}
            onSuccess={() => {
              setShowEditProductsModal(false)
              fetchQuote() // Refresh the quote
            }}
          />
        )}
      </div>
    </div>
  )
}

// Product interface
interface Product {
  id: string
  name: string
  sku: string
  family?: string
  active: boolean
  standardPrice: number
  brand: string
  description?: string
}

// Add Product Modal Component
interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
  quoteId: string
  onSuccess?: () => void
}

function AddProductModal({ isOpen, onClose, quoteId, onSuccess }: AddProductModalProps) {
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [step, setStep] = useState<'select' | 'edit'>('select')
  const [editLineItems, setEditLineItems] = useState<any[]>([])

  // Fetch products when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchProducts()
    }
  }, [isOpen])

  // Filter products based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts(products)
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.family && product.family.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      setFilteredProducts(filtered)
    }
  }, [searchTerm, products])

  const fetchProducts = async () => {
    try {
      setLoadingProducts(true)
      const response = await fetch('/api/products?active=true')
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products || [])
        setFilteredProducts(data.products || [])
      } else {
        console.error('Failed to fetch products')
        setProducts([])
        setFilteredProducts([])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      setProducts([])
      setFilteredProducts([])
    } finally {
      setLoadingProducts(false)
    }
  }

  const handleProductToggle = (productId: string) => {
    const newSelected = new Set(selectedProducts)
    if (newSelected.has(productId)) {
      newSelected.delete(productId)
    } else {
      newSelected.add(productId)
    }
    setSelectedProducts(newSelected)
  }

  const handleNext = () => {
    if (selectedProducts.size === 0) {
      showErrorAlert('Please select at least one product')
      return
    }

    // Convert selected products to editable line items
    const editableItems = Array.from(selectedProducts).map(productId => {
      const product = products.find(p => p.id === productId)
      if (!product) return null

      return {
        id: Date.now() + Math.random().toString(),
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        description: product.family || product.description || '',
        quantity: 1,
        unitPrice: product.standardPrice,
        discountPct: 0,
        lineTotal: product.standardPrice
      }
    }).filter(Boolean)

    setEditLineItems(editableItems)
    setStep('edit')
  }

  const handleUpdateLineItem = (id: string, field: string, value: any) => {
    setEditLineItems(items => items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value }
        // Recalculate line total when quantity, unit price, or discount changes
        if (field === 'quantity' || field === 'unitPrice' || field === 'discountPct') {
          const quantity = field === 'quantity' ? value : item.quantity
          const unitPrice = field === 'unitPrice' ? value : item.unitPrice
          const discountPct = field === 'discountPct' ? value : item.discountPct
          updated.lineTotal = quantity * unitPrice * (1 - discountPct / 100)
        }
        return updated
      }
      return item
    }))
  }

  const handleSave = async () => {
    setLoading(true)

    try {
      // Step 1: Add each line item to Supabase database
      const promises = editLineItems.map(item => {
        return fetch(`/api/quotes-supabase/${quoteId}/lines`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId: item.productId,
            productName: item.productName, // Add product name for fallback
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discountPct: item.discountPct,
            brand: 'APU', // Use APU as default brand (valid enum value)
            description: item.description,
            inventoryId: item.productSku,
            taxCategory: 'TAXABLE',
            uom: 'EA',
            orderQty: item.quantity
          }),
        })
      })

      const responses = await Promise.all(promises)
      
      // Check for errors
      const errorDetails = await Promise.all(
        responses.map(async (r, index) => {
          if (!r.ok) {
            const errorData = await r.json().catch(() => ({}))
            console.error(`Error adding line item ${index + 1}:`, errorData)
            return errorData
          }
          return null
        })
      )

      const errors = errorDetails.filter(Boolean)

      if (errors.length === 0) {
        console.log('✅ [QUOTE LINE] All line items added to database successfully')
        
        // Step 2: Sync line items to Acumatica
        try {
          console.log('🔄 [QUOTE LINE] Starting Acumatica sync for line items...')
          
          const syncResponse = await fetch(`/api/quotes/${quoteId}/sync-lines`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              lineItems: editLineItems.map(item => ({
                id: item.id,
                productName: item.productName,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                discountPct: item.discountPct,
                lineTotal: item.lineTotal,
                productSku: item.productSku,
                inventoryId: item.productSku,
                uom: 'EA', // Units of measure
                note: `Added via CRM - ${item.productName}`,
                branch: 'PU', // Changed from 'West' to 'PU'
                commissionable: true,
                salespersonId: 'CMC-BM',
                customerOrderNbr: `PO-${quoteId}`,
                shipToLocation: 'CA',
                taxZone: 'AVALARA', // Changed from 'CA-TAX' to 'AVALARA'
                manualPrice: true
              }))
            }),
          })

          const syncResult = await syncResponse.json()

          if (syncResult.success) {
            showSuccessAlert(`Successfully added ${editLineItems.length} product(s) and synced to Acumatica! Quote: ${syncResult.acumaticaQuoteId}`)
            console.log('✅ [QUOTE LINE] Acumatica sync successful:', syncResult)
          } else {
            showErrorAlert(`Products added to database but Acumatica sync failed: ${syncResult.error}`)
            console.error('❌ [QUOTE LINE] Acumatica sync failed:', syncResult)
          }
        } catch (syncError) {
          console.error('❌ [QUOTE LINE] Acumatica sync error:', syncError)
          showErrorAlert(`Products added to database but Acumatica sync failed: ${syncError instanceof Error ? syncError.message : 'Unknown error'}`)
        }

        // Reset state
        setSelectedProducts(new Set())
        setEditLineItems([])
        setStep('select')
        onSuccess?.()
      } else {
        console.error('❌ [QUOTE LINE] Some line items failed to add:', errors)
        const firstError = errors[0]
        const errorMessage = firstError?.error || firstError?.details || 'Unknown error'
        showErrorAlert(`Failed to add ${errors.length} of ${editLineItems.length} products: ${errorMessage}`)
      }
    } catch (error) {
      console.error('Error adding products:', error)
      showErrorAlert(`An error occurred while adding the products: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    setStep('select')
    setEditLineItems([])
  }

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStep('select')
      setSelectedProducts(new Set())
      setEditLineItems([])
      setSearchTerm('')
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {step === 'select' ? 'Select Products' : 'Edit Selected Quote Line Items'}
              </h2>
              <p className="text-gray-600">
                {step === 'select' 
                  ? 'Search and select products to add to this quote' 
                  : 'Update details for the selected products'
                }
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Search Bar - Only show in select step */}
          {step === 'select' && (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Search Products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Selected Count */}
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700">
                  Show Selected ({selectedProducts.size})
                </p>
              </div>
            </>
          )}
        </div>

        {/* Content based on step */}
        <div className="flex-1 overflow-auto p-6">
          {step === 'edit' ? (
            /* Edit Line Items Form */
            <div className="space-y-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-sm w-16">#</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">*Product</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">Line Item Description</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">*Sales Price</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">*Quantity</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">Discount (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {editLineItems.map((item, index) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">{index + 1}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Input
                            value={item.productName}
                            readOnly
                            className="border-blue-600 text-blue-600 bg-blue-50"
                          />
                          <div className="text-gray-400 cursor-not-allowed">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          value={item.description}
                          onChange={(e) => handleUpdateLineItem(item.id, 'description', e.target.value)}
                          placeholder="Enter description"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handleUpdateLineItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          required
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleUpdateLineItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                          min="1"
                          required
                        />
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          type="number"
                          value={item.discountPct}
                          onChange={(e) => handleUpdateLineItem(item.id, 'discountPct', parseFloat(e.target.value) || 0)}
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              {loadingProducts ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-4 text-gray-600">Loading products...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No products found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-sm">Select</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">Product Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">Product Code</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">List</th>
                    <th className="text-left py-3 px-4 font-semibold text-sm">Product Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleProductToggle(product.id)}
                    >
                      <td className="py-3 px-4">
                        <Checkbox
                          checked={selectedProducts.has(product.id)}
                          onCheckedChange={() => handleProductToggle(product.id)}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-blue-600 font-medium">{product.name}</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{product.sku}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">
                        ${product.standardPrice.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {product.family || product.description || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
              )}
            </>
          )}
        </div>

        {/* Footer with Actions */}
        <div className="p-6 border-t flex justify-between items-center">
          {step === 'select' ? (
            <>
              <p className="text-sm text-gray-600">
                {selectedProducts.size} product{selectedProducts.size !== 1 ? 's' : ''} selected
              </p>
              <div className="flex space-x-4">
                <Button variant="outline" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                <Button onClick={handleNext} disabled={loading || selectedProducts.size === 0}>
                  Next
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="text-sm text-gray-600">
                {editLineItems.length} line item{editLineItems.length !== 1 ? 's' : ''} ready to add
              </div>
              <div className="flex space-x-4">
                <Button variant="outline" onClick={handleBack} disabled={loading}>
                  Back
                </Button>
                <Button variant="outline" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Edit Products Modal Component
interface EditProductsModalProps {
  isOpen: boolean
  onClose: () => void
  quoteId: string
  lineItems: any[]
  onSuccess?: () => void
}

function EditProductsModal({ isOpen, onClose, quoteId, lineItems: initialLineItems, onSuccess }: EditProductsModalProps) {
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [loading, setLoading] = useState(false)
  const [editedLineItems, setEditedLineItems] = useState<any[]>(initialLineItems)

  useEffect(() => {
    setEditedLineItems(initialLineItems)
  }, [initialLineItems])

  const handleUpdateLineItem = (id: string, field: string, value: any) => {
    setEditedLineItems(items => items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value }
        if (field === 'quantity' || field === 'unitPrice' || field === 'discountPct') {
          const quantity = field === 'quantity' ? parseFloat(value) || 0 : item.quantity
          const unitPrice = field === 'unitPrice' ? parseFloat(value) || 0 : item.unitPrice
          const discountPct = field === 'discountPct' ? parseFloat(value) || 0 : item.discountPct
          updated.lineTotal = quantity * unitPrice * (1 - discountPct / 100)
        }
        return updated
      }
      return item
    }))
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const promises = editedLineItems.map(item => {
        const updateData: any = {
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPct: item.discountPct,
          lineTotal: item.lineTotal
        }
        
        if (item.description || item.lineDescription) updateData.lineDescription = item.description || item.lineDescription
        
        return fetch(`/api/quotes-supabase/${quoteId}/lines/${item.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData),
        })
      })

      const responses = await Promise.all(promises)
      const errorDetails = await Promise.all(
        responses.map(async (r, index) => {
          if (!r.ok) {
            const errorData = await r.json().catch(() => ({}))
            console.error(`Error updating line item ${index + 1}:`, errorData)
            return errorData
          }
          return null
        })
      )

      const errors = errorDetails.filter(Boolean)

      if (errors.length === 0) {
        showSuccessAlert(`Successfully updated ${editedLineItems.length} product(s)!`)
        setEditedLineItems(initialLineItems)
        onSuccess?.()
      } else {
        console.error('❌ [QUOTE LINE] Some line items failed to update:', errors)
        const firstError = errors[0]
        const errorMessage = firstError?.error || firstError?.details || 'Unknown error'
        showErrorAlert(`Failed to update ${errors.length} of ${editedLineItems.length} products: ${errorMessage}`)
      }
    } catch (error) {
      console.error('Error updating products:', error)
      showErrorAlert(`An error occurred while updating the products: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-start">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Edit All Quote Line Items</h2>
            <p className="text-gray-600 mt-1">
              Update product details, quantities, prices, and discounts for all line items in this quote.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">#</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">*Product</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">Line Item Description</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">*Sales Price</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">*Quantity</th>
                  <th className="p-3 text-left text-sm font-semibold text-gray-700">Discount (Percentage)</th>
                </tr>
              </thead>
              <tbody>
                {editedLineItems.map((item, index) => (
                  <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="p-3 text-center">{index + 1}</td>
                    <td className="p-3">
                      <span className="text-blue-600 hover:underline cursor-pointer">
                        {item.productName || item.product?.name || 'Unknown Product'}
                      </span>
                    </td>
                    <td className="p-3">
                      <Input
                        value={item.description || item.lineDescription || ''}
                        onChange={(e) => handleUpdateLineItem(item.id, 'description', e.target.value)}
                        placeholder="Enter description"
                        className="w-full"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        type="number"
                        step="0.01"
                        value={item.unitPrice || 0}
                        onChange={(e) => handleUpdateLineItem(item.id, 'unitPrice', e.target.value)}
                        placeholder="0.00"
                        className="w-full"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        type="number"
                        step="0.01"
                        value={item.quantity || 1}
                        onChange={(e) => handleUpdateLineItem(item.id, 'quantity', e.target.value)}
                        placeholder="1.00"
                        className="w-full"
                      />
                    </td>
                    <td className="p-3">
                      <Input
                        type="number"
                        step="0.01"
                        value={item.discountPct || 0}
                        onChange={(e) => handleUpdateLineItem(item.id, 'discountPct', e.target.value)}
                        placeholder="0.00"
                        className="w-full"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end space-x-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}

