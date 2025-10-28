'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2 } from 'lucide-react'
import { useAlertModals } from '@/lib/alert-utils'

interface LineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  discountPct: number
  lineTotal: number
  brand: string
  finish: string
  color: string
  dimensions: string
  
  // Acumatica line item fields
  inventoryId?: string
  lineDescription?: string
  orderQty?: number
  extendedPrice?: number
  taxCategory?: string
  taxZone?: string
  uom?: string
  warehouseId?: string
  branch?: string
  salespersonId?: string
  lineNbr?: number
  lineType?: string
  account?: string
  unitCost?: number
  averageCost?: number
  discountAmount?: number
  discountedUnitPrice?: number
  completed?: boolean
  commissionable?: boolean
  freeItem?: boolean
  markForPO?: boolean
  openQty?: number
  qtyOnShipments?: number
  requestedOn?: string
  schedOrderDate?: string
  shipOn?: string
  shippingRule?: string
  shipToLocation?: string
  unbilledAmount?: number
  overshipThreshold?: number
  undershipThreshold?: number
}

interface Quote {
  id: string
  opportunityId: string
  number: string
  status: string
  amount: number
  expirationDate: string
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
    shipVia?: string
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  headerDiscountPct: number
  tax: number
  taxZone: string
  taxRate: number
  shipping: number
  lineItems: LineItem[]
  
  // Acumatica fields
  orderType?: string
  acumaticaStatus?: string
  customerIdAcu?: string
  externalRef?: string
  description?: string
  shipVia?: string
  locationId?: string
  approved?: boolean
  hold?: boolean
  orderTotal?: number
  taxTotal?: number
  controlTotal?: number
  orderedQty?: number
  currencyId?: string
  branch?: string
  salespersonId?: string
  createdAt: string
  updatedAt: string
}

interface EditQuoteFormProps {
  quote: Quote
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

export default function EditQuoteForm({ quote }: EditQuoteFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  // Form state
  const [formData, setFormData] = useState({
    status: quote.status,
    expirationDate: quote.expirationDate ? quote.expirationDate.split('T')[0] : '',
    terms: quote.terms,
    billTo: {
      ...quote.billTo,
      street: quote.billTo?.street || '',
      city: quote.billTo?.city || '',
      state: quote.billTo?.state || '',
      zipCode: quote.billTo?.zipCode || '',
      country: quote.billTo?.country || 'United States'
    },
    shipTo: {
      ...quote.shipTo,
      street: quote.shipTo?.street || '',
      city: quote.shipTo?.city || '',
      state: quote.shipTo?.state || '',
      zipCode: quote.shipTo?.zipCode || '',
      country: quote.shipTo?.country || 'United States'
    },
    headerDiscountPct: quote.headerDiscountPct,
    tax: quote.tax,
    taxZone: quote.taxZone || 'AVALARA',
    taxRate: quote.taxRate || 0,
    shipping: quote.shipping,
    
    // Acumatica fields
    orderType: quote.orderType || 'QT',
    customerIdAcu: quote.customerIdAcu || '',
    externalRef: quote.externalRef || '',
    description: quote.description || '',
    shipVia: quote.shipVia || '',
    locationId: quote.locationId || '',
    approved: quote.approved || false,
    hold: quote.hold || false,
    orderTotal: quote.orderTotal || quote.amount || 0,
    taxTotal: quote.taxTotal || 0,
    controlTotal: quote.controlTotal || 0,
    orderedQty: quote.orderedQty || 0,
    currencyId: quote.currencyId || 'USD',
    branch: quote.branch || 'PU',
    salespersonId: quote.salespersonId || ''
  })

  const [lineItems, setLineItems] = useState<LineItem[]>(quote.lineItems || [])

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as any),
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const addLineItem = () => {
    const newItem: LineItem = {
      id: `line-${Date.now()}`,
      productId: '',
      productName: '',
      quantity: 1,
      unitPrice: 0,
      discountPct: 0,
      lineTotal: 0,
      brand: '',
      finish: '',
      color: '',
      dimensions: ''
    }
    setLineItems(prev => [...prev, newItem])
  }

