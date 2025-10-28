'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAlertModals } from '@/lib/alert-utils'

export default function TestQuoteLineSyncPage() {
  const { showErrorAlert, showSuccessAlert } = useAlertModals()
  const [loading, setLoading] = useState(false)
  const [testResult, setTestResult] = useState<any>(null)

  const testSync = async () => {
    setLoading(true)
    setTestResult(null)

    try {
      console.log('🧪 [TEST] Starting quote line sync test...')
      
      const response = await fetch('/api/test-quote-line-sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      })

      const result = await response.json()
      setTestResult(result)

      if (result.success) {
        showSuccessAlert(`Test successful! Quote synced to Acumatica: ${result.acumaticaResponse?.quoteNumber || 'N/A'}`)
        console.log('✅ [TEST] Sync test successful:', result)
      } else {
        showErrorAlert(`Test failed: ${result.error}`)
        console.error('❌ [TEST] Sync test failed:', result)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      showErrorAlert(`Test error: ${errorMessage}`)
      console.error('❌ [TEST] Sync test error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Quote Line Item Sync Test</CardTitle>
          <CardDescription>
            Test the new quote line item sync functionality with the provided JSON format
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <Button 
              onClick={testSync} 
              disabled={loading}
              size="lg"
            >
              {loading ? 'Testing Sync...' : 'Test Quote Line Sync'}
            </Button>
          </div>

          {testResult && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Test Result:</h3>
              <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="font-medium mb-2">
                  Status: {testResult.success ? '✅ Success' : '❌ Failed'}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Message: {testResult.message || testResult.error}
                </div>
                {testResult.acumaticaResponse && (
                  <div className="text-sm text-gray-600 mb-2">
                    Acumatica Quote: {testResult.acumaticaResponse.quoteNumber || 'N/A'}
                  </div>
                )}
              </div>
              
              <details className="mt-4">
                <summary className="cursor-pointer font-medium text-gray-700 hover:text-gray-900">
                  View Full Response
                </summary>
                <pre className="mt-2 p-4 bg-gray-100 rounded-lg text-xs overflow-auto max-h-96">
                  {JSON.stringify(testResult, null, 2)}
                </pre>
              </details>
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Test JSON Format:</h4>
            <p className="text-sm text-blue-700 mb-3">
              This test uses the exact JSON format you provided for syncing quote line items to Acumatica:
            </p>
            <pre className="text-xs bg-white p-3 rounded border overflow-auto max-h-64">
{`{
  "OrderNbr": { "value": "QT690055" },
  "CustomerID": { "value": "1133961" },
  "OrderType": { "value": "QT" },
  "Details": [
    {
      "id": "product_1761546881182_4xmmwq",
      "note": { "value": "Special instructions for this line item" },
      "ExpirationDate": { "value": "2024-12-31" },
      "OrderType": { "value": "QT" },
      "Amount": { "value": 1500.00 },
      "Branch": { "value": "West" },
      "Commissionable": { "value": true },
      "DiscountedUnitPrice": { "value": 500.00 },
      "DiscountPercent": { "value": 10.0 },
      "InventoryID": { "value": "PROD-001" },
      "LineDescription": { "value": "Widget Model X" },
      "SalesforceId": { "value": "product_1761546881182_4xmmwq" },
      "OrderQty": { "value": 3 },
      "SalespersonID": { "value": "CMC-BM" },
      "UnitCost": { "value": 500.00 },
      "UnitPrice": { "value": 500.00 },
      "CustomerOrderNbr": { "value": "PO-789" },
      "SchedOrderDate": { "value": "2024-10-15" },
      "ShipToLocation": { "value": "CA" },
      "TaxZone": { "value": "CA-TAX" },
      "ManualPrice": { "value": true }
    }
  ]
}`}
            </pre>
          </div>

          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-900 mb-2">✅ Features Implemented:</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• New API endpoint: <code>/api/quotes/[id]/sync-lines</code></li>
              <li>• Automatic sync when products are added to quotes</li>
              <li>• Success/error modals with detailed feedback</li>
              <li>• Uses the exact JSON format you specified</li>
              <li>• All selected products sync under the same quote in Acumatica</li>
              <li>• Smooth syncing process with proper error handling</li>
              <li>• No modification of existing functionality</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
