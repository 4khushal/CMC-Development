'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react'
import { useAlertModals } from '@/lib/alert-utils'

interface ManualSyncButtonProps {
  quoteId: string
  quoteNumber: string
  className?: string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export function ManualSyncButton({ 
  quoteId, 
  quoteNumber, 
  className = '',
  variant = 'outline',
  size = 'sm'
}: ManualSyncButtonProps) {
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastSyncResult, setLastSyncResult] = useState<'success' | 'error' | null>(null)
  
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  const handleManualSync = async () => {
    try {
      setIsSyncing(true)
      setLastSyncResult(null)
      
      const response = await fetch(`/api/quotes-supabase/${quoteId}/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setLastSyncResult('success')
        showSuccessAlert(
          'Sync Successful!', 
          `Quote ${quoteNumber} has been successfully synced to Acumatica with ID: ${result.acumaticaQuoteId}`
        )
      } else {
        setLastSyncResult('error')
        showErrorAlert(
          'Sync Failed', 
          `Failed to sync quote ${quoteNumber}: ${result.error || result.details || 'Unknown error'}`
        )
      }
    } catch (error) {
      setLastSyncResult('error')
      console.error('Manual sync error:', error)
      showErrorAlert(
        'Sync Error', 
        `An error occurred while syncing quote ${quoteNumber}. Please try again.`
      )
    } finally {
      setIsSyncing(false)
    }
  }

  const getIcon = () => {
    if (isSyncing) {
      return <RefreshCw className="h-4 w-4 animate-spin" />
    }
    if (lastSyncResult === 'success') {
      return <CheckCircle className="h-4 w-4 text-green-600" />
    }
    if (lastSyncResult === 'error') {
      return <XCircle className="h-4 w-4 text-red-600" />
    }
    return <RefreshCw className="h-4 w-4" />
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleManualSync}
      disabled={isSyncing}
      className={`${className} ${lastSyncResult === 'success' ? 'border-green-200 bg-green-50' : ''} ${lastSyncResult === 'error' ? 'border-red-200 bg-red-50' : ''}`}
    >
      {getIcon()}
      <span className="ml-2">
        {isSyncing ? 'Syncing...' : 'Sync to Acumatica'}
      </span>
    </Button>
  )
}
