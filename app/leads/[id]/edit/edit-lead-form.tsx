'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAlertModals } from '@/lib/alert-utils'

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
  productInterest: string
  qualificationNotes: string
  duplicateConfidence: number
  ownerCode?: string
  createdAt: string
  updatedAt: string
}

interface EditLeadFormProps {
  lead: Lead
}

export default function EditLeadForm({ lead }: EditLeadFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  // Form state
  const [formData, setFormData] = useState({
    firstName: lead.firstName,
    lastName: lead.lastName,
    company: lead.company,
    email: lead.email,
    phone: lead.phone,
    brand: lead.brand,
    status: lead.status,
    dataSource: lead.dataSource,
    marketSegment: lead.marketSegment,
    contactRole: lead.contactRole,
    productInterest: lead.productInterest,
    qualificationNotes: lead.qualificationNotes,
    ownerCode: lead.ownerCode || ''
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const updatedLead = {
        ...formData,
        leadScore: lead.leadScore, // Keep existing score
        duplicateConfidence: lead.duplicateConfidence, // Keep existing confidence
        updatedAt: new Date().toISOString()
      }

      console.log('Updating lead:', updatedLead)
      
      // Make PATCH request to update the lead
      const response = await fetch(`/api/leads/${lead.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedLead),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update lead')
      }

      const result = await response.json()
      console.log('Lead updated successfully:', result)
      
      // Redirect back to lead detail
      router.push(`/leads/${lead.id}`)
    } catch (error) {
      console.error('Error updating lead:', error)
      showErrorAlert(`Error updating lead: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Update the lead's contact details and basic information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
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
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="brand">Brand</Label>
              <Select value={formData.brand} onValueChange={(value) => handleInputChange('brand', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="APU">APU</SelectItem>
                  <SelectItem value="PU">PU</SelectItem>
                  <SelectItem value="EPDM">EPDM</SelectItem>
                  <SelectItem value="TPO">TPO</SelectItem>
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
          <CardDescription>Update the lead's status and classification</CardDescription>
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
                  <SelectItem value="NEW">New</SelectItem>
                  <SelectItem value="CONTACTED">Contacted</SelectItem>
                  <SelectItem value="QUALIFIED">Qualified</SelectItem>
                  <SelectItem value="UNQUALIFIED">Unqualified</SelectItem>
                  <SelectItem value="CONVERTED">Converted</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dataSource">Data Source</Label>
              <Select value={formData.dataSource} onValueChange={(value) => handleInputChange('dataSource', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select data source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WEBSITE">Website</SelectItem>
                  <SelectItem value="REFERRAL">Referral</SelectItem>
                  <SelectItem value="COLD_CALL">Cold Call</SelectItem>
                  <SelectItem value="TRADE_SHOW">Trade Show</SelectItem>
                  <SelectItem value="SOCIAL_MEDIA">Social Media</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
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
                  <SelectItem value="RESIDENTIAL">Residential</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                  <SelectItem value="INDUSTRIAL">Industrial</SelectItem>
                  <SelectItem value="GOVERNMENT">Government</SelectItem>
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
                  <SelectItem value="ARCHITECT">Architect</SelectItem>
                  <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                  <SelectItem value="BUILDER">Builder</SelectItem>
                  <SelectItem value="PROPERTY_MANAGER">Property Manager</SelectItem>
                  <SelectItem value="DECISION_MAKER">Decision Maker</SelectItem>
                  <SelectItem value="INFLUENCER">Influencer</SelectItem>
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
          </div>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
          <CardDescription>Add notes and interests for this lead</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
              rows={4}
            />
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




