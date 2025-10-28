'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Building2, Users, Target, ShoppingCart, ExternalLink, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { CustomerSyncStatus } from '@/components/customer-sync-status'
import { useAlertModals } from '@/lib/alert-utils'

interface Account {
  id: string
  name: string
  type: string
  website?: string
  branch: string
  customerId?: string
  acumaticaStatus?: string
  acumaticaId?: string
  billingAddress?: any
  shippingAddress?: any
  createdAt: string
  updatedAt: string
  contacts?: any[]
  opportunities?: any[]
  orders?: any[]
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


export default function AccountDetailPage() {
  const params = useParams()
  const accountId = params.id as string
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  
  const [account, setAccount] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [resyncing, setResyncing] = useState(false)

  useEffect(() => {
    if (accountId) {
      fetchAccount()
    }
  }, [accountId])

  // Auto-refresh account data every 5 seconds if sync is pending
  useEffect(() => {
    if (account && account.acumaticaStatus === 'PENDING') {
      const interval = setInterval(() => {
        fetchAccount()
      }, 5000)
      
      return () => clearInterval(interval)
    }
  }, [account])

  const fetchAccount = async () => {
    try {
      console.log('Fetching account:', accountId)
      const response = await fetch(`/api/accounts-supabase/${accountId}`)
      
      console.log('Account response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Account data received:', data)
        setAccount(data.account)
        setError(null)
      } else {
        const errorData = await response.json()
        console.error('Account fetch error:', response.status, errorData)
        setError(errorData.error || 'Account not found')
      }
    } catch (error) {
      console.error('Error fetching account:', error)
      setError('Failed to load account')
    } finally {
      setLoading(false)
    }
  }