  const updateLineItem = (index: number, field: keyof LineItem, value: any) => {
    setLineItems(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      
      // Recalculate line total
      if (field === 'quantity' || field === 'unitPrice' || field === 'discountPct') {
        const quantity = field === 'quantity' ? value : updated[index].quantity
        const unitPrice = field === 'unitPrice' ? value : updated[index].unitPrice
        const discountPct = field === 'discountPct' ? value : updated[index].discountPct
        
        const subtotal = quantity * unitPrice
        const discount = subtotal * (discountPct / 100)
        updated[index].lineTotal = subtotal - discount
      }
      
      return updated
    })
  }

  const removeLineItem = (index: number) => {
    setLineItems(prev => prev.filter((_, i) => i !== index))
  }

  const calculateTotal = () => {
    const lineItemsTotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0)
    const discount = lineItemsTotal * (formData.headerDiscountPct / 100)
    return lineItemsTotal - discount + formData.tax + formData.shipping
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const updatedQuote = {
        ...formData,
        lineItems,
        amount: calculateTotal(),
        updatedAt: new Date().toISOString()
      }

      const response = await fetch(`/api/quotes-supabase/${quote.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedQuote),
      })

      if (response.ok) {
        router.push(`/quotes/${quote.id}`)
      } else {
        // Error handled by try-catch
        showErrorAlert('Failed to update quote. Please try again.')
      }
    } catch (error) {
      // Error logged by error boundary
      showErrorAlert('Error updating quote. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Quote Details */}
      <Card>
        <CardHeader>
          <CardTitle>Quote Details</CardTitle>
          <CardDescription>Update the basic information for this quote</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="SENT">Sent</SelectItem>
                  <SelectItem value="ACCEPTED">Accepted</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="expirationDate">Expiration Date</Label>
              <Input
                id="expirationDate"
                type="date"
                value={formData.expirationDate}
                onChange={(e) => handleInputChange('expirationDate', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="terms">Terms</Label>
              <Select value={formData.terms} onValueChange={(value) => handleInputChange('terms', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select terms" />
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
            <div>
              <Label htmlFor="headerDiscountPct">Header Discount (%)</Label>
              <Input
                id="headerDiscountPct"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={formData.headerDiscountPct}
                onChange={(e) => handleInputChange('headerDiscountPct', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="tax">Tax ($)</Label>
              <Input
                id="tax"
                type="number"
                min="0"
                step="0.01"
                value={formData.tax}
                onChange={(e) => handleInputChange('tax', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="taxZone">Tax Zone</Label>
              <Select
                value={formData.taxZone}
                onValueChange={(value) => handleInputChange('taxZone', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tax zone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVALARA">AVALARA</SelectItem>
                  <SelectItem value="MANUAL">MANUAL</SelectItem>
                  <SelectItem value="NONE">NONE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="taxRate">Tax Rate (%)</Label>
              <Input
                id="taxRate"
                type="number"
                step="0.01"
                value={formData.taxRate}
                onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="shipping">Shipping ($)</Label>
              <Input
                id="shipping"
                type="number"
                min="0"
                step="0.01"
                value={formData.shipping}
                onChange={(e) => handleInputChange('shipping', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="shipVia">Ship Via</Label>
              <Select value={formData.shipVia} onValueChange={(value) => handleInputChange('shipVia', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select ship via" />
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
          </div>
        </CardContent>
      </Card>

      {/* Acumatica Integration Section */}
      <Card>
        <CardHeader>
          <CardTitle>Acumatica Integration</CardTitle>
          <CardDescription>Fields for syncing with Acumatica ERP system</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Basic Acumatica Fields */}
            <div>
              <Label htmlFor="customerIdAcu">Customer ID (Acumatica)</Label>
              <Input
                id="customerIdAcu"
                value={formData.customerIdAcu}
                onChange={(e) => handleInputChange('customerIdAcu', e.target.value)}
                placeholder="e.g., 1000093"
              />
            </div>
            <div>
              <Label htmlFor="externalRef">External Reference</Label>
              <Input
                id="externalRef"
                value={formData.externalRef}
                onChange={(e) => handleInputChange('externalRef', e.target.value)}
                placeholder="e.g., CRM-QUOTE-001"
              />
            </div>
            <div>
              <Label htmlFor="orderType">Order Type</Label>
              <Select
                value={formData.orderType}
                onValueChange={(value) => handleInputChange('orderType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select order type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="QT">QT - Quote</SelectItem>
                  <SelectItem value="SO">SO - Sales Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Canceled">Canceled</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Quote description"
              />
            </div>
            <div>
              <Label htmlFor="shipVia">Ship Via</Label>
              <Input
                id="shipVia"
                value={formData.shipVia}
                onChange={(e) => handleInputChange('shipVia', e.target.value)}
                placeholder="e.g., GROUND, UPS"
              />
            </div>
            <div>
              <Label htmlFor="locationId">Location ID</Label>
              <Input
                id="locationId"
                value={formData.locationId}
                onChange={(e) => handleInputChange('locationId', e.target.value)}
                placeholder="e.g., MAIN"
              />
            </div>
            <div>
              <Label htmlFor="branch">Branch</Label>
              <Input
                id="branch"
                value={formData.branch}
                onChange={(e) => handleInputChange('branch', e.target.value)}
                placeholder="e.g., PU, HL, SBS"
              />
            </div>
            <div>
              <Label htmlFor="salespersonId">Salesperson ID</Label>
              <Input
                id="salespersonId"
                value={formData.salespersonId}
                onChange={(e) => handleInputChange('salespersonId', e.target.value)}
                placeholder="e.g., CMC-MF"
              />
            </div>
            <div>
              <Label htmlFor="currencyId">Currency</Label>
              <Select
                value={formData.currencyId}
                onValueChange={(value) => handleInputChange('currencyId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Financial Fields */}
            <div>
              <Label htmlFor="orderTotal">Order Total</Label>
              <Input
                id="orderTotal"
                type="number"
                step="0.01"
                value={formData.orderTotal}
                onChange={(e) => handleInputChange('orderTotal', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="taxTotal">Tax Total</Label>
              <Input
                id="taxTotal"
                type="number"
                step="0.01"
                value={formData.taxTotal}
                onChange={(e) => handleInputChange('taxTotal', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="controlTotal">Control Total</Label>
              <Input
                id="controlTotal"
                type="number"
                step="0.01"
                value={formData.controlTotal}
                onChange={(e) => handleInputChange('controlTotal', parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="orderedQty">Ordered Quantity</Label>
              <Input
                id="orderedQty"
                type="number"
                value={formData.orderedQty}
                onChange={(e) => handleInputChange('orderedQty', parseInt(e.target.value) || 0)}
              />
            </div>
            
            {/* Status Fields */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="approved"
                checked={formData.approved}
                onChange={(e) => handleInputChange('approved', e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="approved">Approved</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hold"
                checked={formData.hold}
                onChange={(e) => handleInputChange('hold', e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="hold">On Hold</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bill To */}
      <Card>
        <CardHeader>
          <CardTitle>Bill To</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="billTo.company">Company</Label>
              <Input
                id="billTo.company"
                value={formData.billTo.company}
                onChange={(e) => handleInputChange('billTo.company', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="billTo.contact">Contact</Label>
              <Input
                id="billTo.contact"
                value={formData.billTo.contact}
                onChange={(e) => handleInputChange('billTo.contact', e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="billTo.address">Address (Legacy)</Label>
              <Textarea
                id="billTo.address"
                value={formData.billTo.address}
                onChange={(e) => handleInputChange('billTo.address', e.target.value)}
                rows={3}
              />
            </div>
            
            {/* Billing Address Section */}
            <div className="border-t pt-4 md:col-span-2">
              <h4 className="text-lg font-medium mb-4">Billing Address</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="billTo.street">Street Address</Label>
                  <Input
                    id="billTo.street"
                    value={formData.billTo.street}
                    onChange={(e) => handleInputChange('billTo.street', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <Label htmlFor="billTo.city">City</Label>
                  <Input
                    id="billTo.city"
                    value={formData.billTo.city}
                    onChange={(e) => handleInputChange('billTo.city', e.target.value)}
                    placeholder="City"
                  />
                </div>
                <div>
                  <Label htmlFor="billTo.state">State</Label>
                  <Select value={formData.billTo.state} onValueChange={(value) => handleInputChange('billTo.state', value)}>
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
                  <Label htmlFor="billTo.zipCode">Zip Code</Label>
                  <Input
                    id="billTo.zipCode"
                    value={formData.billTo.zipCode}
                    onChange={(e) => handleInputChange('billTo.zipCode', e.target.value)}
                    placeholder="12345"
                  />
                </div>
                <div>
                  <Label htmlFor="billTo.country">Country</Label>
                  <Select value={formData.billTo.country} onValueChange={(value) => handleInputChange('billTo.country', value)}>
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
          </div>
        </CardContent>
      </Card>

      {/* Ship To */}
      <Card>
        <CardHeader>
          <CardTitle>Ship To</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="shipTo.company">Company</Label>
              <Input
                id="shipTo.company"
                value={formData.shipTo.company}
                onChange={(e) => handleInputChange('shipTo.company', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="shipTo.contact">Contact</Label>
              <Input
                id="shipTo.contact"
                value={formData.shipTo.contact}
                onChange={(e) => handleInputChange('shipTo.contact', e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="shipTo.address">Address (Legacy)</Label>
              <Textarea
                id="shipTo.address"
                value={formData.shipTo.address}
                onChange={(e) => handleInputChange('shipTo.address', e.target.value)}
                rows={3}
              />
            </div>
            
            {/* Shipping Address Section */}
            <div className="border-t pt-4 md:col-span-2">
              <h4 className="text-lg font-medium mb-4">Shipping Address</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="shipTo.street">Street Address</Label>
                  <Input
                    id="shipTo.street"
                    value={formData.shipTo.street}
                    onChange={(e) => handleInputChange('shipTo.street', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <Label htmlFor="shipTo.city">City</Label>
                  <Input
                    id="shipTo.city"
                    value={formData.shipTo.city}
                    onChange={(e) => handleInputChange('shipTo.city', e.target.value)}
                    placeholder="City"
                  />
                </div>
                <div>
                  <Label htmlFor="shipTo.state">State</Label>
                  <Select value={formData.shipTo.state} onValueChange={(value) => handleInputChange('shipTo.state', value)}>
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
                  <Label htmlFor="shipTo.zipCode">Zip Code</Label>
                  <Input
                    id="shipTo.zipCode"
                    value={formData.shipTo.zipCode}
                    onChange={(e) => handleInputChange('shipTo.zipCode', e.target.value)}
                    placeholder="12345"
                  />
                </div>
                <div>
                  <Label htmlFor="shipTo.country">Country</Label>
                  <Select value={formData.shipTo.country} onValueChange={(value) => handleInputChange('shipTo.country', value)}>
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
          </div>
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Line Items</CardTitle>
              <CardDescription>Add products and services to this quote</CardDescription>
            </div>
            <Button type="button" onClick={addLineItem} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {lineItems.map((item, index) => (
              <div key={item.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <h4 className="font-medium">Item {index + 1}</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeLineItem(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label>Product Name</Label>
                    <Input
                      value={item.productName}
                      onChange={(e) => updateLineItem(index, 'productName', e.target.value)}
                      placeholder="Enter product name"
                    />
                  </div>
                  <div>
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, 'quantity', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div>
                    <Label>Unit Price ($)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateLineItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label>Discount (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={item.discountPct}
                      onChange={(e) => updateLineItem(index, 'discountPct', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label>Brand</Label>
                    <Input
                      value={item.brand}
                      onChange={(e) => updateLineItem(index, 'brand', e.target.value)}
                      placeholder="e.g., APU"
                    />
                  </div>
                  <div>
                    <Label>Finish</Label>
                    <Input
                      value={item.finish}
                      onChange={(e) => updateLineItem(index, 'finish', e.target.value)}
                      placeholder="e.g., Matte"
                    />
                  </div>
                  <div>
                    <Label>Color</Label>
                    <Input
                      value={item.color}
                      onChange={(e) => updateLineItem(index, 'color', e.target.value)}
                      placeholder="e.g., White"
                    />
                  </div>
                  <div>
                    <Label>Dimensions</Label>
                    <Input
                      value={item.dimensions}
                      onChange={(e) => updateLineItem(index, 'dimensions', e.target.value)}
                      placeholder="e.g., 4x8"
                    />
                  </div>
                </div>
                
                {/* Acumatica Line Item Fields */}
                <div className="border-t pt-4">
                  <h5 className="font-medium text-sm text-gray-700 mb-3">Acumatica Integration Fields</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label>Inventory ID</Label>
                      <Input
                        value={item.inventoryId || ''}
                        onChange={(e) => updateLineItem(index, 'inventoryId', e.target.value)}
                        placeholder="e.g., ABRANCH"
                      />
                    </div>
                    <div>
                      <Label>Line Description</Label>
                      <Input
                        value={item.lineDescription || ''}
                        onChange={(e) => updateLineItem(index, 'lineDescription', e.target.value)}
                        placeholder="Product description for Acumatica"
                      />
                    </div>
                    <div>
                      <Label>UOM (Unit of Measure)</Label>
                      <Select
                        value={item.uom || 'EA'}
                        onValueChange={(value) => updateLineItem(index, 'uom', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select UOM" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EA">EA - Each</SelectItem>
                          <SelectItem value="PAIR">PAIR - Pair</SelectItem>
                          <SelectItem value="SET">SET - Set</SelectItem>
                          <SelectItem value="BOX">BOX - Box</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Tax Category</Label>
                      <Select
                        value={item.taxCategory || 'TAXABLE'}
                        onValueChange={(value) => updateLineItem(index, 'taxCategory', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select tax category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TAXABLE">TAXABLE</SelectItem>
                          <SelectItem value="NONTAXABLE">NONTAXABLE</SelectItem>
                          <SelectItem value="SF010000">SF010000</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Warehouse ID</Label>
                      <Input
                        value={item.warehouseId || ''}
                        onChange={(e) => updateLineItem(index, 'warehouseId', e.target.value)}
                        placeholder="e.g., LOSOLIVOS"
                      />
                    </div>
                    <div>
                      <Label>Branch</Label>
                      <Input
                        value={item.branch || ''}
                        onChange={(e) => updateLineItem(index, 'branch', e.target.value)}
                        placeholder="e.g., PU, HL, SBS"
                      />
                    </div>
                    <div>
                      <Label>Unit Cost</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.unitCost || 0}
                        onChange={(e) => updateLineItem(index, 'unitCost', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label>Line Type</Label>
                      <Select
                        value={item.lineType || 'Goods for Inventory'}
                        onValueChange={(value) => updateLineItem(index, 'lineType', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select line type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Goods for Inventory">Goods for Inventory</SelectItem>
                          <SelectItem value="Non-Inventory Goods">Non-Inventory Goods</SelectItem>
                          <SelectItem value="Misc. Charge">Misc. Charge</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Account</Label>
                      <Input
                        value={item.account || ''}
                        onChange={(e) => updateLineItem(index, 'account', e.target.value)}
                        placeholder="e.g., 40017"
                      />
                    </div>
                  </div>
                  
                  {/* Status checkboxes */}
                  <div className="flex flex-wrap gap-4 mt-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`completed-${index}`}
                        checked={item.completed || false}
                        onChange={(e) => updateLineItem(index, 'completed', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor={`completed-${index}`}>Completed</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`commissionable-${index}`}
                        checked={item.commissionable || true}
                        onChange={(e) => updateLineItem(index, 'commissionable', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor={`commissionable-${index}`}>Commissionable</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`freeItem-${index}`}
                        checked={item.freeItem || false}
                        onChange={(e) => updateLineItem(index, 'freeItem', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor={`freeItem-${index}`}>Free Item</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`markForPO-${index}`}
                        checked={item.markForPO || false}
                        onChange={(e) => updateLineItem(index, 'markForPO', e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor={`markForPO-${index}`}>Mark for PO</Label>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <span className="text-lg font-semibold">
                    Line Total: ${item.lineTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            
            {lineItems.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No line items added yet.</p>
                <p className="text-sm">Click &quot;Add Item&quot; to get started.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Total */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-right">
            <div className="text-2xl font-bold">
              Total: ${calculateTotal().toLocaleString()}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}

