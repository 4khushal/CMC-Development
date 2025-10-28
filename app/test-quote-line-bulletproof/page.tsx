'use client'

import { useState } from 'react'

export default function TestQuoteLineBulletproof() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleTest = async () => {
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/test-quote-line-bulletproof', {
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
      <h1 className="text-2xl font-bold mb-6">Bulletproof Quote Line Item Sync Test</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Bulletproof Test Details:</h2>
          <ul className="text-gray-600 space-y-1">
            <li><strong>Quote Number:</strong> QT690055</li>
            <li><strong>Customer ID:</strong> 1133961</li>
            <li><strong>Product:</strong> BULLETPROOF-001</li>
            <li><strong>Description:</strong> Bulletproof Test Product</li>
            <li><strong>Quantity:</strong> 1</li>
            <li><strong>Unit Price:</strong> $500.00</li>
            <li><strong>Endpoint:</strong> Default (not Salesforce)</li>
          </ul>
        </div>
        
        <div className="mb-4 p-3 bg-blue-50 rounded-md">
          <h3 className="font-semibold text-blue-800 mb-2">Key Fixes Applied:</h3>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>✅ Added <code>IsSpecialOrder: false</code></li>
            <li>✅ Added <code>Approved: false</code></li>
            <li>✅ Set <code>BillToAddressOverride: false</code> to avoid address validation</li>
            <li>✅ Set <code>BillToContactOverride: false</code> to avoid contact validation</li>
            <li>✅ Added tax fields: <code>TaxZone</code>, <code>CuryOpenTaxTotal</code>, <code>TaxTotal</code></li>
            <li>✅ Added <code>ControlTotal</code> for amount validation</li>
            <li>✅ Added <code>TaxCategory</code> and <code>TaxAmount</code> to line items</li>
            <li>✅ Using Default endpoint instead of Salesforce endpoint</li>
          </ul>
        </div>
        
        <p className="mb-4 text-gray-600">
          This bulletproof test includes ALL required fields based on Acumatica documentation 
          and uses the Default endpoint for better validation handling.
        </p>
        
        <button
          onClick={handleTest}
          disabled={loading}
          className={`px-6 py-2 rounded-md font-medium ${
            loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          {loading ? 'Testing Bulletproof Sync...' : 'Test Bulletproof Quote Line Sync'}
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
              {result.customerId && <p><strong>Customer ID:</strong> {result.customerId}</p>}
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
