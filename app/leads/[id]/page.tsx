import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit, MoreHorizontal, User, MapPin, Building, Phone, Mail, Calendar, Target, Users } from 'lucide-react'
import Link from 'next/link'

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
  createdAt: string
  updatedAt: string
  productInterest?: string
  qualificationNotes?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  address?: string
  jobTitle?: string
  assignedTo?: string
  ownerCode?: string
  duplicateConfidence?: number
}

// Server-side data fetching
async function getLead(id: string): Promise<Lead | null> {
  try {
    // Try to get the base URL from environment or use localhost
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    
    console.log('Fetching lead with ID:', id)
    console.log('Using base URL:', baseUrl)
    
    // Add retry logic for better reliability
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`Attempt ${attempt} to fetch lead ${id}`)
        
        const response = await fetch(`${baseUrl}/api/leads-supabase/${id}`, {
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        console.log('Response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Lead data received:', data)
          return data.lead || null
        } else if (response.status === 404) {
          console.log('Lead not found (404)')
          return null
        } else {
          const errorText = await response.text()
          console.error(`API Error (attempt ${attempt}):`, response.status, errorText)
          lastError = new Error(`API Error: ${response.status} - ${errorText}`)
        }
      } catch (error) {
        console.error(`Fetch error (attempt ${attempt}):`, error)
        lastError = error as Error
        
        // Wait before retry (exponential backoff)
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, attempt * 1000))
        }
      }
    }
    
    console.error('All attempts failed, last error:', lastError)
  } catch (error) {
    console.error('Error in getLead function:', error)
  }
  return null
}

const statusColors = {
  NEW: 'bg-blue-100 text-blue-800',
  WORKING: 'bg-yellow-100 text-yellow-800',
  NURTURE: 'bg-purple-100 text-purple-800',
  QUALIFIED: 'bg-green-100 text-green-800',
  CONVERTED: 'bg-gray-100 text-gray-800',
  LOST: 'bg-red-100 text-red-800'
}

const brandColors = {
  APU: 'bg-blue-100 text-blue-800',
  PU: 'bg-green-100 text-green-800',
  SBS: 'bg-purple-100 text-purple-800',
  WB: 'bg-orange-100 text-orange-800',
  SY: 'bg-cyan-100 text-cyan-800',
  HL: 'bg-pink-100 text-pink-800'
}

// Helper function to get salesperson name
function getSalespersonName(ownerCode?: string): string {
  if (!ownerCode) return 'Not assigned'
  const salesperson = salespersonIds.find(s => s.value === ownerCode)
  return salesperson ? salesperson.label : ownerCode
}

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
  console.log('LeadDetailPage rendering for ID:', params.id)
  
  const lead = await getLead(params.id)
  
  console.log('Lead data in component:', lead)

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Lead Not Found</h1>
          <p className="text-gray-600 mb-4">The lead with ID &quot;{params.id}&quot; doesn&apos;t exist or could not be loaded.</p>
          <p className="text-sm text-gray-500 mb-4">This might be due to a server error or the lead being deleted.</p>
          <div className="space-y-2">
            <Button asChild>
              <Link href="/leads">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Leads
              </Link>
            </Button>
            <div className="text-xs text-gray-400">
              <p>If this lead should exist, try refreshing the page.</p>
              <p>Server time: {new Date().toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" asChild>
              <Link href="/leads">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Leads
              </Link>
            </Button>
          </div>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {lead.firstName} {lead.lastName}
              </h1>
              <p className="text-gray-600">{lead.company}</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" asChild>
                <Link href={`/leads/${lead.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
              <Button variant="outline">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Contact Information
                </CardTitle>
                <CardDescription>
                  Primary contact details for this lead
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-gray-400 mt-1" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-sm text-gray-900">{lead.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-gray-400 mt-1" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone</label>
                      <p className="text-sm text-gray-900">{lead.phone || 'Not provided'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Job Title</label>
                    <p className="text-sm text-gray-900">{lead.jobTitle || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Contact Role</label>
                    <p className="text-sm text-gray-900">{lead.contactRole || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="text-sm text-gray-900">{lead.address || 'Not specified'}</p>
                    <p className="text-sm text-gray-900 mt-1">
                      {[lead.city, lead.state, lead.zipCode, lead.country].filter(Boolean).join(', ') || 'Location not specified'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Company Information
                </CardTitle>
                <CardDescription>
                  Details about the lead&apos;s organization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Company</label>
                    <p className="text-sm text-gray-900">{lead.company || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Market Segment</label>
                    <p className="text-sm text-gray-900">{lead.marketSegment || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Data Source</label>
                    <p className="text-sm text-gray-900">{lead.dataSource || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Brand</label>
                    <div className="mt-1">
                      <Badge className={brandColors[lead.brand as keyof typeof brandColors]}>
                        {lead.brand}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Assignment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Assignment Information
                </CardTitle>
                <CardDescription>
                  Lead assignment and salesperson details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Assigned To</label>
                    <p className="text-sm text-gray-900 font-medium">{lead.assignedTo || 'Not assigned'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Salesperson ID</label>
                    <p className="text-sm text-gray-900">{getSalespersonName(lead.ownerCode)}</p>
                  </div>
                </div>
                {lead.duplicateConfidence !== undefined && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Duplicate Confidence</label>
                    <div className="mt-1">
                      <div className="text-sm text-gray-900">
                        {Math.round(lead.duplicateConfidence * 100)}%
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-orange-500 h-2 rounded-full" 
                          style={{ width: `${lead.duplicateConfidence * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Product Interest */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Product Interest
                </CardTitle>
                <CardDescription>
                  What products or services this lead is interested in
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-900">{lead.productInterest || 'Not specified'}</p>
              </CardContent>
            </Card>

            {/* Qualification Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Qualification Notes</CardTitle>
                <CardDescription>
                  Additional notes and qualification details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-900">{lead.qualificationNotes || 'No notes available'}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status & Score */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Status & Score
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                      {lead.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Lead Score</label>
                  <div className="mt-1">
                    <div className="text-2xl font-bold text-gray-900">{lead.leadScore}</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${lead.leadScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Brand</label>
                  <div className="mt-1">
                    <Badge className={brandColors[lead.brand as keyof typeof brandColors]}>
                      {lead.brand}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Timeline
                </CardTitle>
                <CardDescription>
                  Key dates and events
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Lead Created</p>
                      <p className="text-xs text-gray-500">
                        {new Date(lead.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  {lead.updatedAt && lead.updatedAt !== lead.createdAt && (
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Last Updated</p>
                        <p className="text-xs text-gray-500">
                          {new Date(lead.updatedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>
                  Available actions for this lead
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" asChild>
                  <Link href={`/leads/${lead.id}/convert`}>
                    Convert Lead
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/leads/${lead.id}/edit`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Lead
                  </Link>
                </Button>
                <Button variant="outline" className="w-full">
                  Send Email
                </Button>
                <Button variant="outline" className="w-full">
                  Schedule Call
                </Button>
                <Button variant="outline" className="w-full">
                  Add Note
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}