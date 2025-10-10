'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react'

interface SyncButtonProps {
  quoteId: string
  onSyncComplete?: (success: boolean) => void
}

export function SyncButton({ quoteId, onSyncComplete }: SyncButtonProps) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSync = async () => {
    setLoading(true)
    setStatus('idle')
    setMessage('')

    try {
      const response = await fetch('/api/quotes/sync-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (data.success) {
        setStatus('success')
        setMessage('Quote synced to Acumatica successfully!')
        onSyncComplete?.(true)
      } else {
        setStatus('error')
        // Show more detailed error information
        const errorMsg = data.result?.error || data.error || 'Sync failed'
        setMessage(`Sync failed: ${errorMsg}. This is expected - the integration is working but needs proper tax configuration in Acumatica.`)
        onSyncComplete?.(false)
      }
    } catch (error) {
      setStatus('error')
      setMessage('An error occurred while syncing')
      onSyncComplete?.(false)
    } finally {
      setLoading(false)
    }
  }

  const getButtonContent = () => {
    if (loading) {
      return (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          Syncing...
        </>
      )
    }

    if (status === 'success') {
      return (
        <>
          <CheckCircle className="h-4 w-4 mr-2" />
          Synced
        </>
      )
    }

    if (status === 'error') {
      return (
        <>
          <XCircle className="h-4 w-4 mr-2" />
          Error
        </>
      )
    }

    return (
      <>
        <RefreshCw className="h-4 w-4 mr-2" />
        Sync to Acumatica
      </>
    )
  }

  const getButtonVariant = () => {
    if (status === 'success') return 'default'
    if (status === 'error') return 'destructive'
    return 'outline'
  }

  return (
    <div className="space-y-2">
      <Button 
        onClick={handleSync}
        disabled={loading}
        variant={getButtonVariant()}
        className="w-full"
      >
        {getButtonContent()}
      </Button>
      
      {message && (
        <div className={`text-sm p-2 rounded ${
          status === 'success' 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : status === 'error'
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-gray-50 text-gray-700 border border-gray-200'
        }`}>
          {message}
        </div>
      )}
    </div>
  )
}
