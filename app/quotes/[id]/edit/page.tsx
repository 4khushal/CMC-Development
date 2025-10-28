import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import EditQuoteForm from './edit-quote-form'

interface LineItem {
  id: string
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  discountPct: number
  lineTotal: number
  brand: string
  finish: string
  color: string
  dimensions: string
}

interface Quote {
  id: string
  opportunityId: string
  number: string
  status: string
  amount: number
  expirationDate: string
  terms: string
  billTo: {
    company: string
    address: string
    contact: string
  }
  shipTo: {
    company: string
    address: string
    contact: string
  }
  headerDiscountPct: number
  tax: number
  shipping: number
  lineItems: LineItem[]
  createdAt: string
  updatedAt: string
}

// Server-side data fetching
async function getQuote(id: string): Promise<Quote | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/quotes-supabase/${id}`, {
      cache: 'no-store'
    })
    if (response.ok) {
      const data = await response.json()
      return data.quote
    } else {
      console.error('Failed to fetch quote by ID:', response.status)
      // Try to get quote from the list API as fallback
      try {
        const listResponse = await fetch(`${baseUrl}/api/quotes-supabase`, {
          cache: 'no-store'
        })
        if (listResponse.ok) {
          const listData = await listResponse.json()
          const foundQuote = listData.quotes?.find((q: any) => q.id === id)
          if (foundQuote) {
            return foundQuote
          }
        }
      } catch (fallbackError) {
        console.error('Fallback fetch also failed:', fallbackError)
      }
    }
  } catch (error) {
    console.error('Error fetching quote:', error)
    // Try to get quote from the list API as fallback
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      const listResponse = await fetch(`${baseUrl}/api/quotes-supabase`, {
        cache: 'no-store'
      })
      if (listResponse.ok) {
        const listData = await listResponse.json()
        const foundQuote = listData.quotes?.find((q: any) => q.id === id)
        if (foundQuote) {
          return foundQuote
        }
      }
    } catch (fallbackError) {
      console.error('Fallback fetch also failed:', fallbackError)
    }
  }
  return null
}

export default async function EditQuotePage({ params }: { params: { id: string } }) {
  const quote = await getQuote(params.id)

  if (!quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Quote Not Found</h1>
          <p className="text-gray-600 mb-4">The quote you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/quotes">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Quotes
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Button variant="outline" asChild className="mb-4">
            <Link href={`/quotes/${quote.id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Quote
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Quote {quote.number}</h1>
        </div>

        <EditQuoteForm quote={quote} />
      </div>
    </div>
  )
}