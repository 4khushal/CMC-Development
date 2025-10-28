'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search, Building2, Users, Target, ShoppingCart, Eye, Edit, Trash2, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Account {
  id: string
  name: string
  type: string
  website?: string
  branch: string
  customerId?: string
  acumaticaStatus?: string
  acumaticaSyncError?: string
  acumaticaSyncAt?: string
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

const syncStatusColors = {
  SYNCED: 'bg-green-100 text-green-800',
  ERROR: 'bg-red-100 text-red-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  SYNCING: 'bg-blue-100 text-blue-800'
}

const syncStatusIcons = {
  SYNCED: CheckCircle,
  ERROR: XCircle,
  PENDING: Clock,
  SYNCING: RefreshCw
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [filters, setFilters] = useState({
    search: ''
  })

  useEffect(() => {
    fetchAccounts()
  }, [filters]) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)

      console.log('Fetching accounts with params:', params.toString())
      const response = await fetch(`/api/accounts-supabase?${params.toString()}`)
      
      console.log('Response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Accounts data received:', data)
        setAccounts(data.accounts || [])
      } else {
        console.error('Failed to fetch accounts:', response.status, response.statusText)
        const errorData = await response.text()
        console.error('Error response:', errorData)
        setAccounts([])
      }
    } catch (error) {
      console.error('Error fetching accounts:', error)
      setAccounts([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (accountId: string) => {
    if (!confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
      return
    }

    try {
      setDeleting(accountId)
      const response = await fetch(`/api/accounts-supabase/${accountId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        // Remove account from state
        const updatedAccounts = accounts.filter(account => account.id !== accountId)
        setAccounts(updatedAccounts)
        showSuccessAlert('Account deleted successfully!')
      } else {
        const error = await response.json()
        showErrorAlert(`Error deleting account: ${error.error}`)
      }
    } catch (error) {
      console.error('Error deleting account:', error)
      showErrorAlert('Error deleting account. Please try again.')
    } finally {
      setDeleting(null)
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
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={fetchAccounts}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button asChild>
                <Link href="/accounts/new">
                  <Plus className="h-4 w-4 mr-2" />
                  New Account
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
            <div className="w-full">
              <table className="w-full table-auto">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/6">
                      Account
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Brand
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Customer ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Sync Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Contacts
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Opportunities
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Orders
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 w-1/12">
                      Created
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-900 w-1/8">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
          {accounts.map((account) => (
                    <tr 
                      key={account.id} 
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => {
                        console.log('🖱️ [ACCOUNT ROW CLICK]', {
                          accountId: account.id,
                          accountName: account.name,
                          timestamp: new Date().toISOString()
                        })
                        window.location.href = `/accounts/${account.id}`
                      }}
                    >
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4">
                    <Badge className={typeColors[account.type as keyof typeof typeColors]}>
                      {account.type}
                    </Badge>
                      </td>
                      <td className="px-6 py-4">
                    <Badge className={brandColors[account.branch as keyof typeof brandColors]}>
                      {account.branch}
                    </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {account.customerIdAcu || account.customerId || '-'}
                      </td>
                      <td className="px-6 py-4">
                        {account.acumaticaStatus && (
                          <Badge className={syncStatusColors[account.acumaticaStatus as keyof typeof syncStatusColors]}>
                            <div className="flex items-center space-x-1">
                              {(() => {
                                const IconComponent = syncStatusIcons[account.acumaticaStatus as keyof typeof syncStatusIcons]
                                return IconComponent ? <IconComponent className="h-3 w-3" /> : null
                              })()}
                              <span>{account.acumaticaStatus}</span>
                            </div>
                          </Badge>
                        )}
                        {account.acumaticaSyncError && (
                          <div className="text-xs text-red-600 mt-1 max-w-xs truncate" title={account.acumaticaSyncError}>
                            {account.acumaticaSyncError}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                        <Users className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.contacts || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                        <Target className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.opportunities || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                        <ShoppingCart className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm font-medium">{account._count?.orders || 0}</span>
                      </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(account.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div 
                          className="flex items-center justify-end space-x-1"
                          onClick={(e) => {
                            e.stopPropagation()
                            console.log('🖱️ [ACCOUNT ACTIONS CLICK]', {
                              accountId: account.id,
                              timestamp: new Date().toISOString()
                            })
                          }}
                        >
                          <Button variant="outline" size="sm" asChild className="h-8 w-8 p-0">
                            <Link href={`/accounts/${account.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild className="h-8 w-8 p-0">
                            <Link href={`/accounts/${account.id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDelete(account.id)
                            }}
                            disabled={deleting === account.id}
                          >
                            {deleting === account.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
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









