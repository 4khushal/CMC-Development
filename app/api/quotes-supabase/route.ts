import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'
import { acumaticaClient } from '@/lib/acumatica'
import { generateQuoteNumber } from '@/lib/quote-number-generator'
import { quoteSyncQueue } from '@/lib/quote-sync-queue'
import { CustomerSyncService } from '@/lib/customer-sync'

// Helper function to format postal code for Acumatica validation
function formatPostalCode(zipCode: string): string {
  // Remove any non-numeric characters
  const cleaned = zipCode.replace(/\D/g, '')
  
  // Ensure it's at least 5 digits for US ZIP codes
  if (cleaned.length >= 5) {
    return cleaned.substring(0, 5)
  }
  
  // If it's less than 5 digits, pad with zeros
  return cleaned.padEnd(5, '0')
}

// Function to generate a unique Quote ID
function generateQuoteId(): string {
  return `quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

// GET /api/quotes-supabase - List quotes from persistent mock store
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const opportunityId = searchParams.get('opportunityId')
    const accountId = searchParams.get('accountId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''

    let filteredQuotes = [...persistentMockStore.quotes.getAll()]

    // Apply filters
    if (opportunityId) {
      filteredQuotes = filteredQuotes.filter(quote => quote.opportunityId === opportunityId)
    }

    if (accountId) {
      filteredQuotes = filteredQuotes.filter(quote => quote.accountId === accountId)
    }

    if (search) {
      const searchLower = search.toLowerCase()
      filteredQuotes = filteredQuotes.filter(quote =>
        quote.name?.toLowerCase().includes(searchLower) ||
        quote.number?.toLowerCase().includes(searchLower)
      )
    }

    if (status) {
      filteredQuotes = filteredQuotes.filter(quote => quote.status === status)
    }

    // Apply pagination
    const total = filteredQuotes.length
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedQuotes = filteredQuotes.slice(startIndex, endIndex)

    return NextResponse.json({
      quotes: paginatedQuotes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      }
    })
  } catch (error) {
    console.error('Error fetching quotes:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST /api/quotes-supabase - Create quote using persistent mock store with Acumatica sync
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log(`[QUOTE_CREATION] Creating quote in mock store:`, {
      quoteName: body.quoteName,
      accountId: body.accountId,
      opportunityId: body.opportunityId,
      customerIdAcu: body.customerIdAcu
    })
    
    // Validate required fields
    if (!body.quoteName) {
      return NextResponse.json(
        { error: 'Quote name is required' },
        { status: 400 }
      )
    }

    // Generate unique IDs
    const quoteId = generateQuoteId()
    const quoteNumber = await generateQuoteNumber()
    
    // Handle opportunity requirement - create one if not provided
    let opportunityId = body.opportunityId
    let accountId = body.accountId
    
    if (!opportunityId) {
      // Create a standalone opportunity for this quote
      const standaloneOpportunityId = `standalone-opp-${Date.now()}-${Math.floor(Math.random() * 10000)}`
      
      // First create account if not provided
      if (!body.accountId) {
        const standaloneAccountId = `standalone-account-${Date.now()}-${Math.floor(Math.random() * 10000)}`
        
        const accountData = {
          id: standaloneAccountId,
          name: `Standalone Account for ${body.quoteName}`,
          type: 'CUSTOMER',
          email: body.email || null,
          phone: body.phone || null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          zipCode: body.zipCode || null,
          country: body.country || 'US',
          branch: 'PU',
          industry: null,
          annualRevenue: null,
          employees: null,
          description: null,
          owner: null,
          taxZone: 'AVALARA',
          taxRegistrationId: null,
          customerId: null,
          acumaticaId: null,
          acumaticaStatus: 'PENDING',
          acumaticaSyncAt: null,
          acumaticaSyncError: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        
        const newAccount = persistentMockStore.accounts.add(accountData)
        if (!newAccount) {
          console.error('Failed to create standalone account')
          return NextResponse.json(
            { error: 'Failed to create account for standalone quote' },
            { status: 500 }
          )
        }
        
        accountId = newAccount.id
        
        // Sync account with Acumatica to get customer ID
        try {
          console.log('Syncing standalone account to Acumatica...', {
            accountId: newAccount.id,
            accountName: newAccount.name
          })

          const acumaticaResult = await CustomerSyncService.syncAccountToAcumatica(newAccount)

          if (acumaticaResult && acumaticaResult.success && acumaticaResult.customerId) {
            console.log('Standalone account synced successfully to Acumatica:', {
              accountId: newAccount.id,
              customerId: acumaticaResult.customerId
            })

            // Update account with Acumatica sync results
            persistentMockStore.accounts.update(newAccount.id, {
              acumaticaStatus: 'SYNCED',
              acumaticaSyncAt: new Date().toISOString(),
              acumaticaId: acumaticaResult.acumaticaId,
              customerId: acumaticaResult.customerId,
              acumaticaSyncError: null,
              updatedAt: new Date().toISOString()
            })
          } else {
            throw new Error('Acumatica sync failed - no customer ID returned')
          }
        } catch (syncError) {
          console.error('Error syncing standalone account to Acumatica:', syncError)
          // Continue with quote creation even if Acumatica sync fails
        }
      }
      
      // Create standalone opportunity
      const opportunityData = {
        id: standaloneOpportunityId,
        name: `Standalone Opportunity for ${body.quoteName}`,
        accountId: accountId,
        accountName: `Standalone Account for ${body.quoteName}`,
        stage: 'PROSPECTING',
        amount: body.amount || 0,
        probability: 25,
        closeDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        owner: null,
        description: 'Standalone opportunity created for quote',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      const newOpportunity = persistentMockStore.opportunities.add(opportunityData)
      if (!newOpportunity) {
        console.error('Failed to create standalone opportunity')
        return NextResponse.json(
          { error: 'Failed to create opportunity for standalone quote' },
          { status: 500 }
        )
      }
      
      opportunityId = standaloneOpportunityId
    } else {
      // Verify that the provided opportunity exists
      const existingOpportunity = persistentMockStore.opportunities.getById(opportunityId)
      
      if (!existingOpportunity) {
        console.error('Provided opportunity does not exist:', opportunityId)
        return NextResponse.json(
          { error: 'Provided opportunity does not exist', details: 'The opportunity ID provided does not exist in the database' },
          { status: 400 }
        )
      }
      
      accountId = existingOpportunity.accountId
    }
    
    // Get account information for Acumatica sync
    const account = persistentMockStore.accounts.getById(accountId)
    if (!account) {
      console.error('Account not found:', accountId)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Get customer ID from account or from the request body
    const customerId = body.customerIdAcu || account.customerId || null
    
    console.log(`[QUOTE_CREATION] Customer ID resolved:`, {
      fromRequest: body.customerIdAcu,
      fromAccount: account.customerId,
      final: customerId
    })

    // Create quote data
    const quoteData = {
      id: quoteId,
      number: quoteNumber,
      name: body.quoteName,
      status: 'DRAFT',
      amount: body.amount || 0,
      expirationDate: body.expirationDate || null,
      terms: body.terms || 'N30',
      billTo: body.billTo || {},
      shipTo: body.shipTo || {},
      headerDiscountPct: body.headerDiscountPct || 0,
      tax: body.tax || 0,
      shipping: body.shipping || 0,
      opportunityId: opportunityId,
      accountId: accountId,
      customerId: customerId, // Store customer ID on quote
      syncStatus: 'PENDING',
      lastSyncError: null,
      payloadAcu: null,
      acumaticaQuoteId: null,
      pdfUrl: null,
      emailThreadId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lineItems: body.lineItems || []
    }

    // Add quote to persistent mock store
    const newQuote = persistentMockStore.quotes.add(quoteData)
    if (!newQuote) {
      console.error('Failed to create quote in mock store')
      return NextResponse.json(
        { error: 'Failed to create quote' },
        { status: 500 }
      )
    }

    console.log('Quote created successfully in mock store:', newQuote.id)

    // Try to sync with Acumatica
    try {
      console.log('Attempting Acumatica quote sync...', {
        quoteId: newQuote.id,
        quoteName: newQuote.name,
        accountId: account.id,
        customerId: account.customerId
      })

      // Add to sync queue for background processing
      await quoteSyncQueue.addQuote(newQuote.id, 1)

      console.log('Quote added to Acumatica sync queue')

    } catch (syncError) {
      console.error('Error adding quote to sync queue:', syncError)
      // Update quote with error status
      persistentMockStore.quotes.update(newQuote.id, {
        syncStatus: 'ERROR',
        lastSyncError: syncError instanceof Error ? syncError.message : 'Unknown sync error',
        updatedAt: new Date().toISOString()
      })
    }

    return NextResponse.json({
      quote: newQuote,
      message: 'Quote created successfully and queued for Acumatica sync',
      acumatica: {
        queued: true,
        message: 'Quote has been queued for Acumatica synchronization'
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating quote:', error)
    return NextResponse.json(
      { error: 'Failed to create quote', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}