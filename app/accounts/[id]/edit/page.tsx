'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { USStatesSelect } from '@/components/ui/us-states-select'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface Account {
  id: string
  name: string
  type: string
  website?: string
  branch: string
  customerId?: string
  acumaticaStatus?: string
  acumaticaId?: string
  email?: string
  phone?: string
  // Legacy address fields (for backward compatibility)
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  // New structured address fields
  billingAddress?: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  shippingAddress?: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  industry?: string
  annualRevenue?: number
  employeeCount?: number
  description?: string
  taxZone?: string
  taxRegistrationId?: string
}

export default function EditAccountPage() {
  const params = useParams()
  const router = useRouter()
  const accountId = params.id as string
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'CUSTOMER',
    website: '',
    branch: '',
    email: '',
    phone: '',
    // Legacy address fields (for backward compatibility)
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    // New structured address fields
    billingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US'
    },
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'US'
    },
    industry: '',
    annualRevenue: '',
    employeeCount: '',
    description: '',
    taxZone: 'AVALARA',
    taxRegistrationId: ''
  })

  useEffect(() => {
    if (accountId) {
      fetchAccount()
    }
  }, [accountId])

  const fetchAccount = async () => {
    try {
      const response = await fetch(`/api/accounts-supabase/${accountId}`)
      if (response.ok) {
        const data = await response.json()
        setAccount(data.account)
        
        // Populate form with existing data
        setFormData({
          name: data.account.name || '',
          type: data.account.type || 'CUSTOMER',
          website: data.account.website || '',
          branch: data.account.branch || data.account.primaryBrand || 'APU',
          email: data.account.email || '',
          phone: data.account.phone || '',
          // Legacy address fields (for backward compatibility)
          address: data.account.address || '',
          city: data.account.city || '',
          state: data.account.state || '',
          zipCode: data.account.zipCode || '',
          country: data.account.country || 'US',
          // New structured address fields
          billingAddress: data.account.billingAddress || {
            street: data.account.address || '',
            city: data.account.city || '',
            state: data.account.state || '',
            zipCode: data.account.zipCode || '',
            country: data.account.country || 'US'
          },
          shippingAddress: data.account.shippingAddress || {
            street: data.account.address || '',
            city: data.account.city || '',
            state: data.account.state || '',
            zipCode: data.account.zipCode || '',
            country: data.account.country || 'US'
          },
          industry: data.account.industry || '',
          annualRevenue: data.account.annualRevenue?.toString() || '',
          employeeCount: data.account.employeeCount?.toString() || '',
          description: data.account.description || '',
          taxZone: data.account.taxZone || 'AVALARA',
          taxRegistrationId: data.account.taxRegistrationId || ''
        })
      } else {
        setError('Account not found')
      }
    } catch (error) {
      console.error('Error fetching account:', error)
      setError('Failed to load account')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const response = await fetch(`/api/accounts-supabase/${accountId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          annualRevenue: formData.annualRevenue ? parseInt(formData.annualRevenue) : null,
          employeeCount: formData.employeeCount ? parseInt(formData.employeeCount) : null,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setSuccess(true)
        
        // Show success message with Acumatica sync status
        if (result.acumatica?.success) {
          showSuccessAlert(`Account updated successfully!\n\nCustomer ID: ${result.acumatica.customerId}\nAcumatica Status: Synced`)
        } else if (result.acumatica?.error) {
          showErrorAlert(`Account updated locally but failed to sync with Acumatica.\n\nError: ${result.acumatica.error}`)
        } else {
          showSuccessAlert('Account updated successfully!')
        }
        
        // Redirect to the account detail page
        router.push(`/accounts/${accountId}`)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to update account')
      }
    } catch (error) {
      console.error('Error updating account:', error)
      setError('Failed to update account. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleAddressChange = (addressType: 'billingAddress' | 'shippingAddress', field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [addressType]: {
        ...prev[addressType],
        [field]: value
      }
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading account...</p>
        </div>
      </div>
    )
  }

  if (error || !account) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Account Not Found</h1>
          <p className="text-gray-600 mb-4">{error || 'The requested account could not be found.'}</p>
          <Button asChild>
            <Link href="/accounts">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Accounts
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <div className="text-green-600 mb-4">
              <svg className="h-12 w-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Account Updated!</h2>
            <p className="text-gray-600 mb-4">Your account has been updated successfully.</p>
            <Button asChild>
              <Link href={`/accounts/${accountId}`}>View Account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/accounts/${accountId}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Account
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Account</h1>
              <p className="text-gray-600">Update account information and sync with Acumatica</p>
            </div>
          </div>
        </div>

        {/* Customer ID Display */}
        {account.customerId && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Customer ID</h3>
                  <p className="text-sm text-gray-500">This ID is automatically generated and synced with Acumatica</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono font-bold text-blue-600">{account.customerId}</p>
                  <p className="text-xs text-gray-500">Read-only</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Essential account details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Account Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                    placeholder="Enter account name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Account Type *</Label>
                    <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CUSTOMER">Customer</SelectItem>
                        <SelectItem value="PROSPECT">Prospect</SelectItem>
                        <SelectItem value="PARTNER">Partner</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="branch">Branch</Label>
                    <Select value={formData.branch} onValueChange={(value) => handleChange('branch', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a branch" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APU">APU</SelectItem>
                        <SelectItem value="PU">PU</SelectItem>
                        <SelectItem value="SBS">SBS</SelectItem>
                        <SelectItem value="WB">WB</SelectItem>
                        <SelectItem value="SY">SY</SelectItem>
                        <SelectItem value="HL">HL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleChange('website', e.target.value)}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="contact@example.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Billing Address */}
            <Card>
              <CardHeader>
                <CardTitle>Billing Address</CardTitle>
                <CardDescription>
                  Primary billing address for invoices and statements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="billingStreet">Street Address</Label>
                  <Input
                    id="billingStreet"
                    value={formData.billingAddress.street}
                    onChange={(e) => handleAddressChange('billingAddress', 'street', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billingCity">City</Label>
                    <Input
                      id="billingCity"
                      value={formData.billingAddress.city}
                      onChange={(e) => handleAddressChange('billingAddress', 'city', e.target.value)}
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <Label htmlFor="billingState">State</Label>
                    <USStatesSelect
                      value={formData.billingAddress.state}
                      onValueChange={(value) => handleAddressChange('billingAddress', 'state', value)}
                      placeholder="Select state"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="billingZipCode">ZIP Code</Label>
                    <Input
                      id="billingZipCode"
                      value={formData.billingAddress.zipCode}
                      onChange={(e) => handleAddressChange('billingAddress', 'zipCode', e.target.value)}
                      placeholder="10001"
                    />
                  </div>

                  <div>
                    <Label htmlFor="billingCountry">Country</Label>
                    <Select value={formData.billingAddress.country} onValueChange={(value) => handleAddressChange('billingAddress', 'country', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="MX">Mexico</SelectItem>
                        <SelectItem value="GB">United Kingdom</SelectItem>
                        <SelectItem value="DE">Germany</SelectItem>
                        <SelectItem value="FR">France</SelectItem>
                        <SelectItem value="AU">Australia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
                <CardDescription>
                  Delivery address for orders and shipments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="shippingStreet">Street Address</Label>
                  <Input
                    id="shippingStreet"
                    value={formData.shippingAddress.street}
                    onChange={(e) => handleAddressChange('shippingAddress', 'street', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shippingCity">City</Label>
                    <Input
                      id="shippingCity"
                      value={formData.shippingAddress.city}
                      onChange={(e) => handleAddressChange('shippingAddress', 'city', e.target.value)}
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shippingState">State</Label>
                    <USStatesSelect
                      value={formData.shippingAddress.state}
                      onValueChange={(value) => handleAddressChange('shippingAddress', 'state', value)}
                      placeholder="Select state"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shippingZipCode">ZIP Code</Label>
                    <Input
                      id="shippingZipCode"
                      value={formData.shippingAddress.zipCode}
                      onChange={(e) => handleAddressChange('shippingAddress', 'zipCode', e.target.value)}
                      placeholder="10001"
                    />
                  </div>

                  <div>
                    <Label htmlFor="shippingCountry">Country</Label>
                    <Select value={formData.shippingAddress.country} onValueChange={(value) => handleAddressChange('shippingAddress', 'country', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="MX">Mexico</SelectItem>
                        <SelectItem value="GB">United Kingdom</SelectItem>
                        <SelectItem value="DE">Germany</SelectItem>
                        <SelectItem value="FR">France</SelectItem>
                        <SelectItem value="AU">Australia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Information */}
            <Card>
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>
                  Industry and company size details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => handleChange('industry', e.target.value)}
                    placeholder="Technology, Manufacturing, etc."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="annualRevenue">Annual Revenue</Label>
                    <Input
                      id="annualRevenue"
                      type="number"
                      value={formData.annualRevenue}
                      onChange={(e) => handleChange('annualRevenue', e.target.value)}
                      placeholder="1000000"
                    />
                  </div>

                  <div>
                    <Label htmlFor="employeeCount">Employee Count</Label>
                    <Input
                      id="employeeCount"
                      type="number"
                      value={formData.employeeCount}
                      onChange={(e) => handleChange('employeeCount', e.target.value)}
                      placeholder="50"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    placeholder="Brief description of the company..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Tax Information */}
            <Card>
              <CardHeader>
                <CardTitle>Tax Information</CardTitle>
                <CardDescription>
                  Tax zone and registration details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="taxZone">Tax Zone</Label>
                  <Select value={formData.taxZone} onValueChange={(value) => handleChange('taxZone', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AVALARA">Avalara</SelectItem>
                      <SelectItem value="MANUAL">Manual</SelectItem>
                      <SelectItem value="NONE">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="taxRegistrationId">Tax Registration ID</Label>
                  <Input
                    id="taxRegistrationId"
                    value={formData.taxRegistrationId}
                    onChange={(e) => handleChange('taxRegistrationId', e.target.value)}
                    placeholder="TAX123456"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8 flex justify-end space-x-4">
            <Button variant="outline" asChild>
              <Link href={`/accounts/${accountId}`}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating Account...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update Account
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
