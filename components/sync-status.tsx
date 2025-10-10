'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, AlertCircle, Clock, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface SyncStatusProps {
  quoteId: string
}

export function SyncStatus({ quoteId }: SyncStatusProps) {
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')
  const [details, setDetails] = useState<any>(null)

  const testSync = async () => {
    setStatus('testing')
    setDetails(null)

    try {
      const response = await fetch('/api/quotes/sync-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      setDetails(data)

      if (data.success) {
        setStatus('success')
      } else {
        setStatus('error')
      }
    } catch (error) {
      setStatus('error')
      setDetails({ error: 'Network error occurred' })
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'testing':
        return <Clock className="h-5 w-5 text-blue-500 animate-spin" />
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <Info className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'testing':
        return 'Testing sync to Acumatica...'
      case 'success':
        return 'Sync successful! Quote created in Acumatica.'
      case 'error':
        return 'Sync failed - see details below'
      default:
        return 'Ready to test sync to Acumatica'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          {getStatusIcon()}
          <span>Acumatica Sync Status</span>
        </CardTitle>
        <CardDescription>
          {getStatusMessage()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={testSync} 
          disabled={status === 'testing'}
          className="w-full"
        >
          {status === 'testing' ? 'Testing...' : 'Test Sync to Acumatica'}
        </Button>

        {details && (
          <div className="space-y-3">
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-sm mb-2">Sync Details:</h4>
              <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                {JSON.stringify(details, null, 2)}
              </pre>
            </div>

            {status === 'error' && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-sm text-yellow-800 mb-2">
                  Configuration Required:
                </h4>
                <ul className="text-xs text-yellow-700 space-y-1">
                  <li>• Tax calculation needs to be configured in Acumatica</li>
                  <li>• Avatax integration may need to be set up</li>
                  <li>• Customer tax zones need to be properly configured</li>
                  <li>• Product tax categories may need to be defined</li>
                </ul>
              </div>
            )}

            {status === 'success' && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-sm text-green-800 mb-2">
                  Sync Successful!
                </h4>
                <p className="text-xs text-green-700">
                  The quote has been successfully created in Acumatica. 
                  All required fields are properly configured.
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}



