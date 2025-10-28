'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { CustomerSyncService } from '@/lib/customer-sync'

interface CustomerSyncStatusProps {
  accountId: string
  accountName: string
  initialStatus?: string
  initialAcumaticaId?: string
  initialSyncError?: string | null
  onSyncComplete?: (customer: any) => void
}

export function CustomerSyncStatus({
  accountId,
  accountName,
  initialStatus = 'PENDING',
  initialAcumaticaId,
  initialSyncError,
  onSyncComplete
}: CustomerSyncStatusProps) {
  const [status, setStatus] = useState(initialStatus)
  const [acumaticaId, setAcumaticaId] = useState(initialAcumaticaId)
  const [syncError, setSyncError] = useState<string | null>(initialSyncError || null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSync = async () => {
    setIsLoading(true)
    setSyncError(null)

    try {
      // Use the resync API endpoint
      const response = await fetch(`/api/accounts/${accountId}/resync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setStatus('SYNCED')
        setAcumaticaId(result.acumatica.acumaticaId)
        setSyncError(null)

        if (onSyncComplete) {
          onSyncComplete(result.acumatica)
        }
      } else {
        throw new Error(result.error || 'Sync failed')
      }
    } catch (error) {
      console.error('Sync failed:', error)
      setStatus('ERROR')
      setSyncError(error instanceof Error ? error.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'SYNCED':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'ERROR':
        return <XCircle className="h-5 w-5 text-red-500" />
      case 'PENDING':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'SYNCED':
        return 'bg-green-100 text-green-800'
      case 'ERROR':
        return 'bg-red-100 text-red-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <RefreshCw className="h-5 w-5 mr-2" />
          Acumatica Sync Status
        </CardTitle>
        <CardDescription>
          Sync account data with Acumatica ERP system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <span className="text-sm font-medium">Status:</span>
            <Badge className={getStatusColor()}>
              {status}
            </Badge>
          </div>
          <Button
            onClick={handleSync}
            disabled={isLoading}
            size="sm"
            variant="outline"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                {status === 'SYNCED' ? 'Re-sync' : 'Sync Now'}
              </>
            )}
          </Button>
        </div>

        {acumaticaId && (
          <div className="text-sm text-gray-600">
            <strong>Acumatica ID:</strong> {acumaticaId}
          </div>
        )}

        {syncError && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
            <strong>Error:</strong> {syncError}
          </div>
        )}

        {status === 'SYNCED' && (
          <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
            ✅ Account successfully synced with Acumatica
          </div>
        )}
      </CardContent>
    </Card>
  )
}
