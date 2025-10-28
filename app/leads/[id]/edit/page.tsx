'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Lead {
  id: string
  firstName: string
  lastName: string
  company: string
  email: string
  phone: string
  brand: string
  status: string
  leadScore: number
  dataSource: string
  marketSegment: string
  contactRole: string
  productInterest?: string
  qualificationNotes?: string
  city?: string
  state?: string
  country?: string
}

const brands = [
  { value: 'APU', label: 'APU' },
  { value: 'PU', label: 'PU' },
  { value: 'SBS', label: 'SBS' },
  { value: 'WB', label: 'WB' },
  { value: 'SY', label: 'SY' },
  { value: 'HL', label: 'HL' },
]

const statuses = [
  { value: 'NEW', label: 'New' },
  { value: 'WORKING', label: 'Working' },
  { value: 'NURTURE', label: 'Nurture' },
  { value: 'QUALIFIED', label: 'Qualified' },
  { value: 'CONVERTED', label: 'Converted' },
  { value: 'LOST', label: 'Lost' },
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

export default function EditLeadPage() {
  const router = useRouter()
  const params = useParams()
  const leadId = params.id as string
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lead, setLead] = useState<Lead | null>(null)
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
    brand: 'APU',
    status: 'NEW',
    leadScore: 0,
    dataSource: 'WEBSITE',
    marketSegment: 'RESIDENTIAL',
    contactRole: 'HOMEOWNER',
    productInterest: '',
    qualificationNotes: ''
  })

  useEffect(() => {
    if (leadId) {
      fetchLead()
    }
  }, [leadId])

  const fetchLead = async () => {
    try {
      setLoading(true)
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const response = await fetch(`${baseUrl}/api/leads-supabase/${leadId}`)
      
      if (response.ok) {
        const data = await response.json()
        const leadData = data.lead
        setLead(leadData)
        setFormData({
          firstName: leadData.firstName || '',
          lastName: leadData.lastName || '',
          company: leadData.company || '',
          email: leadData.email || '',
          phone: leadData.phone || '',
          address: leadData.address || '',
          city: leadData.city || '',
          state: leadData.state || '',
          zipCode: leadData.zipCode || '',
          country: leadData.country || 'US',
          brand: leadData.brand || 'APU',
          status: leadData.status || 'NEW',
          leadScore: leadData.leadScore || 0,
          dataSource: leadData.dataSource || 'WEBSITE',
          marketSegment: leadData.marketSegment || 'RESIDENTIAL',
          contactRole: leadData.contactRole || 'HOMEOWNER',
          productInterest: leadData.productInterest || '',
          qualificationNotes: leadData.qualificationNotes || ''
        })
      } else {
        showErrorAlert('Lead not found')
        router.push('/leads')
      }
    } catch (error) {
      console.error('Error fetching lead:', error)
      showErrorAlert('Error loading lead data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setSaving(true)
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const response = await fetch(`${baseUrl}/api/leads-supabase/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        showSuccessAlert('Lead updated successfully!')
        router.push(`/leads/${leadId}`)
      } else {
        const error = await response.json()
        showErrorAlert(`Error updating lead: ${error.error}`)
      }
    } catch (error) {
      console.error('Error updating lead:', error)
      showErrorAlert('Error updating lead. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
          <p className="mt-4 text-gray-600">Loading lead data...</p>
        </div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Lead not found</p>
          <Button asChild className="mt-4">
            <Link href="/leads">Back to Leads</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/leads/${leadId}`}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Lead
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Lead</h1>
                <p className="text-gray-600">Update lead information</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
            <CardDescription>
              Update the lead details below
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Company Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="company">Company *</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="brand">Brand *</Label>
                  <Select value={formData.brand} onValueChange={(value) => handleChange('brand', value)}>
                    <SelectTrigger>
                      <SelectValue />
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
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                  />
                </div>
              </div>

              {/* Lead Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="dataSource">Data Source</Label>
                  <Select value={formData.dataSource} onValueChange={(value) => handleChange('dataSource', value)}>
                    <SelectTrigger>
                      <SelectValue />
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
                  <Label htmlFor="leadScore">Lead Score</Label>
                  <Input
                    id="leadScore"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.leadScore}
                    onChange={(e) => handleChange('leadScore', parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Market Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="marketSegment">Market Segment</Label>
                  <Select value={formData.marketSegment} onValueChange={(value) => handleChange('marketSegment', value)}>
                    <SelectTrigger>
                      <SelectValue />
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
                  <Label htmlFor="contactRole">Contact Role</Label>
                  <Select value={formData.contactRole} onValueChange={(value) => handleChange('contactRole', value)}>
                    <SelectTrigger>
                      <SelectValue />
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
              </div>

              {/* Address Information */}
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Street address"
                />
              </div>

              {/* Location Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode}
                    onChange={(e) => handleChange('zipCode', e.target.value)}
                    placeholder="12345"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => handleChange('country', e.target.value)}
                    placeholder="US"
                  />
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <Label htmlFor="productInterest">Product Interest</Label>
                <Textarea
                  id="productInterest"
                  value={formData.productInterest}
                  onChange={(e) => handleChange('productInterest', e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="qualificationNotes">Qualification Notes</Label>
                <Textarea
                  id="qualificationNotes"
                  value={formData.qualificationNotes}
                  onChange={(e) => handleChange('qualificationNotes', e.target.value)}
                  rows={4}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" asChild>
                  <Link href={`/leads/${leadId}`}>Cancel</Link>
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}