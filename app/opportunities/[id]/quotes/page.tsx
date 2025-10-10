import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus, FileText, Send, Download, Edit } from 'lucide-react'
import Link from 'next/link'

// Server-side data fetching
async function getQuotes(opportunityId: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/quotes?opportunityId=${opportunityId}`, {
      cache: 'no-store'
    })
    if (response.ok) {
      const data = await response.json()
      return data.quotes || []
    }
  } catch (error) {
    console.error('Error fetching quotes:', error)
  }
  return []
}

const statusColors = {
  DRAFT: 'bg-gray-100 text-gray-800',
  SENT: 'bg-blue-100 text-blue-800',
  VIEWED: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800'
}

export default async function QuotesPage({ params }: { params: { id: string } }) {
  const quotes = await getQuotes(params.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" asChild>
              <Link href={`/opportunities/${params.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Opportunity
              </Link>
            </Button>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quotes</h1>
              <p className="text-gray-600">Manage quotes for this opportunity</p>
            </div>
            <div className="flex space-x-2">
              <Button asChild>
                <Link href={`/opportunities/${params.id}/quotes/new`}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Quote
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Quotes List */}
        <div className="space-y-6">
          {quotes.map((quote: any) => (
            <Card key={quote.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="h-5 w-5" />
                      <span>{quote.number}</span>
                    </CardTitle>
                    <CardDescription>
                      Created {new Date(quote.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={statusColors[quote.status as keyof typeof statusColors]}>
                      {quote.status}
                    </Badge>
                    <span className="text-lg font-bold text-gray-900">
                      ${quote.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Quote Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Valid Until</label>
                      <p className="text-sm text-gray-900">
                        {quote.expirationDate ? new Date(quote.expirationDate).toLocaleDateString() : 'No expiration'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Line Items</label>
                      <p className="text-sm text-gray-900">{quote.lineItems?.length || 0} items</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Total Amount</label>
                      <p className="text-sm font-bold text-gray-900">
                        ${quote.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Line Items Preview */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Line Items</h4>
                    <div className="space-y-2">
                      {quote.lineItems?.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                            <p className="text-xs text-gray-500">{item.description}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-900">
                              {item.quantity} × ${item.unitPrice.toLocaleString()} = ${item.lineTotal.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )) || <p className="text-sm text-gray-500">No line items</p>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2 pt-4 border-t">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/quotes/${quote.id}`}>
                        <FileText className="h-4 w-4 mr-2" />
                        View
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Send className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {quotes.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes yet</h3>
              <p className="text-gray-500 mb-4">
                Create your first quote for this opportunity to get started.
              </p>
              <Button asChild>
                <Link href={`/opportunities/${params.id}/quotes/new`}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Quote
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
