'use client'

import { useState } from 'react'

export default function TestSimpleLineSync() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleTest = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/test-simple-line-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        error: `Request failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Simple Quote Line Item Sync Test</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <p className="mb-4 text-gray-600">
          This test syncs a single line item to an existing Acumatica quote (QT690055) 
          using a minimal payload without header fields that trigger address validation.
        </p>
        
        <button
          onClick={handleTest}
          disabled={loading}
          className={`px-6 py-2 rounded-md font-medium ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? 'Testing...' : 'Test Simple Line Sync'}
        </button>

        {result && (
          <div className={`mt-6 p-4 rounded-md ${
            result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <h3 className={`font-semibold ${
              result.success ? 'text-green-800' : 'text-red-800'
            }`}>
              {result.success ? '✅ Success!' : '❌ Failed'}
            </h3>
            
            <div className="mt-2 text-sm">
              <p><strong>Message:</strong> {result.message || result.error}</p>
              {result.quoteNumber && <p><strong>Quote Number:</strong> {result.quoteNumber}</p>}
              {result.lineItemCount && <p><strong>Line Items:</strong> {result.lineItemCount}</p>}
            </div>

            <details className="mt-4">
              <summary className="cursor-pointer font-medium">View Full Response</summary>
              <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  )
}
