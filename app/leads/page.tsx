'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, MoreHorizontal, RefreshCw, Edit, Trash2, Search } from 'lucide-react'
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

export default function LeadsPage() {
  const router = useRouter()
  const [leads, setLeads] = useState<Lead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  // Fetch leads on component mount
  useEffect(() => {
    fetchLeads()
  }, [])

  // Filter leads based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredLeads(leads)
    } else {
      const filtered = leads.filter(lead => 
        lead.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.dataSource.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.marketSegment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.contactRole.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredLeads(filtered)
    }
  }, [leads, searchTerm])

  const fetchLeads = async () => {
    try {
      setLoading(true)
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const response = await fetch(`${baseUrl}/api/leads-supabase`)
      if (response.ok) {
        const data = await response.json()
        setLeads(data.leads || [])
        setFilteredLeads(data.leads || [])
      }
    } catch (error) {
      console.error('Error fetching leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (leadId: string) => {
    if (!confirm('Are you sure you want to delete this lead? This action cannot be undone.')) {
      return
    }

    try {
      setDeleting(leadId)
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const response = await fetch(`${baseUrl}/api/leads-supabase/${leadId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        // Remove lead from state
        const updatedLeads = leads.filter(lead => lead.id !== leadId)
        setLeads(updatedLeads)
        setFilteredLeads(updatedLeads)
      } else {
        const error = await response.json()
        alert(`Error deleting lead: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting lead:', error)
      alert('Error deleting lead. Please try again.')
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading leads...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Leads</h1>
              <p className="text-gray-600">Manage and track your sales leads</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={fetchLeads} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button asChild>
                <Link href="/leads/new">
                  <Plus className="h-4 w-4 mr-2" />
                  New Lead
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search leads by name, company, email, phone, brand, status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {searchTerm && (
              <p className="text-sm text-gray-500 mt-2">
                Showing {filteredLeads.length} of {leads.length} leads
              </p>
            )}
          </CardContent>
        </Card>


        {/* Leads Table */}
        <Card>
          <CardHeader>
            <CardTitle>Leads ({filteredLeads.length})</CardTitle>
            <CardDescription>
              {searchTerm ? 'Filtered leads based on your search' : 'A list of all leads in your system'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Company</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Contact</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Brand</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Score</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-500">
                        {searchTerm ? 'No leads found matching your search criteria' : 'No leads found'}
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead: any) => (
                    <tr key={lead.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {lead.firstName} {lead.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {lead.contactRole}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900">{lead.company}</div>
                        <div className="text-sm text-gray-500">{lead.marketSegment}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900">{lead.email}</div>
                        <div className="text-sm text-gray-500">{lead.phone}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={brandColors[lead.brand as keyof typeof brandColors]}>
                          {lead.brand}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                          {lead.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm font-medium text-gray-900">{lead.leadScore}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/leads/${lead.id}`}>View</Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/leads/${lead.id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDelete(lead.id)}
                            disabled={deleting === lead.id}
                            className="text-red-600 hover:text-red-700"
                          >
                            {deleting === lead.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}