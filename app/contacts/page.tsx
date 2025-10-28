'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, User, Mail, Phone, Building2, Eye, Edit, Trash2, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Contact {
  id: string
  firstName: string
  lastName: string
  title?: string
  email?: string
  phone?: string
  address?: string
  brand?: string
  dataSource?: string
  isPrimary?: boolean
  accountId?: string
  Account?: {
    id: string
    name: string
    type: string
  }
  createdAt: string
  updatedAt: string
}

const statusIcons = {
  PRIMARY: CheckCircle,
  SECONDARY: User,
  PENDING: Clock,
  ERROR: XCircle,
  SYNCING: RefreshCw
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  useEffect(() => {
    fetchContacts()
  }, [])

  const fetchContacts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/contacts-supabase')
      const data = await response.json()
      
      if (response.ok) {
        setContacts(data.contacts || [])
      } else {
        console.error('Failed to fetch contacts:', data.error)
      }
    } catch (error) {
      console.error('Error fetching contacts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (contactId: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) {
      return
    }

    try {
      const response = await fetch(`/api/contacts-supabase/${contactId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setContacts(contacts.filter(contact => contact.id !== contactId))
      } else {
        const data = await response.json()
        showErrorAlert(`Failed to delete contact: ${data.error}`)
      }
    } catch (error) {
      console.error('Error deleting contact:', error)
      showErrorAlert('Failed to delete contact')
    }
  }

  const filteredContacts = contacts.filter(contact =>
    contact.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.phone?.includes(searchTerm)
  )

  const getStatusIcon = (contact: Contact) => {
    if (contact.isPrimary) return statusIcons.PRIMARY
    return statusIcons.SECONDARY
  }

  const getStatusColor = (contact: Contact) => {
    if (contact.isPrimary) return 'bg-green-100 text-green-800'
    return 'bg-gray-100 text-gray-800'
  }

  const getStatusText = (contact: Contact) => {
    if (contact.isPrimary) return 'Primary'
    return 'Secondary'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading contacts...</p>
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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Contacts</h1>
            <p className="text-gray-600">Manage your customer contacts</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search contacts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contacts</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contacts.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Primary Contacts</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {contacts.filter(c => c.isPrimary).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">With Email</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {contacts.filter(c => c.email).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">With Phone</CardTitle>
              <Phone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {contacts.filter(c => c.phone).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contacts Table */}
        <Card>
          <CardContent className="p-0">
            <div className="w-full">
              <table className="w-full table-auto">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/6">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/8">Title</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/6">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/8">Phone</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">Brand</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">Created</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900 w-1/8">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredContacts.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center py-12 text-gray-500">
                        {searchTerm ? 'No contacts found matching your search criteria' : 'No contacts found'}
                      </td>
                    </tr>
                  ) : (
                    filteredContacts.map((contact) => {
                      const StatusIcon = getStatusIcon(contact)
                      return (
                        <tr 
                          key={contact.id} 
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => {
                            console.log('🖱️ [CONTACT ROW CLICK]', {
                              contactId: contact.id,
                              contactName: `${contact.firstName} ${contact.lastName}`,
                              timestamp: new Date().toISOString()
                            })
                            window.location.href = `/contacts/${contact.id}`
                          }}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                <User className="h-4 w-4 text-blue-600" />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {contact.firstName} {contact.lastName}
                                </div>
                                {contact.jobTitle && (
                                  <div className="text-xs text-gray-500">{contact.jobTitle}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {contact.title || '-'}
                          </td>
                          <td className="px-6 py-4">
                            {contact.email ? (
                              <div className="flex items-center text-sm text-gray-900">
                                <Mail className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="truncate">{contact.email}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-500">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {contact.phone ? (
                              <div className="flex items-center text-sm text-gray-900">
                                <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                <span>{contact.phone}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-500">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {contact.brand || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {contact.role || '-'}
                          </td>
                          <td className="px-6 py-4">
                            <Badge className={`text-xs ${getStatusColor(contact)}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {getStatusText(contact)}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(contact.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div 
                              className="flex items-center justify-end space-x-1"
                              onClick={(e) => {
                                e.stopPropagation()
                                console.log('🖱️ [CONTACT ACTIONS CLICK]', {
                                  contactId: contact.id,
                                  timestamp: new Date().toISOString()
                                })
                              }}
                            >
                              <Button variant="outline" size="sm" asChild className="h-8 w-8 p-0">
                                <Link href={`/contacts/${contact.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button variant="outline" size="sm" asChild className="h-8 w-8 p-0">
                                <Link href={`/contacts/${contact.id}/edit`}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDelete(contact.id)
                                }}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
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
