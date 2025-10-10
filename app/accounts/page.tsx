'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Search, Building2, Users, Target, ShoppingCart, Eye, Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface Account {
  id: string
  name: string
  type: string
  website?: string
  primaryBrand: string
  customerId?: string
  acumaticaStatus?: string
  createdAt: string
  contacts?: any[]
  opportunities?: any[]
  _count?: {
    contacts: number
    opportunities: number
    orders: number
  }
}

const typeColors = {
  CUSTOMER: 'bg-green-100 text-green-800',
  PROSPECT: 'bg-blue-100 text-blue-800',
  PARTNER: 'bg-purple-100 text-purple-800'
}

const brandColors = {
  APU: 'bg-red-100 text-red-800',
  PU: 'bg-blue-100 text-blue-800',
  SBS: 'bg-green-100 text-green-800',
  WB: 'bg-purple-100 text-purple-800',
  SY: 'bg-orange-100 text-orange-800',
  HL: 'bg-cyan-100 text-cyan-800'
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: ''
  })

  useEffect(() => {
    fetchAccounts()
  }, [filters])

  const fetchAccounts = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)

      const response = await fetch(`/api/accounts-supabase?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setAccounts(data.accounts)
      }
    } catch (error) {
      console.error('Error fetching accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading accounts...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Accounts</h1>
              <p className="text-gray-600">Manage your customer accounts and relationships</p>
            </div>
            <Button asChild>
              <Link href="/accounts/new">
                <Plus className="h-4 w-4 mr-2" />
                New Account
              </Link>
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search accounts by name, website, customer ID..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>


        {/* Accounts Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contacts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Opportunities
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Orders
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
          {accounts.map((account) => (
                    <tr key={account.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                          <div className="text-sm font-medium text-gray-900">{account.name}</div>
                      {account.website && (
                            <div className="text-sm text-gray-500">
                        <a 
                          href={account.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {account.website}
                        </a>
                            </div>
                      )}
                  </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                    <Badge className={typeColors[account.type as keyof typeof typeColors]}>
                      {account.type}
                    </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                    <Badge className={brandColors[account.primaryBrand as keyof typeof brandColors]}>
                      {account.primaryBrand}
                    </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {account.customerId || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                        <Users className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.contacts || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                        <Target className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.opportunities || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                        <ShoppingCart className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.orders || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(account.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Button variant="outline" size="sm" asChild>
                      <Link href={`/accounts/${account.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/accounts/${account.id}/edit`}>
                              <Edit className="h-4 w-4" />
                      </Link>
                    </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                  </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                </div>
              </CardContent>
            </Card>

        {accounts.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No accounts found</h3>
              <p className="text-gray-500 mb-4">
                {filters.search
                  ? 'Try adjusting your search to see more results.'
                  : 'Get started by creating your first account.'}
              </p>
              <Button asChild>
                <Link href="/accounts/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Account
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}









