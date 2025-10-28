'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit, Trash2, Mail, Phone, MapPin, Building2, User, Calendar, CheckCircle } from 'lucide-react'
import Link from 'next/link'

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
  jobTitle?: string
  role?: string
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

export default function ContactDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [contact, setContact] = useState<Contact | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  useEffect(() => {
    if (params.id) {
      fetchContact(params.id as string)
    }
  }, [params.id])

  const fetchContact = async (contactId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/contacts-supabase/${contactId}`)
      const data = await response.json()
      
      if (response.ok) {
        setContact(data.contact)
      } else {
        setError(data.error || 'Failed to fetch contact')
      }
    } catch (error) {
      console.error('Error fetching contact:', error)
      setError('Failed to fetch contact')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!contact || !confirm('Are you sure you want to delete this contact?')) {
      return
    }

    try {
      const response = await fetch(`/api/contacts-supabase/${contact.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        router.push('/contacts')
      } else {
        const data = await response.json()
        showErrorAlert(`Failed to delete contact: ${data.error}`)
      }
    } catch (error) {
      console.error('Error deleting contact:', error)
      showErrorAlert('Failed to delete contact')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading contact...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !contact) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Contact Not Found</h1>
            <p className="text-gray-600 mb-8">{error || 'The contact you are looking for does not exist.'}</p>
            <Button asChild>
              <Link href="/contacts">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Contacts
              </Link>
            </Button>
          </div>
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
                <Link href="/contacts">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Contacts
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {contact.firstName} {contact.lastName}
                </h1>
                <p className="text-gray-600">
                  {contact.title && `${contact.title} • `}
                  {contact.jobTitle || 'Contact Details'}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" asChild>
                <Link href={`/contacts/${contact.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
              <Button variant="outline" onClick={handleDelete} className="text-red-600 hover:text-red-700">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">First Name</label>
                    <p className="text-lg">{contact.firstName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Last Name</label>
                    <p className="text-lg">{contact.lastName}</p>
                  </div>
                </div>
                
                {contact.title && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Title</label>
                    <p className="text-lg">{contact.title}</p>
                  </div>
                )}
                
                {contact.jobTitle && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Job Title</label>
                    <p className="text-lg">{contact.jobTitle}</p>
                  </div>
                )}
                
                {contact.role && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Role</label>
                    <p className="text-lg capitalize">{contact.role.toLowerCase()}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Contact Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Mail className="h-5 w-5 mr-2" />
                  Contact Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {contact.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-lg">{contact.email}</p>
                    </div>
                  </div>
                )}
                
                {contact.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone</label>
                      <p className="text-lg">{contact.phone}</p>
                    </div>
                  </div>
                )}
                
                {contact.address && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Address</label>
                      <p className="text-lg">{contact.address}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Account Information */}
            {contact.Account && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Building2 className="h-5 w-5 mr-2" />
                    Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3">
                    <Building2 className="h-4 w-4 text-gray-400" />
                    <div>
                      <label className="text-sm font-medium text-gray-500">Account</label>
                      <p className="text-lg">
                        <Link 
                          href={`/accounts/${contact.Account.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {contact.Account.name}
                        </Link>
                        <span className="text-gray-500 ml-2">({contact.Account.type})</span>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  {contact.isPrimary ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <User className="h-5 w-5 text-gray-400" />
                  )}
                  <span className="font-medium">
                    {contact.isPrimary ? 'Primary Contact' : 'Secondary Contact'}
                  </span>
                </div>
                
                {contact.brand && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Brand</label>
                    <Badge variant="outline" className="mt-1">
                      {contact.brand}
                    </Badge>
                  </div>
                )}
                
                {contact.dataSource && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Data Source</label>
                    <Badge variant="outline" className="mt-1">
                      {contact.dataSource}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-sm">
                    {new Date(contact.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="text-sm">
                    {new Date(contact.updatedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
