'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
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
  createdAt: string
  productInterest: string
  qualificationNotes: string
}

interface ConversionData {
  accountName: string
  accountType: 'CUSTOMER' | 'PROSPECT' | 'PARTNER'
  accountWebsite: string
  contactFirstName: string
  contactLastName: string
  contactEmail: string
  contactPhone: string
  contactTitle: string
  contactRole: 'ARCHITECT' | 'CONTRACTOR' | 'DESIGNER' | 'HOMEOWNER' | 'DISTRIBUTOR'
  brandPreference: string
  marketingOptIn: boolean
  opportunityUseCase: string
  opportunityEstimatedInstallDate: string
  opportunityBudget: number
  opportunityPrimaryBrand: 'APU' | 'PU' | 'SBS' | 'WB' | 'SY' | 'HL' | ''
}

export default function ConvertLeadPage() {
  const params = useParams()
  const router = useRouter()
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(true)
  const [converting, setConverting] = useState(false)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [converted, setConverted] = useState(false)
  const [convertedOpportunity, setConvertedOpportunity] = useState<any>(null)
  const [acumaticaStatus, setAcumaticaStatus] = useState<string | null>(null)
  const [formData, setFormData] = useState<ConversionData>({
    accountName: '',
    accountType: 'CUSTOMER',
    accountWebsite: '',
    contactFirstName: '',
    contactLastName: '',
    contactEmail: '',
    contactPhone: '',
    contactTitle: '',
    contactRole: 'ARCHITECT',
    brandPreference: '',
    marketingOptIn: false,
    opportunityUseCase: '',
    opportunityEstimatedInstallDate: '',
    opportunityBudget: 0,
    opportunityPrimaryBrand: ''
  })

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const response = await fetch(`/api/leads-supabase/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          const foundLead = data.lead
          if (foundLead) {
            setLead(foundLead)
            // Pre-populate form with lead data
            setFormData(prev => ({
              ...prev,
              accountName: foundLead.company,
              contactFirstName: foundLead.firstName,
              contactLastName: foundLead.lastName,
              contactEmail: foundLead.email,
              contactPhone: foundLead.phone,
              contactTitle: foundLead.contactRole,
              opportunityPrimaryBrand: foundLead.brand as any,
              opportunityUseCase: foundLead.productInterest || '',
              brandPreference: foundLead.brand
            }))
          }
        } else {
          console.error('Lead not found:', response.status)
        }
      } catch (error) {
        console.error('Error fetching lead:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLead()
  }, [params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setConverting(true)

    try {
      // Create opportunity data
      const opportunityData = {
        accountName: formData.accountName,
        primaryContactName: `${formData.contactFirstName} ${formData.contactLastName}`,
        primaryContactEmail: formData.contactEmail,
        primaryContactPhone: formData.contactPhone,
        stage: 'PROSPECTING',
        amount: formData.opportunityBudget || 0,
        probability: 25,
        closeDate: formData.opportunityEstimatedInstallDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        branch: formData.opportunityPrimaryBrand,
        useCase: formData.opportunityUseCase,
        description: formData.opportunityUseCase,
        leadId: params.id
      }

      // Convert lead using the lead conversion API
      const conversionData = {
        accountName: formData.accountName,
        accountType: formData.accountType,
        accountWebsite: formData.accountWebsite,
        branch: formData.opportunityPrimaryBrand,
        opportunityName: `Opportunity for ${formData.contactFirstName} ${formData.contactLastName}`,
        opportunityStage: 'PROSPECTING',
        opportunityAmount: formData.opportunityBudget || 0,
        opportunityCloseDate: formData.opportunityEstimatedInstallDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        opportunityProbability: 25,
        opportunityDescription: formData.opportunityUseCase || 'Lead conversion'
      }

      const response = await fetch(`/api/leads-supabase/${params.id}/convert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(conversionData),
      })

      if (response.ok) {
        const result = await response.json()
        console.log('Conversion result:', result)
        
        // Set the converted opportunity from the new API response structure
        if (result.data && result.data.opportunity) {
          setConvertedOpportunity(result.data.opportunity)
        }
        setConverted(true)
        
        // Handle Acumatica sync status
        if (result.data && result.data.acumatica) {
          if (result.data.acumatica.success) {
            setAcumaticaStatus(`✅ Successfully synced with Acumatica (Customer ID: ${result.data.acumatica.customerId})`)
          } else if (result.data.acumatica.error) {
            setAcumaticaStatus(`⚠️ Local conversion successful but Acumatica sync failed: ${result.data.acumatica.error}`)
          } else {
            setAcumaticaStatus('ℹ️ Lead converted locally (Acumatica sync pending)')
          }
        }
        
        // Redirect to opportunities after 5 seconds to show status
        setTimeout(() => {
          router.push('/opportunities')
        }, 5000)
      } else {
        const errorData = await response.json()
        console.error('Conversion failed:', errorData)
        showErrorAlert(`Failed to convert lead: ${errorData.error || 'Please try again.'}`)
      }
    } catch (error) {
      console.error('Error converting lead:', error)
      showErrorAlert('An error occurred while converting the lead.')
    } finally {
      setConverting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading lead...</p>
        </div>
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Lead Not Found</h1>
          <p className="text-gray-600 mb-4">The lead you&apos;re trying to convert doesn&apos;t exist.</p>
          <Button asChild>
            <Link href="/leads">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Leads
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  if (converted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Lead Converted Successfully!</h1>
          <p className="text-gray-600 mb-4">
            <strong>{lead.firstName} {lead.lastName}</strong> from <strong>{lead.company}</strong> has been converted to an opportunity.
          </p>
          {acumaticaStatus && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                <strong>Acumatica Sync Status:</strong> {acumaticaStatus}
              </p>
            </div>
          )}
          {convertedOpportunity && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-green-800">
                <strong>Opportunity ID:</strong> {convertedOpportunity.id}
              </p>
              <p className="text-sm text-green-800">
                <strong>Amount:</strong> ${convertedOpportunity.amount?.toLocaleString() || '0'}
              </p>
              <p className="text-sm text-green-800">
                <strong>Stage:</strong> {convertedOpportunity.stage}
              </p>
            </div>
          )}
          
          <p className="text-sm text-gray-500 mb-4">Redirecting to opportunities in 2 seconds...</p>
          <Button asChild>
            <Link href="/opportunities">View Opportunities</Link>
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
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" asChild>
              <Link href={`/leads/${params.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Lead
              </Link>
            </Button>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Convert Lead</h1>
            <p className="text-gray-600">
              Converting {lead.firstName} {lead.lastName} from {lead.company}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>
                Create a new account for this lead
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="accountName">Account Name *</Label>
                  <Input
                    id="accountName"
                    value={formData.accountName}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="accountType">Account Type *</Label>
                  <Select
                    value={formData.accountType}
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, accountType: value }))}
                  >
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
                <div className="md:col-span-2">
                  <Label htmlFor="accountWebsite">Website</Label>
                  <Input
                    id="accountWebsite"
                    type="url"
                    value={formData.accountWebsite}
                    onChange={(e) => setFormData(prev => ({ ...prev, accountWebsite: e.target.value }))}
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>
                Primary contact details for this account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contactFirstName">First Name *</Label>
                  <Input
                    id="contactFirstName"
                    value={formData.contactFirstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactFirstName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactLastName">Last Name *</Label>
                  <Input
                    id="contactLastName"
                    value={formData.contactLastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactLastName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactEmail">Email *</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Phone *</Label>
                  <Input
                    id="contactPhone"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactTitle">Title</Label>
                  <Input
                    id="contactTitle"
                    value={formData.contactTitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactTitle: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="contactRole">Role *</Label>
                  <Select
                    value={formData.contactRole}
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, contactRole: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ARCHITECT">Architect</SelectItem>
                      <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                      <SelectItem value="DESIGNER">Designer</SelectItem>
                      <SelectItem value="HOMEOWNER">Homeowner</SelectItem>
                      <SelectItem value="DISTRIBUTOR">Distributor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Opportunity Information */}
          <Card>
            <CardHeader>
              <CardTitle>Opportunity Information</CardTitle>
              <CardDescription>
                Details about the sales opportunity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="opportunityPrimaryBrand">Primary Brand</Label>
                  <Select
                    value={formData.opportunityPrimaryBrand}
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, opportunityPrimaryBrand: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a brand" />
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
                <div>
                  <Label htmlFor="opportunityBudget">Budget</Label>
                  <Input
                    id="opportunityBudget"
                    type="number"
                    value={formData.opportunityBudget}
                    onChange={(e) => setFormData(prev => ({ ...prev, opportunityBudget: Number(e.target.value) }))}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="opportunityEstimatedInstallDate">Estimated Install Date</Label>
                  <Input
                    id="opportunityEstimatedInstallDate"
                    type="date"
                    value={formData.opportunityEstimatedInstallDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, opportunityEstimatedInstallDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="brandPreference">Brand Preference</Label>
                  <Input
                    id="brandPreference"
                    value={formData.brandPreference}
                    onChange={(e) => setFormData(prev => ({ ...prev, brandPreference: e.target.value }))}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="opportunityUseCase">Use Case</Label>
                  <Textarea
                    id="opportunityUseCase"
                    value={formData.opportunityUseCase}
                    onChange={(e) => setFormData(prev => ({ ...prev, opportunityUseCase: e.target.value }))}
                    placeholder="Describe the use case for this opportunity..."
                    rows={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" asChild>
              <Link href={`/leads/${params.id}`}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={converting}>
              {converting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Converting...
                </>
              ) : (
                'Convert Lead'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}