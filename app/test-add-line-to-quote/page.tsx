'use client'

import { useState } from 'react'

export default function TestAddLineToQuote() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleTest = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/test-add-line-to-existing-quote', {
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
      <h1 className="text-2xl font-bold mb-6">Add Line Item to Existing Quote QT690055</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Test Details:</h2>
          <ul className="text-gray-600 space-y-1">
            <li><strong>Quote Number:</strong> QT690055 (existing quote)</li>
            <li><strong>Customer ID:</strong> 1133961</li>
            <li><strong>Product:</strong> TEST-MINIMAL-001</li>
            <li><strong>Description:</strong> Minimal Test Product</li>
            <li><strong>Quantity:</strong> 1</li>
            <li><strong>Unit Price:</strong> $100.00</li>
          </ul>
        </div>
        
        <div className="mb-4 p-3 bg-yellow-50 rounded-md">
          <h3 className="font-semibold text-yellow-800 mb-2">Ultra-Minimal Approach:</h3>
          <ul className="text-yellow-700 text-sm space-y-1">
            <li>✅ Only IsSpecialOrder: false (required by Acumatica)</li>
            <li>✅ Only OrderNbr, CustomerID, OrderType, and Details</li>
            <li>✅ Line item: only InventoryID, OrderQty, UnitPrice, LineDescription</li>
            <li>✅ Using Default endpoint (not Salesforce)</li>
            <li>✅ Absolute minimum fields to satisfy Acumatica</li>
          </ul>
        </div>
        
        <p className="mb-4 text-gray-600">
          This test uses an ultra-minimal payload with only the absolute essentials required by Acumatica. 
          It includes IsSpecialOrder: false (which Acumatica requires) and only the core fields needed 
          to add a line item to existing quote QT690055.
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
          {loading ? 'Adding Line Item...' : 'Add Line Item to QT690055'}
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