  const handleResync = async () => {
    setResyncing(true)
    try {
      const response = await fetch(`/api/accounts/${accountId}/resync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const result = await response.json()

      if (response.ok && result.success) {
        // Update the account state with the new sync information
        setAccount(prev => prev ? {
          ...prev,
          acumaticaStatus: 'SYNCED',
          acumaticaId: result.acumatica.acumaticaId,
          customerId: result.acumatica.customerId,
          acumaticaSyncAt: result.account.acumaticaSyncAt,
          acumaticaSyncError: null
        } : null)
        
        showSuccessAlert('Account resynced successfully with Acumatica!')
      } else {
        showErrorAlert(`Resync failed: ${result.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error during resync:', error)
      showErrorAlert('Failed to resync account. Please try again.')
    } finally {
      setResyncing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading account...</p>
        </div>
      </div>
    )
  }

  if (error || !account) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Account Not Found</h1>
          <p className="text-gray-600 mb-4">{error || 'The requested account could not be found.'}</p>
          <Button asChild>
            <Link href="/accounts">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Accounts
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
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/accounts">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Accounts
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{account.name}</h1>
                <p className="text-gray-600">Account Details</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Badge className={typeColors[account.type as keyof typeof typeColors]}>
                {account.type}
              </Badge>
              <Badge className={brandColors[account.branch as keyof typeof brandColors]}>
                {account.branch}
              </Badge>
              <Button variant="outline" size="sm" onClick={fetchAccount}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleResync}
                disabled={resyncing}
                className="bg-blue-50 hover:bg-blue-100 border-blue-200"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${resyncing ? 'animate-spin' : ''}`} />
                {resyncing ? 'Resyncing...' : 'Resync to Acumatica'}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/accounts/${account.id}/edit`}>
                  Edit Account
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building2 className="h-5 w-5 mr-2" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Account Name</label>
                    <p className="text-gray-900">{account.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Type</label>
                    <p className="text-gray-900">{account.type}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Branch</label>
                    <p className="text-gray-900">{account.branch || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Website</label>
                    <p className="text-gray-900">
                      {account.website ? (
                        <a 
                          href={account.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center"
                        >
                          {account.website}
                          <ExternalLink className="h-3 w-3 ml-1" />
                        </a>
                      ) : (
                        'Not provided'
                      )}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Customer ID</label>
                    <p className="text-gray-900 font-mono text-sm">
                      {account.customerId || 'Not generated'}
                    </p>
                    {account.acumaticaStatus === 'SYNCED' && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ Synced with Acumatica
                      </p>
                    )}
                    {account.acumaticaStatus === 'PENDING' && (
                      <p className="text-xs text-yellow-600 mt-1">
                        ⏳ Syncing with Acumatica...
                      </p>
                    )}
                    {account.acumaticaStatus === 'ERROR' && (
                      <p className="text-xs text-red-600 mt-1">
                        ❌ Sync failed
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Acumatica Status</label>
                    <div className="flex items-center space-x-2">
                      <Badge className={
                        account.acumaticaStatus === 'SYNCED' ? 'bg-green-100 text-green-800' :
                        account.acumaticaStatus === 'ERROR' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }>
                        {account.acumaticaStatus || 'PENDING'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Billing Address */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Billing Address</label>
                    <div className="text-gray-900 mt-1">
                      {account.billingAddress ? (
                        <div>
                          {account.billingAddress.street && <p>{account.billingAddress.street}</p>}
                          {account.billingAddress.address2 && <p>{account.billingAddress.address2}</p>}
                          <p>
                            {account.billingAddress.city && account.billingAddress.city}
                            {account.billingAddress.state && `, ${account.billingAddress.state}`}
                            {account.billingAddress.zipCode && ` ${account.billingAddress.zipCode}`}
                          </p>
                          {account.billingAddress.country && <p>{account.billingAddress.country}</p>}
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">No billing address provided</p>
                      )}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div>
                    <label className="text-sm font-medium text-gray-700">Shipping Address</label>
                    <div className="text-gray-900 mt-1">
                      {account.shippingAddress ? (
                        <div>
                          {account.shippingAddress.street && <p>{account.shippingAddress.street}</p>}
                          {account.shippingAddress.address2 && <p>{account.shippingAddress.address2}</p>}
                          <p>
                            {account.shippingAddress.city && account.shippingAddress.city}
                            {account.shippingAddress.state && `, ${account.shippingAddress.state}`}
                            {account.shippingAddress.zipCode && ` ${account.shippingAddress.zipCode}`}
                          </p>
                          {account.shippingAddress.country && <p>{account.shippingAddress.country}</p>}
                        </div>
                      ) : (
                        <p className="text-gray-500 italic">No shipping address provided</p>
                      )}
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Account Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <Users className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-2xl font-bold">{account._count?.contacts || 0}</span>
                    </div>
                    <p className="text-xs text-gray-500">Contacts</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <Target className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-2xl font-bold">{account._count?.opportunities || 0}</span>
                    </div>
                    <p className="text-xs text-gray-500">Opportunities</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center mb-1">
                      <ShoppingCart className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-2xl font-bold">{account._count?.orders || 0}</span>
                    </div>
                    <p className="text-xs text-gray-500">Orders</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Converted Leads/Opportunities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Converted Leads & Opportunities
                </CardTitle>
                <CardDescription>
                  Leads that were converted to opportunities for this account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {account.opportunities && account.opportunities.length > 0 ? (
                    account.opportunities.map((opportunity: any) => (
                      <div key={opportunity.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{opportunity.useCase || 'Opportunity'}</h4>
                            <p className="text-sm text-gray-500">
                              Stage: <span className="font-medium">{opportunity.stage}</span>
                            </p>
                            {opportunity.budget && (
                              <p className="text-sm text-gray-500">
                                Budget: <span className="font-medium">${opportunity.budget.toLocaleString()}</span>
                              </p>
                            )}
                            <p className="text-xs text-gray-400 mt-1">
                              Created {new Date(opportunity.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={brandColors[opportunity.primaryBrand as keyof typeof brandColors]}>
                              {opportunity.primaryBrand}
                            </Badge>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/opportunities/${opportunity.id}`}>
                                View
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities yet</h3>
                      <p className="text-gray-500 mb-4">
                        Converted leads will appear here as opportunities.
                      </p>
                      <Button variant="outline" size="sm">
                        <Target className="h-4 w-4 mr-2" />
                        Create Opportunity
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Acumatica Sync Status */}
            <CustomerSyncStatus
              accountId={account.id}
              accountName={account.name}
              initialStatus={account.acumaticaStatus}
              initialAcumaticaId={account.acumaticaId}
            />

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Target className="h-4 w-4 mr-2" />
                  Create Opportunity
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Create Quote
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
