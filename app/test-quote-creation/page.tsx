'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestQuoteCreationPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [formData, setFormData] = useState({
    quoteName: 'Test Quote from CRM',
    customerId: '1000093',
    customerName: 'RTMEX INC',
    description: 'Test quote created from CRM system',
    totalAmount: 500,
    terms: 'PREPAY',
    externalRef: `CRM-TEST-${Date.now()}`,
    shipVia: 'GROUND',
    billToStreet: '123 Main Street',
    billToCity: 'Carlsbad',
    billToState: 'CA',
    billToPostalCode: '92008',
    billToCountry: 'US',
    shipToStreet: '456 Delivery Street',
    shipToCity: 'Carlsbad',
    shipToState: 'CA',
    shipToPostalCode: '92008',
    shipToCountry: 'US',
    billToBusinessName: 'RTMEX INC',
    billToAttention: 'Accounts Payable',
    billToEmail: 'billing@rtmex.com',
    billToPhone: '(555) 123-4567',
    shipToBusinessName: 'RTMEX INC',
    shipToAttention: 'Receiving Department',
    shipToEmail: 'receiving@rtmex.com',
    shipToPhone: '(555) 123-4567'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const quoteData = {
        quoteName: formData.quoteName,
        customerId: formData.customerId,
        customerName: formData.customerName,
        description: formData.description,
        totalAmount: Number(formData.totalAmount),
        terms: formData.terms,
        externalRef: formData.externalRef,
        shipVia: formData.shipVia,
        
        billToAddress: {
          street: formData.billToStreet,
          city: formData.billToCity,
          state: formData.billToState,
          postalCode: formData.billToPostalCode,
          country: formData.billToCountry
        },
        shipToAddress: {
          street: formData.shipToStreet,
          city: formData.shipToCity,
          state: formData.shipToState,
          postalCode: formData.shipToPostalCode,
          country: formData.shipToCountry
        },
        
        billToContact: {
          businessName: formData.billToBusinessName,
          attention: formData.billToAttention,
          email: formData.billToEmail,
          phone: formData.billToPhone
        },
        shipToContact: {
          businessName: formData.shipToBusinessName,
          attention: formData.shipToAttention,
          email: formData.shipToEmail,
          phone: formData.shipToPhone
        },
        
        lineItems: [
          {
            inventoryId: '301-20-5.25-5.5RD',
            description: 'ONE-WAY SCROLL ARM LAMP POST BRACKET - TAPERED ROUND POLE',
            quantity: 2,
            unitPrice: 150,
            lineTotal: 300,
            discountPct: 0,
            unitCost: 75
          },
          {
            inventoryId: 'BUILD-ITEM',
            description: 'Additional Product for Testing',
            quantity: 1,
            unitPrice: 200,
            lineTotal: 200,
            discountPct: 0,
            unitCost: 100
          }
        ]
      }

      const response = await fetch('/api/quotes/create-and-sync-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quoteData)
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: 'Network error',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Test Quote Creation and Acumatica Sync</CardTitle>
          <CardDescription>
            Create a quote from CRM and sync it with Acumatica ERP system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Quote Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="quoteName">Quote Name</Label>
                <Input
                  id="quoteName"
                  value={formData.quoteName}
                  onChange={(e) => handleInputChange('quoteName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="customerId">Customer ID</Label>
                <Input
                  id="customerId"
                  value={formData.customerId}
                  onChange={(e) => handleInputChange('customerId', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  value={formData.customerName}
                  onChange={(e) => handleInputChange('customerName', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="totalAmount">Total Amount</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  value={formData.totalAmount}
                  onChange={(e) => handleInputChange('totalAmount', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="terms">Terms</Label>
                <Input
                  id="terms"
                  value={formData.terms}
                  onChange={(e) => handleInputChange('terms', e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="shipVia">Ship Via</Label>
                <Input
                  id="shipVia"
                  value={formData.shipVia}
                  onChange={(e) => handleInputChange('shipVia', e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
              />
            </div>

            {/* Billing Address */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Billing Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="billToStreet">Street</Label>
                  <Input
                    id="billToStreet"
                    value={formData.billToStreet}
                    onChange={(e) => handleInputChange('billToStreet', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="billToCity">City</Label>
                  <Input
                    id="billToCity"
                    value={formData.billToCity}
                    onChange={(e) => handleInputChange('billToCity', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="billToState">State</Label>
                  <Input
                    id="billToState"
                    value={formData.billToState}
                    onChange={(e) => handleInputChange('billToState', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="billToPostalCode">Postal Code</Label>
                  <Input
                    id="billToPostalCode"
                    value={formData.billToPostalCode}
                    onChange={(e) => handleInputChange('billToPostalCode', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Shipping Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shipToStreet">Street</Label>
                  <Input
                    id="shipToStreet"
                    value={formData.shipToStreet}
                    onChange={(e) => handleInputChange('shipToStreet', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="shipToCity">City</Label>
                  <Input
                    id="shipToCity"
                    value={formData.shipToCity}
                    onChange={(e) => handleInputChange('shipToCity', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="shipToState">State</Label>
                  <Input
                    id="shipToState"
                    value={formData.shipToState}
                    onChange={(e) => handleInputChange('shipToState', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="shipToPostalCode">Postal Code</Label>
                  <Input
                    id="shipToPostalCode"
                    value={formData.shipToPostalCode}
                    onChange={(e) => handleInputChange('shipToPostalCode', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating Quote...' : 'Create Quote and Sync with Acumatica'}
            </Button>
          </form>

          {/* Results */}
          {result && (
            <div className="mt-8 p-4 border rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Result</h3>
              {result.success ? (
                <div className="space-y-2 text-green-600">
                  <p><strong>Status:</strong> ✅ {result.message}</p>
                  <p><strong>CRM Quote ID:</strong> {result.crmQuoteId}</p>
                  <p><strong>Acumatica Quote ID:</strong> {result.acumaticaQuoteId}</p>
                  <p><strong>Quote Number:</strong> {result.quoteNumber}</p>
                  <p><strong>Order Number:</strong> {result.orderNumber}</p>
                  <p><strong>Status:</strong> {result.status}</p>
                  <p><strong>Total Amount:</strong> ${result.totalAmount}</p>
                  <p><strong>Lines Count:</strong> {result.linesCount}</p>
                  <p><strong>Note:</strong> {result.note}</p>
                </div>
              ) : (
                <div className="space-y-2 text-red-600">
                  <p><strong>Status:</strong> ❌ {result.message}</p>
                  <p><strong>Error:</strong> {result.error}</p>
                  {result.fullError && (
                    <details className="mt-2">
                      <summary className="cursor-pointer">Full Error Details</summary>
                      <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
                        {JSON.stringify(result.fullError, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
