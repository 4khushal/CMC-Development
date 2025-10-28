'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Save, Loader2, Building2, MapPin, User, Calendar, DollarSign, Package, Settings, Plus, Trash2 } from 'lucide-react'
import { USStatesSelect } from '@/components/ui/us-states-select'

interface Account {
  id: string
  name: string
  customerIdAcu: string | null
  type: string
  acumaticaStatus: string
}

interface LineItem {
  id: string
  productName: string
  description: string
  quantity: number
  unitPrice: number
  discountPct: number
  lineTotal: number
}

interface QuoteFormData {
  // Basic Information
  quoteName: string
  description: string
  orderType: string
  status: string
  customerId: string
  accountId: string
  
  // Financial Information
  orderTotal: number
  subTotal: number
  tax: number
  shipping: number
  terms: string
  branch: string
  
  // Dates
  date: string
  requestedOn: string
  expirationDate: string
  closeDate: string
  
  // Shipping Information
  shipVia: string
  leadTime: string
  holdReason: string
  
  // Customer Order
  customerOrder: string
  externalRef: string
  
  // Billing Information
  billToCompany: string
  billToContact: string
  billToPhone: string
  billToEmail: string
  billToStreet: string
  billToAddress2: string
  billToCity: string
  billToState: string
  billToZipCode: string
  billToCountry: string
  
  // Shipping Information
  shipToCompany: string
  shipToContact: string
  shipToPhone: string
  shipToEmail: string
  shipToStreet: string
  shipToAddress2: string
  shipToCity: string
  shipToState: string
  shipToZipCode: string
  shipToCountry: string
  
  // Custom Attributes
  poNumber: string
  paymentEmail: string
  handEmail: boolean
  rsmConfirm: boolean
  dfaSent: boolean
  ccInfo: boolean
  drawRequestDate: string
}

const initialFormData: QuoteFormData = {
  quoteName: '',
  description: '',
  orderType: 'QT',
  status: 'DRAFT',
  customerId: '',
  accountId: '',
  orderTotal: 0,
  subTotal: 0,
  tax: 0,
  shipping: 0,
  terms: '5050',
  branch: 'PU',
  date: new Date().toISOString().split('T')[0],
  requestedOn: new Date().toISOString().split('T')[0],
  expirationDate: '',
  closeDate: '',
  shipVia: 'CCWOLWDA',
  leadTime: '8-9 Weeks',
  holdReason: 'Ready to Convert',
  customerOrder: '',
  externalRef: '',
  billToCompany: '',
  billToContact: '',
  billToPhone: '',
  billToEmail: '',
  billToStreet: '',
  billToAddress2: '',
  billToCity: '',
  billToState: '',
  billToZipCode: '',
  billToCountry: 'US',
  shipToCompany: '',
  shipToContact: '',
  shipToPhone: '',
  shipToEmail: '',
  shipToStreet: '',
  shipToAddress2: '',
  shipToCity: '',
  shipToState: '',
  shipToZipCode: '',
  shipToCountry: 'US',
  poNumber: '',
  paymentEmail: '',
  handEmail: false,
  rsmConfirm: false,
  dfaSent: false,
  ccInfo: false,
  drawRequestDate: ''
}

