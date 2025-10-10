'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Import, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Opportunity {
  id: string
  name: string
  account: {
    name: string
  }
  primaryContact?: {
    firstName: string
    lastName: string
  }
}

export default function ImportQuotePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [acumaticaQuoteNumber, setAcumaticaQuoteNumber] = useState('')
  const [opportunityId, setOpportunityId] = useState('')
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [result, setResult] = useState<{ success: boolean; message: string; quoteId?: string } | null>(null)

  const handleImport = async () => {
    if (!acumaticaQuoteNumber || !opportunityId) {
      setResult({ success: false, message: 'Please fill in all required fields' })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/quotes/import-from-acumatica', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          acumaticaQuoteNumber,
          opportunityId,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setResult({ 
          success: true, 
          message: `Quote ${data.quote.number} imported successfully!`,
          quoteId: data.quote.id
        })
        setAcumaticaQuoteNumber('')
        setOpportunityId('')
      } else {
        setResult({ success: false, message: data.error || 'Import failed' })
      }
    } catch (error) {
      setResult({ 
        success: false, 
        message: 'An error occurred while importing the quote' 
      })
    } finally {
      setLoading(false)
    }
  }

  const loadOpportunities = async () => {
    try {
      const response = await fetch('/api/opportunities')
      if (response.ok) {
        const data = await response.json()
        setOpportunities(data.opportunities || [])
      }
    } catch (error) {
      console.error('Failed to load opportunities:', error)
    }
  }

  // Load opportunities on component mount
  useEffect(() => {
    loadOpportunities()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" asChild>
              <Link href="/quotes">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Quotes
              </Link>
            </Button>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Import Quote from Acumatica</h1>
            <p className="text-gray-600">Import an existing quote from your Acumatica ERP system</p>
          </div>
        </div>

        {/* Import Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Import className="h-5 w-5 mr-2" />
              Quote Import
            </CardTitle>
            <CardDescription>
              Enter the Acumatica quote number and select the opportunity to associate it with
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Acumatica Quote Number */}
            <div className="space-y-2">
              <Label htmlFor="acumaticaQuoteNumber">Acumatica Quote Number *</Label>
              <Input
                id="acumaticaQuoteNumber"
                placeholder="e.g., QT1042884"
                value={acumaticaQuoteNumber}
                onChange={(e) => setAcumaticaQuoteNumber(e.target.value)}
              />
              <p className="text-sm text-gray-500">
                Enter the quote number from your Acumatica system
              </p>
            </div>

            {/* Opportunity Selection */}
            <div className="space-y-2">
              <Label htmlFor="opportunity">Opportunity *</Label>
              <Select value={opportunityId} onValueChange={setOpportunityId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an opportunity" />
                </SelectTrigger>
                <SelectContent>
                  {opportunities.map((opportunity) => (
                    <SelectItem key={opportunity.id} value={opportunity.id}>
                      {opportunity.name} - {opportunity.account.name}
                      {opportunity.primaryContact && (
                        <span className="text-gray-500">
                          {' '}({opportunity.primaryContact.firstName} {opportunity.primaryContact.lastName})
                        </span>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500">
                Select the opportunity this quote should be associated with
              </p>
            </div>

            {/* Result Message */}
            {result && (
              <div className={`p-4 rounded-lg border ${
                result.success 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <div className="flex items-center">
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 mr-2" />
                  ) : (
                    <AlertCircle className="h-5 w-5 mr-2" />
                  )}
                  <span className="font-medium">{result.message}</span>
                </div>
                {result.success && result.quoteId && (
                  <div className="mt-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/quotes/${result.quoteId}`}>
                        View Imported Quote
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button 
                onClick={handleImport} 
                disabled={loading || !acumaticaQuoteNumber || !opportunityId}
                className="flex-1"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <Import className="h-4 w-4 mr-2" />
                    Import Quote
                  </>
                )}
              </Button>
              <Button variant="outline" asChild>
                <Link href="/quotes">Cancel</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">How to Import</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-600">
              <p>1. <strong>Find the Quote Number:</strong> In your Acumatica system, locate the quote you want to import and copy its quote number (e.g., QT1042884)</p>
              <p>2. <strong>Select Opportunity:</strong> Choose the opportunity in your CRM that this quote should be associated with</p>
              <p>3. <strong>Import:</strong> Click "Import Quote" to bring the quote data into your CRM system</p>
              <p>4. <strong>Review:</strong> Once imported, you can view, edit, and manage the quote like any other quote in your system</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
