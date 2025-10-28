'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { USStatesSelect } from '@/components/ui/us-states-select'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

const brands = [
  { value: 'APU', label: 'APU' },
  { value: 'PU', label: 'PU' },
  { value: 'SBS', label: 'SBS' },
  { value: 'WB', label: 'WB' },
  { value: 'SY', label: 'SY' },
  { value: 'HL', label: 'HL' },
]

const dataSources = [
  { value: 'WEBSITE', label: 'Website' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'GOOGLE', label: 'Google' },
  { value: 'META', label: 'Meta' },
  { value: 'BIGCOMMERCE', label: 'BigCommerce' },
  { value: 'OTHER', label: 'Other' },
]

const contactRoles = [
  { value: 'ARCHITECT', label: 'Architect' },
  { value: 'CONTRACTOR', label: 'Contractor' },
  { value: 'DESIGNER', label: 'Designer' },
  { value: 'HOMEOWNER', label: 'Homeowner' },
  { value: 'DISTRIBUTOR', label: 'Distributor' },
]

const marketSegments = [
  { value: 'RESIDENTIAL', label: 'Residential' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'HOSPITALITY', label: 'Hospitality' },
  { value: 'PUBLIC', label: 'Public' },
]

const salespersonIds = [
  { value: 'CMC-AM', label: 'CMC-AM' },
  { value: 'CMC-BM', label: 'CMC-BM' },
  { value: 'CMC-MF', label: 'CMC-MF' },
  { value: 'CMC-TG', label: 'CMC-TG' },
  { value: 'CMC-NA', label: 'CMC-NA' },
  { value: 'WEB-SR', label: 'WEB-SR' },
  { value: 'WEB-CM', label: 'WEB-CM' },
  { value: 'WEB-TS', label: 'WEB-TS' },
  { value: 'WEB-OM', label: 'WEB-OM' },
  { value: 'WEB-KA', label: 'WEB-KA' },
  { value: 'WEB-GT', label: 'WEB-GT' },
  { value: 'CMC-SM', label: 'CMC-SM' },
  { value: 'CMC-CV', label: 'CMC-CV' },
  { value: 'CMC-LD', label: 'CMC-LD' },
  { value: 'CMC-SAV', label: 'CMC-SAV' },
]

export default function NewLeadPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    brand: '',
    dataSource: '',
    productInterest: '',
    contactRole: '',
    marketSegment: '',
    qualificationNotes: '',
    ownerCode: '',
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate required fields on frontend
      if (!formData.firstName.trim() || !formData.lastName.trim()) {
        showErrorAlert('First name and last name are required')
        setLoading(false)
        return
      }

      if (!formData.brand || !formData.dataSource) {
        showErrorAlert('Brand and data source are required')
        setLoading(false)
        return
      }

      if (!formData.email || formData.email.trim() === '') {
        showErrorAlert('Email is required')
        setLoading(false)
        return
      }

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      console.log('Submitting lead data:', formData)
      
      const response = await fetch(`${baseUrl}/api/leads-supabase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      console.log('Response:', result)

      if (response.ok) {
        showSuccessAlert('Lead created successfully!')
        router.push(`/leads/${result.lead.id}`)
      } else {
        console.error('Lead creation failed:', result)
        showErrorAlert(`Error creating lead: ${result.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error creating lead:', error)
      showErrorAlert(`An error occurred while creating the lead: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Button variant="outline" size="sm" asChild className="mr-4">
              <Link href="/leads">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Leads
              </Link>
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Create New Lead</h1>
          </div>
          <p className="text-gray-600">Add a new lead to the CRM system</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Basic contact details for the lead</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => handleInputChange('company', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Street address"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">State</Label>
                    <USStatesSelect
                      value={formData.state}
                      onValueChange={(value) => handleInputChange('state', value)}
                      placeholder="Select state"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={formData.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                      placeholder="12345"
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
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

            {/* Lead Details */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Details</CardTitle>
                <CardDescription>Information about the lead's interests and source</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="brand">Brand *</Label>
                  <Select value={formData.brand} onValueChange={(value) => handleInputChange('brand', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand) => (
                        <SelectItem key={brand.value} value={brand.value}>
                          {brand.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dataSource">Data Source *</Label>
                  <Select value={formData.dataSource} onValueChange={(value) => handleInputChange('dataSource', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select data source" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSources.map((source) => (
                        <SelectItem key={source.value} value={source.value}>
                          {source.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="contactRole">Contact Role</Label>
                  <Select value={formData.contactRole} onValueChange={(value) => handleInputChange('contactRole', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select contact role" />
                    </SelectTrigger>
                    <SelectContent>
                      {contactRoles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="marketSegment">Market Segment</Label>
                  <Select value={formData.marketSegment} onValueChange={(value) => handleInputChange('marketSegment', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select market segment" />
                    </SelectTrigger>
                    <SelectContent>
                      {marketSegments.map((segment) => (
                        <SelectItem key={segment.value} value={segment.value}>
                          {segment.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="ownerCode">Salesperson ID</Label>
                  <Select value={formData.ownerCode} onValueChange={(value) => handleInputChange('ownerCode', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select salesperson" />
                    </SelectTrigger>
                    <SelectContent>
                      {salespersonIds.map((salesperson) => (
                        <SelectItem key={salesperson.value} value={salesperson.value}>
                          {salesperson.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="productInterest">Product Interest</Label>
                  <Textarea
                    id="productInterest"
                    value={formData.productInterest}
                    onChange={(e) => handleInputChange('productInterest', e.target.value)}
                    placeholder="Describe what products or services the lead is interested in"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="qualificationNotes">Qualification Notes</Label>
                  <Textarea
                    id="qualificationNotes"
                    value={formData.qualificationNotes}
                    onChange={(e) => handleInputChange('qualificationNotes', e.target.value)}
                    placeholder="Add any notes about qualifying this lead"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submit Button */}
          <div className="mt-8 flex justify-end space-x-4">
            <Button variant="outline" asChild>
              <Link href="/leads">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Creating Lead...' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