export default function CreateAdvancedQuotePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [formData, setFormData] = useState<QuoteFormData>(initialFormData)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [opportunityData, setOpportunityData] = useState<any>(null)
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

  useEffect(() => {
    fetchAccounts()
  }, [])

  // Handle opportunity data when creating quote from opportunity
  useEffect(() => {
    const opportunityId = searchParams.get('opportunityId')
    if (opportunityId) {
      fetchOpportunityData(opportunityId)
    }
  }, [searchParams])

  const fetchAccounts = async () => {
    try {
      const response = await fetch('/api/accounts-supabase')
      const data = await response.json()
      if (response.ok) {
        setAccounts(data.accounts || [])
      }
    } catch (error) {
      console.error('Error fetching accounts:', error)
    }
  }

  const fetchOpportunityData = async (opportunityId: string) => {
    try {
      const response = await fetch(`/api/opportunities-supabase/${opportunityId}`)
      const data = await response.json()
      if (response.ok && data.opportunity) {
        setOpportunityData(data.opportunity)
        
        // Auto-populate form with opportunity data
        setFormData(prev => ({
          ...prev,
          quoteName: `Quote for ${data.opportunity.name}`,
          description: `Quote for opportunity: ${data.opportunity.name}`,
          accountId: data.opportunity.accountId || '',
          customerId: data.opportunity.account?.customerIdAcu || '',
          orderTotal: data.opportunity.amount || 0,
          subTotal: data.opportunity.amount || 0,
          // Populate billing information from account
          billToCompany: data.opportunity.account?.name || '',
          billToContact: data.opportunity.primaryContact?.name || '',
          billToPhone: data.opportunity.account?.phone || '',
          billToEmail: data.opportunity.account?.email || '',
          billToStreet: data.opportunity.account?.billingAddress?.street || data.opportunity.account?.address || '',
          billToCity: data.opportunity.account?.billingAddress?.city || data.opportunity.account?.city || '',
          billToState: data.opportunity.account?.billingAddress?.state || data.opportunity.account?.state || '',
          billToZipCode: data.opportunity.account?.billingAddress?.zipCode || data.opportunity.account?.zipCode || '',
          billToCountry: data.opportunity.account?.billingAddress?.country || data.opportunity.account?.country || 'US',
          // Populate shipping information (same as billing for now)
          shipToCompany: data.opportunity.account?.name || '',
          shipToContact: data.opportunity.primaryContact?.name || '',
          shipToPhone: data.opportunity.account?.phone || '',
          shipToEmail: data.opportunity.account?.email || '',
          shipToStreet: data.opportunity.account?.shippingAddress?.street || data.opportunity.account?.address || '',
          shipToCity: data.opportunity.account?.shippingAddress?.city || data.opportunity.account?.city || '',
          shipToState: data.opportunity.account?.shippingAddress?.state || data.opportunity.account?.state || '',
          shipToZipCode: data.opportunity.account?.shippingAddress?.zipCode || data.opportunity.account?.zipCode || '',
          shipToCountry: data.opportunity.account?.shippingAddress?.country || data.opportunity.account?.country || 'US'
        }))
      }
    } catch (error) {
      console.error('Error fetching opportunity data:', error)
    }
  }

  const handleChange = (field: keyof QuoteFormData, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAccountChange = (accountId: string) => {
    const selectedAccount = accounts.find(acc => acc.id === accountId)
    if (selectedAccount) {
      setFormData(prev => ({
        ...prev,
        accountId: selectedAccount.id,
        customerId: selectedAccount.customerIdAcu || '',
        billToCompany: selectedAccount.name,
        billToCountry: 'US'
      }))
    }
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
    return subtotal + formData.tax + formData.shipping
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const quoteData = {
        quoteName: formData.quoteName,
        description: formData.description,
        orderType: formData.orderType,
        status: formData.status,
        customerId: formData.customerId,
        accountId: formData.accountId,
        amount: calculateTotal(),
        subTotal: calculateSubtotal(),
        tax: formData.tax,
        shipping: formData.shipping,
        terms: formData.terms,
        branch: formData.branch,
        date: formData.date,
        requestedOn: formData.requestedOn,
        expirationDate: formData.expirationDate,
        closeDate: formData.closeDate,
        shipVia: formData.shipVia,
        leadTime: formData.leadTime,
        holdReason: formData.holdReason,
        customerOrder: formData.customerOrder,
        externalRef: formData.externalRef,
        billTo: {
          company: formData.billToCompany,
          contact: formData.billToContact,
          phone: formData.billToPhone,
          email: formData.billToEmail,
          street: formData.billToStreet,
          address2: formData.billToAddress2,
          city: formData.billToCity,
          state: formData.billToState,
          zipCode: formData.billToZipCode,
          country: formData.billToCountry
        },
        shipTo: {
          company: formData.shipToCompany,
          contact: formData.shipToContact,
          phone: formData.shipToPhone,
          email: formData.shipToEmail,
          street: formData.shipToStreet,
          address2: formData.shipToAddress2,
          city: formData.shipToCity,
          state: formData.shipToState,
          zipCode: formData.shipToZipCode,
          country: formData.shipToCountry,
          shipVia: formData.shipVia
        },
        customAttributes: {
          poNumber: formData.poNumber,
          paymentEmail: formData.paymentEmail,
          handEmail: formData.handEmail,
          rsmConfirm: formData.rsmConfirm,
          dfaSent: formData.dfaSent,
          ccInfo: formData.ccInfo,
          drawRequestDate: formData.drawRequestDate,
          closeDate: formData.closeDate
        },
        lineItems: lineItems.map(item => ({
          productName: item.productName,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discountPct: item.discountPct,
          lineTotal: item.lineTotal
        }))
      }

      console.log('Creating advanced quote with data:', quoteData)
      
      const response = await fetch('/api/quotes-supabase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quoteData)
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
        if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.'
        } else {
          errorMessage = `Error: ${error.message}`
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <h1 className="text-3xl font-bold text-gray-900">Create Advanced Quote</h1>
            <p className="text-gray-600">Create a comprehensive quote with full Acumatica integration</p>
            {opportunityData && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  <strong>Creating quote for opportunity:</strong> {opportunityData.name}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Account and billing information has been pre-filled from the opportunity data.
                </p>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Basic Information */}
            <div className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Building2 className="h-5 w-5" />
                    <span>Basic Information</span>
                  </CardTitle>
                  <CardDescription>Essential quote details and customer information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="quoteName">Quote Name *</Label>
                    <Input
                      id="quoteName"
                      value={formData.quoteName}
                      onChange={(e) => handleChange('quoteName', e.target.value)}
                      required
                      placeholder="Enter quote name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Quote description"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="orderType">Order Type</Label>
                      <Select value={formData.orderType} onValueChange={(value) => handleChange('orderType', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="QT">Quote (QT)</SelectItem>
                          <SelectItem value="SO">Sales Order (SO)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DRAFT">Draft</SelectItem>
                          <SelectItem value="Closed Won">Closed Won</SelectItem>
                          <SelectItem value="Closed Lost">Closed Lost</SelectItem>
                          <SelectItem value="On Hold">On Hold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="accountId">Account *</Label>
                    <Select value={formData.accountId} onValueChange={handleAccountChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            <div className="flex items-center space-x-2">
                              <span>{account.name}</span>
                              {account.customerIdAcu && (
                                <Badge variant="secondary" className="text-xs">
                                  {account.customerIdAcu}
                                </Badge>
                              )}
                              <Badge variant={account.acumaticaStatus === 'SYNCED' ? 'default' : 'secondary'}>
                                {account.acumaticaStatus}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="customerId">Customer ID (Acumatica)</Label>
                    <Input
                      id="customerId"
                      value={formData.customerId}
                      onChange={(e) => handleChange('customerId', e.target.value)}
                      placeholder="Auto-filled from account"
                      readOnly
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Financial Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5" />
                    <span>Financial Information</span>
                  </CardTitle>
                  <CardDescription>Pricing, terms, and financial details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="subTotal">Subtotal</Label>
                      <Input
                        id="subTotal"
                        type="number"
                        step="0.01"
                        value={calculateSubtotal()}
                        readOnly
                        className="bg-gray-50"
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <Label htmlFor="tax">Tax</Label>
                      <Input
                        id="tax"
                        type="number"
                        step="0.01"
                        value={formData.tax}
                        onChange={(e) => handleChange('tax', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shipping">Shipping</Label>
                      <Input
                        id="shipping"
                        type="number"
                        step="0.01"
                        value={formData.shipping}
                        onChange={(e) => handleChange('shipping', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                      />
                    </div>

                    <div>
                      <Label htmlFor="orderTotal">Total</Label>
                      <Input
                        id="orderTotal"
                        type="number"
                        step="0.01"
                        value={calculateTotal()}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="terms">Terms</Label>
                      <Select value={formData.terms} onValueChange={(value) => handleChange('terms', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5050">50/50</SelectItem>
                          <SelectItem value="N30">Net 30</SelectItem>
                          <SelectItem value="N60">Net 60</SelectItem>
                          <SelectItem value="PREPAY">Prepay</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="branch">Branch</Label>
                      <Select value={formData.branch} onValueChange={(value) => handleChange('branch', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PU">PU</SelectItem>
                          <SelectItem value="APU">APU</SelectItem>
                          <SelectItem value="SBS">SBS</SelectItem>
                          <SelectItem value="WB">WB</SelectItem>
                          <SelectItem value="SY">SY</SelectItem>
                          <SelectItem value="HL">HL</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dates */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5" />
                    <span>Important Dates</span>
                  </CardTitle>
                  <CardDescription>Key dates for the quote</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="date">Quote Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleChange('date', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="requestedOn">Requested On</Label>
                    <Input
                      id="requestedOn"
                      type="date"
                      value={formData.requestedOn}
                      onChange={(e) => handleChange('requestedOn', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="expirationDate">Expiration Date</Label>
                    <Input
                      id="expirationDate"
                      type="date"
                      value={formData.expirationDate}
                      onChange={(e) => handleChange('expirationDate', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="closeDate">Close Date</Label>
                    <Input
                      id="closeDate"
                      type="date"
                      value={formData.closeDate}
                      onChange={(e) => handleChange('closeDate', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Middle Column - Addresses */}
            <div className="space-y-6">
              {/* Billing Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5" />
                    <span>Billing Address</span>
                  </CardTitle>
                  <CardDescription>Billing contact and address information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="billToCompany">Company Name</Label>
                    <Input
                      id="billToCompany"
                      value={formData.billToCompany}
                      onChange={(e) => handleChange('billToCompany', e.target.value)}
                      placeholder="Company name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="billToContact">Contact Person</Label>
                    <Input
                      id="billToContact"
                      value={formData.billToContact}
                      onChange={(e) => handleChange('billToContact', e.target.value)}
                      placeholder="Contact person name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billToPhone">Phone</Label>
                      <Input
                        id="billToPhone"
                        value={formData.billToPhone}
                        onChange={(e) => handleChange('billToPhone', e.target.value)}
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <Label htmlFor="billToEmail">Email</Label>
                      <Input
                        id="billToEmail"
                        type="email"
                        value={formData.billToEmail}
                        onChange={(e) => handleChange('billToEmail', e.target.value)}
                        placeholder="Email address"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="billToStreet">Street Address</Label>
                    <Input
                      id="billToStreet"
                      value={formData.billToStreet}
                      onChange={(e) => handleChange('billToStreet', e.target.value)}
                      placeholder="Street address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="billToAddress2">Address Line 2</Label>
                    <Input
                      id="billToAddress2"
                      value={formData.billToAddress2}
                      onChange={(e) => handleChange('billToAddress2', e.target.value)}
                      placeholder="Apartment, suite, etc."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billToCity">City</Label>
                      <Input
                        id="billToCity"
                        value={formData.billToCity}
                        onChange={(e) => handleChange('billToCity', e.target.value)}
                        placeholder="City"
                      />
                    </div>

                    <div>
                      <Label htmlFor="billToState">State/Province</Label>
                      <USStatesSelect
                        value={formData.billToState}
                        onValueChange={(value) => handleChange('billToState', value)}
                        placeholder="Select state"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billToZipCode">ZIP/Postal Code</Label>
                      <Input
                        id="billToZipCode"
                        value={formData.billToZipCode}
                        onChange={(e) => handleChange('billToZipCode', e.target.value)}
                        placeholder="ZIP code"
                      />
                    </div>

                    <div>
                      <Label htmlFor="billToCountry">Country</Label>
                      <Select value={formData.billToCountry} onValueChange={(value) => handleChange('billToCountry', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="US">United States</SelectItem>
                          <SelectItem value="CA">Canada</SelectItem>
                          <SelectItem value="MX">Mexico</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Shipping Address</span>
                  </CardTitle>
                  <CardDescription>Shipping contact and address information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="shipToCompany">Company Name</Label>
                    <Input
                      id="shipToCompany"
                      value={formData.shipToCompany}
                      onChange={(e) => handleChange('shipToCompany', e.target.value)}
                      placeholder="Company name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shipToContact">Contact Person</Label>
                    <Input
                      id="shipToContact"
                      value={formData.shipToContact}
                      onChange={(e) => handleChange('shipToContact', e.target.value)}
                      placeholder="Contact person name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shipToPhone">Phone</Label>
                      <Input
                        id="shipToPhone"
                        value={formData.shipToPhone}
                        onChange={(e) => handleChange('shipToPhone', e.target.value)}
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <Label htmlFor="shipToEmail">Email</Label>
                      <Input
                        id="shipToEmail"
                        type="email"
                        value={formData.shipToEmail}
                        onChange={(e) => handleChange('shipToEmail', e.target.value)}
                        placeholder="Email address"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="shipToStreet">Street Address</Label>
                    <Input
                      id="shipToStreet"
                      value={formData.shipToStreet}
                      onChange={(e) => handleChange('shipToStreet', e.target.value)}
                      placeholder="Street address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shipToAddress2">Address Line 2</Label>
                    <Input
                      id="shipToAddress2"
                      value={formData.shipToAddress2}
                      onChange={(e) => handleChange('shipToAddress2', e.target.value)}
                      placeholder="Apartment, suite, etc."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shipToCity">City</Label>
                      <Input
                        id="shipToCity"
                        value={formData.shipToCity}
                        onChange={(e) => handleChange('shipToCity', e.target.value)}
                        placeholder="City"
                      />
                    </div>

                    <div>
                      <Label htmlFor="shipToState">State/Province</Label>
                      <USStatesSelect
                        value={formData.shipToState}
                        onValueChange={(value) => handleChange('shipToState', value)}
                        placeholder="Select state"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="shipToZipCode">ZIP/Postal Code</Label>
                      <Input
                        id="shipToZipCode"
                        value={formData.shipToZipCode}
                        onChange={(e) => handleChange('shipToZipCode', e.target.value)}
                        placeholder="ZIP code"
                      />
                    </div>

                    <div>
                      <Label htmlFor="shipToCountry">Country</Label>
                      <Select value={formData.shipToCountry} onValueChange={(value) => handleChange('shipToCountry', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="US">United States</SelectItem>
                          <SelectItem value="CA">Canada</SelectItem>
                          <SelectItem value="MX">Mexico</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Shipping & Custom Attributes */}
            <div className="space-y-6">
              {/* Shipping Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Shipping Information</span>
                  </CardTitle>
                  <CardDescription>Shipping method and timing details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="shipVia">Ship Via</Label>
                    <Select value={formData.shipVia} onValueChange={(value) => handleChange('shipVia', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CCWOLWDA">CCWOLWDA</SelectItem>
                        <SelectItem value="GROUND">Ground</SelectItem>
                        <SelectItem value="AIR">Air</SelectItem>
                        <SelectItem value="EXPRESS">Express</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="leadTime">Lead Time</Label>
                    <Select value={formData.leadTime} onValueChange={(value) => handleChange('leadTime', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-2 Weeks">1-2 Weeks</SelectItem>
                        <SelectItem value="2-4 Weeks">2-4 Weeks</SelectItem>
                        <SelectItem value="4-6 Weeks">4-6 Weeks</SelectItem>
                        <SelectItem value="6-8 Weeks">6-8 Weeks</SelectItem>
                        <SelectItem value="8-9 Weeks">8-9 Weeks</SelectItem>
                        <SelectItem value="10-12 Weeks">10-12 Weeks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="holdReason">Hold Reason</Label>
                    <Select value={formData.holdReason} onValueChange={(value) => handleChange('holdReason', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Ready to Convert">Ready to Convert</SelectItem>
                        <SelectItem value="Pending Approval">Pending Approval</SelectItem>
                        <SelectItem value="Credit Check">Credit Check</SelectItem>
                        <SelectItem value="Custom Pricing">Custom Pricing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Order Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Order Information</span>
                  </CardTitle>
                  <CardDescription>Customer order and reference details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="customerOrder">Customer Order (PO Number)</Label>
                    <Input
                      id="customerOrder"
                      value={formData.customerOrder}
                      onChange={(e) => handleChange('customerOrder', e.target.value)}
                      placeholder="PO number"
                    />
                  </div>

                  <div>
                    <Label htmlFor="externalRef">External Reference</Label>
                    <Input
                      id="externalRef"
                      value={formData.externalRef}
                      onChange={(e) => handleChange('externalRef', e.target.value)}
                      placeholder="External reference"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Custom Attributes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>Custom Attributes</span>
                  </CardTitle>
                  <CardDescription>Acumatica-specific custom fields</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="poNumber">PO Number</Label>
                    <Input
                      id="poNumber"
                      value={formData.poNumber}
                      onChange={(e) => handleChange('poNumber', e.target.value)}
                      placeholder="Purchase order number"
                    />
                  </div>

                  <div>
                    <Label htmlFor="paymentEmail">Payment Email</Label>
                    <Input
                      id="paymentEmail"
                      type="email"
                      value={formData.paymentEmail}
                      onChange={(e) => handleChange('paymentEmail', e.target.value)}
                      placeholder="Payment email address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="drawRequestDate">Draw Request Date</Label>
                    <Input
                      id="drawRequestDate"
                      type="date"
                      value={formData.drawRequestDate}
                      onChange={(e) => handleChange('drawRequestDate', e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="handEmail"
                        checked={formData.handEmail}
                        onChange={(e) => handleChange('handEmail', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="handEmail">Hand Email</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="rsmConfirm"
                        checked={formData.rsmConfirm}
                        onChange={(e) => handleChange('rsmConfirm', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="rsmConfirm">RSM Confirm</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="dfaSent"
                        checked={formData.dfaSent}
                        onChange={(e) => handleChange('dfaSent', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="dfaSent">DFA Sent</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="ccInfo"
                        checked={formData.ccInfo}
                        onChange={(e) => handleChange('ccInfo', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="ccInfo">CC Info</Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Line Items Section */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Line Items</span>
                  </CardTitle>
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
              
              {/* Line Items Summary */}
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Subtotal:</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>${formData.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span>${formData.shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t pt-2">
                  <span>Total:</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" asChild>
              <Link href="/quotes">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Quote...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Create Quote
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
