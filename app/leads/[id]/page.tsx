import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit, MoreHorizontal } from 'lucide-react'
import Link from 'next/link'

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
  productInterest?: string
  qualificationNotes?: string
  city?: string
  state?: string
  country?: string
}

// Server-side data fetching
async function getLead(id: string): Promise<Lead | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/leads-supabase/${id}`, {
      cache: 'no-store'
    })
    if (response.ok) {
      const data = await response.json()
      return data.lead || null
    }
  } catch (error) {
    console.error('Error fetching lead:', error)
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

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
  const lead = await getLead(params.id)

  if (!lead) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Lead Not Found</h1>
          <p className="text-gray-600 mb-4">The lead with ID &quot;{params.id}&quot; doesn&apos;t exist.</p>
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
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>
                  Primary contact details for this lead
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="text-sm text-gray-900">{lead.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p className="text-sm text-gray-900">{lead.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Role</label>
                    <p className="text-sm text-gray-900">{lead.contactRole}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="text-sm text-gray-900">{lead.address || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Location</label>
                    <p className="text-sm text-gray-900">
                      {[lead.city, lead.state, lead.zipCode, lead.country].filter(Boolean).join(', ') || 'Not specified'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>
                  Details about the lead&apos;s organization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Company</label>
                    <p className="text-sm text-gray-900">{lead.company}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Market Segment</label>
                    <p className="text-sm text-gray-900">{lead.marketSegment}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Data Source</label>
                    <p className="text-sm text-gray-900">{lead.dataSource}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Brand</label>
                    <Badge className={brandColors[lead.brand as keyof typeof brandColors]}>
                      {lead.brand}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product Interest */}
            <Card>
              <CardHeader>
                <CardTitle>Product Interest</CardTitle>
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
                <CardTitle>Status & Score</CardTitle>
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
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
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
                    Convert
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