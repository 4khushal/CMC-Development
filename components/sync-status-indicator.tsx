'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import { useAlertModals } from '@/lib/alert-utils'

interface SyncStatusIndicatorProps {
  quoteId: string
  initialSyncStatus?: string
  initialAcumaticaId?: string
  initialSyncError?: string
  className?: string
}

const syncStatusConfig = {
  PENDING: {
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Clock,
    label: 'Syncing...',
    description: 'Quote is being synced to Acumatica'
  },
  SUCCESS: {
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    label: 'Synced',
    description: 'Successfully synced to Acumatica'
  },
  ERROR: {
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle,
    label: 'Sync Failed',
    description: 'Failed to sync to Acumatica'
  },
  NOT_SYNCED: {
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: AlertCircle,
    label: 'Not Synced',
    description: 'Not yet synced to Acumatica'
  }
}

export function SyncStatusIndicator({ 
  quoteId, 
  initialSyncStatus = 'NOT_SYNCED',
  initialAcumaticaId,
  initialSyncError,
  className = ''
}: SyncStatusIndicatorProps) {
  const [syncStatus, setSyncStatus] = useState(initialSyncStatus)
  const [acumaticaId, setAcumaticaId] = useState(initialAcumaticaId)
  const [syncError, setSyncError] = useState(initialSyncError)
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isPolling, setIsPolling] = useState(false)
  
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  // Poll for sync status updates every 3 seconds if status is PENDING
  useEffect(() => {
    if (syncStatus === 'PENDING' && !isPolling) {
      setIsPolling(true)
      const interval = setInterval(async () => {
        await refreshSyncStatus()
      }, 3000)

      return () => {
        clearInterval(interval)
        setIsPolling(false)
      }
    }
  }, [syncStatus, isPolling])

  const refreshSyncStatus = async () => {
    try {
      setIsRefreshing(true)
      
      // Try the dedicated sync-status endpoint first
      let response = await fetch(`/api/quotes-supabase/${quoteId}/sync-status`)
      
      // Fall back to regular quote endpoint if sync-status fails
      if (!response.ok) {
        response = await fetch(`/api/quotes-supabase/${quoteId}`)
      }
      
      if (response.ok) {
        const data = await response.json()
        const quote = data.quote || data // Handle both response formats
        
        if (quote) {
          const previousStatus = syncStatus
          setSyncStatus(quote.syncStatus || 'NOT_SYNCED')
          setAcumaticaId(quote.acumaticaQuoteId)
          setSyncError(quote.acumaticaSyncError || quote.lastSyncError)
          setLastSyncTime(quote.acumaticaSyncAt || quote.updatedAt)
          
          // Show success notification when sync completes
          if (quote.syncStatus === 'SUCCESS' && previousStatus === 'PENDING') {
            showSuccessAlert(
              'Quote Synced Successfully!', 
              `Quote has been successfully synced to Acumatica with ID: ${quote.acumaticaQuoteId}`
            )
          }
          
          // Show error notification when sync fails
          if (quote.syncStatus === 'ERROR' && previousStatus === 'PENDING') {
            showErrorAlert(
              'Quote Sync Failed', 
              `Failed to sync quote to Acumatica: ${quote.acumaticaSyncError || quote.lastSyncError || 'Unknown error'}`
            )
          }
        }
      }
    } catch (error) {
      console.error('Error refreshing sync status:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleManualRefresh = async () => {
    await refreshSyncStatus()
  }

  const config = syncStatusConfig[syncStatus as keyof typeof syncStatusConfig] || syncStatusConfig.NOT_SYNCED
  const Icon = config.icon

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Badge className={`${config.color} border flex items-center space-x-1`}>
            <Icon className="h-3 w-3" />
            <span>{config.label}</span>
          </Badge>
          {syncStatus === 'PENDING' && (
            <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />
          )}
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="h-7 px-2"
        >
          <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      <div className="text-xs text-gray-600 space-y-1">
        <p>{config.description}</p>
        
        {acumaticaId && (
          <p>
            <span className="font-medium">Acumatica ID:</span> 
            <span className="font-mono ml-1">{acumaticaId}</span>
          </p>
        )}
        
        {lastSyncTime && (
          <p>
            <span className="font-medium">Last Sync:</span> 
            <span className="ml-1">{new Date(lastSyncTime).toLocaleString()}</span>
          </p>
        )}
        
        {syncError && (
          <div className="text-red-600">
            <p className="font-medium">Error:</p>
            <p className="break-words">{syncError}</p>
          </div>
        )}
      </div>
    </div>
  )
}
