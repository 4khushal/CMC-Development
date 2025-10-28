'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface LineItem {
  id: string
  productName: string
  description: string
  quantity: number
  unitPrice: number
  discountPct: number
  lineTotal: number
}

// US States array
const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
]

interface Account {
  id: string
  name: string
  type: string
  primaryBrand: string
}

interface Opportunity {
  id: string
  name: string
  stage: string
  amount: number
  accountId: string
}

export default function NewQuotePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [loadingOpportunities, setLoadingOpportunities] = useState(false)
  const [lineItems, setLineItems] = useState<LineItem[]>([
    {
      id: '1',
      productName: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      discountPct: 0,
      lineTotal: 0
    }
  ])

  // Form state
  const [formData, setFormData] = useState({
    quoteName: '',
    accountId: '',
    opportunityId: '',
    terms: 'N30',
    expirationDate: '',
    billToCompany: '',
    billToAddress: '',
    billToContact: '',
    billToStreet: '',
    billToCity: '',
    billToState: '',
    billToZipCode: '',
    billToCountry: 'United States',
    shipToCompany: '',
    shipToAddress: '',
    shipToContact: '',
    shipToStreet: '',
    shipToCity: '',
    shipToState: '',
    shipToZipCode: '',
    shipToCountry: 'United States',
    shipVia: 'CRWLWDA',
    headerDiscountPct: 0,
    tax: 0,
    shipping: 0
  })

  // Load accounts on component mount
  useEffect(() => {
    const loadAccounts = async () => {
      setLoadingAccounts(true)
      try {
        const response = await fetch('/api/accounts-supabase')
        if (response.ok) {
          const data = await response.json()
          setAccounts(data.accounts || [])
        } else {
          console.error('Failed to load accounts from database')
          // Fallback to empty array if no accounts exist
          setAccounts([])
        }
      } catch (error) {
        console.error('Error loading accounts:', error)
        setAccounts([])
      } finally {
        setLoadingAccounts(false)
      }
    }
    loadAccounts()
  }, [])

  // Load opportunities when account is selected
  useEffect(() => {
    const loadOpportunities = async () => {
      if (!formData.accountId) {
        setOpportunities([])
        return
      }
      
      setLoadingOpportunities(true)
      try {
        const response = await fetch(`/api/opportunities-supabase?accountId=${formData.accountId}`)
        if (response.ok) {
          const data = await response.json()
          setOpportunities(data.opportunities || [])
        } else {
          console.error('Failed to load opportunities from database')
          setOpportunities([])
        }
      } catch (error) {
        console.error('Error loading opportunities:', error)
        setOpportunities([])
      } finally {
        setLoadingOpportunities(false)
      }
    }
    loadOpportunities()
  }, [formData.accountId])

  // Handle account selection
  const handleAccountChange = (accountId: string) => {
    setFormData({ ...formData, accountId, opportunityId: '' })
    setOpportunities([])
  }

  // Handle opportunity selection
  const handleOpportunityChange = (opportunityId: string) => {
    setFormData({ ...formData, opportunityId })
  }

  const addLineItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      productName: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      discountPct: 0,
      lineTotal: 0
    }
    setLineItems([...lineItems, newItem])
  }

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter(item => item.id !== id))
    }
  }

  const updateLineItem = (id: string, field: keyof LineItem, value: any) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value }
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

  const calculateSubtotal = () => {
    return lineItems.reduce((sum, item) => sum + item.lineTotal, 0)
  }

  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    const discount = (subtotal * formData.headerDiscountPct) / 100
    return subtotal - discount + formData.tax + formData.shipping
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const quoteData = {
        quoteName: formData.quoteName,
        accountId: formData.accountId,
        opportunityId: formData.opportunityId,
        amount: calculateTotal(),
        expirationDate: formData.expirationDate || null,
        terms: formData.terms,
        billTo: {
          company: formData.billToCompany,
          address: formData.billToAddress,
          contact: formData.billToContact,
          street: formData.billToStreet,
          city: formData.billToCity,
          state: formData.billToState,
          zipCode: formData.billToZipCode,
          country: formData.billToCountry
        },
        shipTo: {
          company: formData.shipToCompany,
          address: formData.shipToAddress,
          contact: formData.shipToContact,
          street: formData.shipToStreet,
          city: formData.shipToCity,
          state: formData.shipToState,
          zipCode: formData.shipToZipCode,
          country: formData.shipToCountry,
          shipVia: formData.shipVia
        },
        headerDiscountPct: formData.headerDiscountPct,
        tax: formData.tax,
        shipping: formData.shipping,
        lineItems: lineItems.map(item => ({
          productName: item.productName,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPct: item.discountPct,
          lineTotal: item.lineTotal
        }))
      }

      console.log('Creating quote with data:', quoteData)
      
      const response = await fetch('http://localhost:3000/api/quotes-supabase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quoteData),
        // Add timeout to prevent hanging
        signal: AbortSignal.timeout(30000) // 30 second timeout
      })

      console.log('Quote creation response status:', response.status)

      if (response.ok) {
        const result = await response.json()
        console.log('Quote created successfully:', result)
        router.push('/quotes')
      } else {
        const errorData = await response.json()
        console.error('API Error:', errorData)
        throw new Error(errorData.error || 'Failed to create quote')
      }
    } catch (error) {
      console.error('Error creating quote:', error)
      
      let errorMessage = 'Failed to create quote. Please try again.'
      
      if (error instanceof Error) {
        if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
          errorMessage = 'Request timed out. The quote may have been created but sync is still in progress. Please check the quotes list.'
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.'
        } else {
          errorMessage = `Error: ${error.message}`
        }
      }
      
      showErrorAlert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create New Quote</h1>
            <p className="text-gray-600">Create a new standalone quote</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Quote Details */}
          <Card>
            <CardHeader>
              <CardTitle>Quote Details</CardTitle>
              <CardDescription>Basic information for this quote</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quoteName">Quote Name *</Label>
                  <Input
                    id="quoteName"
                    value={formData.quoteName}
                    onChange={(e) => setFormData({...formData, quoteName: e.target.value})}
                    placeholder="Enter quote name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="terms">Terms</Label>
                  <Select value={formData.terms} onValueChange={(value) => setFormData({...formData, terms: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="N10">N10</SelectItem>
                      <SelectItem value="N15">N15</SelectItem>
                      <SelectItem value="N20">N20</SelectItem>
                      <SelectItem value="N30">N30</SelectItem>
                      <SelectItem value="N45">N45</SelectItem>
                      <SelectItem value="N60">N60</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Account and Opportunity Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="accountId">Account *</Label>
                  <Select 
                    value={formData.accountId} 
                    onValueChange={handleAccountChange}
                    disabled={loadingAccounts}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingAccounts ? "Loading accounts..." : "Select an account"} />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} ({account.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="opportunityId">Opportunity</Label>
                  <Select 
                    value={formData.opportunityId} 
                    onValueChange={handleOpportunityChange}
                    disabled={!formData.accountId || loadingOpportunities}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={
                        !formData.accountId 
                          ? "Select an account first" 
                          : loadingOpportunities 
                            ? "Loading opportunities..." 
                            : "Select an opportunity (optional)"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {opportunities.map((opportunity) => (
                        <SelectItem key={opportunity.id} value={opportunity.id}>
                          {opportunity.name} - ${opportunity.amount?.toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expirationDate">Expiration Date</Label>
                  <Input
                    id="expirationDate"
                    type="date"
                    value={formData.expirationDate}
                    onChange={(e) => setFormData({...formData, expirationDate: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="headerDiscountPct">Header Discount %</Label>
                  <Input
                    id="headerDiscountPct"
                    type="number"
                    value={formData.headerDiscountPct}
                    onChange={(e) => setFormData({...formData, headerDiscountPct: parseFloat(e.target.value) || 0})}
                    min="0"
                    max="100"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shipVia">Ship Via</Label>
                  <Select value={formData.shipVia} onValueChange={(value) => setFormData({...formData, shipVia: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select ship via" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CRWLWDA">CRWLWDA</SelectItem>
                      <SelectItem value="CRWOLWDA">CRWOLWDA</SelectItem>
                      <SelectItem value="DIRECT">DIRECT</SelectItem>
                      <SelectItem value="LOCAL">LOCAL</SelectItem>
                      <SelectItem value="FREIGHT">FREIGHT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Billing Information */}
          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
              <CardDescription>Bill to address and contact details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="billToCompany">Company</Label>
                  <Input
                    id="billToCompany"
                    value={formData.billToCompany}
                    onChange={(e) => setFormData({...formData, billToCompany: e.target.value})}
                    placeholder="Company name"
                  />
                </div>
                <div>
                  <Label htmlFor="billToContact">Contact</Label>
                  <Input
                    id="billToContact"
                    value={formData.billToContact}
                    onChange={(e) => setFormData({...formData, billToContact: e.target.value})}
                    placeholder="Contact person"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="billToAddress">Address (Legacy)</Label>
                <Textarea
                  id="billToAddress"
                  value={formData.billToAddress}
                  onChange={(e) => setFormData({...formData, billToAddress: e.target.value})}
                  placeholder="Billing address"
                  rows={3}
                />
              </div>
              
              {/* Billing Address Section */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-medium mb-4">Billing Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="billToStreet">Street Address</Label>
                    <Input
                      id="billToStreet"
                      value={formData.billToStreet}
                      onChange={(e) => setFormData({...formData, billToStreet: e.target.value})}
                      placeholder="123 Main Street"
                    />
                  </div>
                  <div>
                    <Label htmlFor="billToCity">City</Label>
                    <Input
                      id="billToCity"
                      value={formData.billToCity}
                      onChange={(e) => setFormData({...formData, billToCity: e.target.value})}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <Label htmlFor="billToState">State</Label>
                    <Select value={formData.billToState} onValueChange={(value) => setFormData({...formData, billToState: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map((state) => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="billToZipCode">Zip Code</Label>
                    <Input
                      id="billToZipCode"
                      value={formData.billToZipCode}
                      onChange={(e) => setFormData({...formData, billToZipCode: e.target.value})}
                      placeholder="12345"
                    />
                  </div>
                  <div>
                    <Label htmlFor="billToCountry">Country</Label>
                    <Select value={formData.billToCountry} onValueChange={(value) => setFormData({...formData, billToCountry: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="United States">United States</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Mexico">Mexico</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Information */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
              <CardDescription>Ship to address and contact details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shipToCompany">Company</Label>
                  <Input
                    id="shipToCompany"
                    value={formData.shipToCompany}
                    onChange={(e) => setFormData({...formData, shipToCompany: e.target.value})}
                    placeholder="Company name"
                  />
                </div>
                <div>
                  <Label htmlFor="shipToContact">Contact</Label>
                  <Input
                    id="shipToContact"
                    value={formData.shipToContact}
                    onChange={(e) => setFormData({...formData, shipToContact: e.target.value})}
                    placeholder="Contact person"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="shipToAddress">Address (Legacy)</Label>
                <Textarea
                  id="shipToAddress"
                  value={formData.shipToAddress}
                  onChange={(e) => setFormData({...formData, shipToAddress: e.target.value})}
                  placeholder="Shipping address"
                  rows={3}
                />
              </div>
              
              {/* Shipping Address Section */}
              <div className="border-t pt-4">
                <h4 className="text-lg font-medium mb-4">Shipping Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="shipToStreet">Street Address</Label>
                    <Input
                      id="shipToStreet"
                      value={formData.shipToStreet}
                      onChange={(e) => setFormData({...formData, shipToStreet: e.target.value})}
                      placeholder="123 Main Street"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipToCity">City</Label>
                    <Input
                      id="shipToCity"
                      value={formData.shipToCity}
                      onChange={(e) => setFormData({...formData, shipToCity: e.target.value})}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipToState">State</Label>
                    <Select value={formData.shipToState} onValueChange={(value) => setFormData({...formData, shipToState: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map((state) => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="shipToZipCode">Zip Code</Label>
                    <Input
                      id="shipToZipCode"
                      value={formData.shipToZipCode}
                      onChange={(e) => setFormData({...formData, shipToZipCode: e.target.value})}
                      placeholder="12345"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shipToCountry">Country</Label>
                    <Select value={formData.shipToCountry} onValueChange={(value) => setFormData({...formData, shipToCountry: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="United States">United States</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Mexico">Mexico</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              <div>
                <Label htmlFor="shipVia">Ship Via</Label>
                <Select value={formData.shipVia} onValueChange={(value) => setFormData({...formData, shipVia: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CRWLWDA">CRWLWDA</SelectItem>
                    <SelectItem value="CRWOLWDA">CRWOLWDA</SelectItem>
                    <SelectItem value="DIRECT">DIRECT</SelectItem>
                    <SelectItem value="FACTORY DIRECT">FACTORY DIRECT</SelectItem>
                    <SelectItem value="FREIGHT">FREIGHT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Line Items</CardTitle>
                  <CardDescription>Products and services for this quote</CardDescription>
                </div>
                <Button type="button" onClick={addLineItem} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {lineItems.map((item, index) => (
                <div key={item.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Line Item {index + 1}</h4>
                    {lineItems.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeLineItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Product Name</Label>
                      <Input
                        value={item.productName}
                        onChange={(e) => updateLineItem(item.id, 'productName', e.target.value)}
                        placeholder="Product name"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                        placeholder="Product description"
                      />
                    </div>
                    <div>
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateLineItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                    <div>
                      <Label>Unit Price</Label>
                      <Input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => updateLineItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <Label>Discount %</Label>
                      <Input
                        type="number"
                        value={item.discountPct}
                        onChange={(e) => updateLineItem(item.id, 'discountPct', parseFloat(e.target.value) || 0)}
                        min="0"
                        max="100"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <Label>Line Total</Label>
                      <Input
                        value={`$${item.lineTotal.toFixed(2)}`}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Financial Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Financial Summary</CardTitle>
              <CardDescription>Review the quote totals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tax">Tax Amount</Label>
                  <Input
                    id="tax"
                    type="number"
                    value={formData.tax}
                    onChange={(e) => setFormData({...formData, tax: parseFloat(e.target.value) || 0})}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label htmlFor="shipping">Shipping Amount</Label>
                  <Input
                    id="shipping"
                    type="number"
                    value={formData.shipping}
                    onChange={(e) => setFormData({...formData, shipping: parseFloat(e.target.value) || 0})}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total Amount:</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/quotes">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating Quote...' : 'Create Quote'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
