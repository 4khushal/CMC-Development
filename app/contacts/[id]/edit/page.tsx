'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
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

interface Account {
  id: string
  name: string
  type: string
}

export default function EditContactPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [accounts, setAccounts] = useState<Account[]>([])

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    title: '',
    email: '',
    phone: '',
    address: '',
    brand: '',
    dataSource: 'WEBSITE',
    jobTitle: '',
    role: 'HOMEOWNER',
    isPrimary: false,
    accountId: ''
  })

  useEffect(() => {
    if (params.id) {
      fetchContact(params.id as string)
      fetchAccounts()
    }
  }, [params.id])

  const fetchContact = async (contactId: string) => {
    try {
      setFetching(true)
      const response = await fetch(`/api/contacts-supabase/${contactId}`)
      const data = await response.json()
      
      if (response.ok) {
        const contact = data.contact
        setFormData({
          firstName: contact.firstName || '',
          lastName: contact.lastName || '',
          title: contact.title || '',
          email: contact.email || '',
          phone: contact.phone || '',
          address: contact.address || '',
          brand: contact.brand || '',
          dataSource: contact.dataSource || 'WEBSITE',
          jobTitle: contact.jobTitle || '',
          role: contact.role || 'HOMEOWNER',
          isPrimary: contact.isPrimary || false,
          accountId: contact.accountId || ''
        })
      } else {
        setError(data.error || 'Failed to fetch contact')
      }
    } catch (error) {
      console.error('Error fetching contact:', error)
      setError('Failed to fetch contact')
    } finally {
      setFetching(false)
    }
  }

  const fetchAccounts = async () => {
    try {
      const response = await fetch('/api/accounts-supabase')
      const data = await response.json()
      
      if (response.ok) {
        setAccounts(data.accounts || [])
      }
    } catch (error) {
      console.error('Error fetching accounts:', error)
    }
  }

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/contacts-supabase/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/contacts/${params.id}`)
      } else {
        setError(data.error || 'Failed to update contact')
      }
    } catch (error) {
      console.error('Error updating contact:', error)
      setError('Failed to update contact')
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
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

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
            <p className="text-gray-600 mb-8">{error}</p>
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
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/contacts/${params.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Contact
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Contact</h1>
              <p className="text-gray-600">Update contact information</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Essential contact details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleChange('firstName', e.target.value)}
                      required
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleChange('lastName', e.target.value)}
                      required
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="e.g., Mr., Mrs., Dr."
                  />
                </div>

                <div>
                  <Label htmlFor="jobTitle">Job Title</Label>
                  <Input
                    id="jobTitle"
                    value={formData.jobTitle}
                    onChange={(e) => handleChange('jobTitle', e.target.value)}
                    placeholder="e.g., Manager, Director"
                  />
                </div>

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
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
                <CardDescription>
                  Contact preferences and categorization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>

                <div>
                  <Label htmlFor="accountId">Account</Label>
                  <Select value={formData.accountId} onValueChange={(value) => handleChange('accountId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Account</SelectItem>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} ({account.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="brand">Brand</Label>
                    <Select value={formData.brand} onValueChange={(value) => handleChange('brand', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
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
                    <Label htmlFor="dataSource">Data Source</Label>
                    <Select value={formData.dataSource} onValueChange={(value) => handleChange('dataSource', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="WEBSITE">Website</SelectItem>
                        <SelectItem value="BIGCOMMERCE">BigCommerce</SelectItem>
                        <SelectItem value="META">Meta</SelectItem>
                        <SelectItem value="GOOGLE">Google</SelectItem>
                        <SelectItem value="REFERRAL">Referral</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={formData.role} onValueChange={(value) => handleChange('role', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HOMEOWNER">Homeowner</SelectItem>
                      <SelectItem value="ARCHITECT">Architect</SelectItem>
                      <SelectItem value="CONTRACTOR">Contractor</SelectItem>
                      <SelectItem value="DESIGNER">Designer</SelectItem>
                      <SelectItem value="DISTRIBUTOR">Distributor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPrimary"
                    checked={formData.isPrimary}
                    onChange={(e) => handleChange('isPrimary', e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="isPrimary">Primary Contact</Label>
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
              <Link href={`/contacts/${params.id}`}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating Contact...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Update Contact
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
