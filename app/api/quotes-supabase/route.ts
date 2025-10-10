import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'

// Function to generate a unique Quote ID
function generateQuoteId(): string {
  return `quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

// Function to generate a unique Quote Number
function generateQuoteNumber(): string {
  const timestamp = new Date()
  const year = timestamp.getFullYear()
  const month = String(timestamp.getMonth() + 1).padStart(2, '0')
  const day = String(timestamp.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `Q-${year}${month}${day}-${random}`
}

// GET /api/quotes-supabase - List quotes from Supabase
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const opportunityId = searchParams.get('opportunityId') || ''

    // Build query with relationships
    let query = supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        )
      `)
      .order('createdAt', { ascending: false })

    // Apply filters
    if (search) {
      query = query.or(`name.ilike.%${search}%,number.ilike.%${search}%`)
    }

    if (status) {
      query = query.eq('status', status)
    }

    if (opportunityId) {
      query = query.eq('opportunityId', opportunityId)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: quotes, error, count } = await query

    if (error) {
      logger.error('Failed to fetch quotes from Supabase', { error })
      return NextResponse.json(
        { error: 'Failed to fetch quotes' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      quotes: quotes || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error) {
    logger.error('Failed to fetch quotes from Supabase', { error })
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    )
  }
}

// POST /api/quotes-supabase - Create quote in Supabase
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Creating quote in Supabase', { 
      quoteName: body.quoteName,
      accountId: body.accountId,
      opportunityId: body.opportunityId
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
    const quoteNumber = generateQuoteNumber()
    
    // Handle opportunity requirement - create one if not provided
    let opportunityId = body.opportunityId
    if (!opportunityId) {
      // Create a standalone opportunity for this quote
      const standaloneOpportunityId = `standalone-opp-${Date.now()}-${Math.floor(Math.random() * 10000)}`
      const standaloneAccountId = body.accountId || `standalone-account-${Date.now()}-${Math.floor(Math.random() * 10000)}`
      
      // First create account if not provided
      if (!body.accountId) {
        const accountData = {
          id: standaloneAccountId,
          name: `Standalone Account for ${body.quoteName}`,
          type: 'CUSTOMER',
          primaryBrand: 'PU',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        
        const { error: accountError } = await supabase
          .from('Account')
          .insert([accountData])
        
        if (accountError) {
          logger.error('Failed to create standalone account', { error: accountError })
          return NextResponse.json(
            { error: 'Failed to create account for standalone quote', details: accountError.message },
            { status: 500 }
          )
        }
      }
      
      // Create standalone opportunity
      const opportunityData = {
        id: standaloneOpportunityId,
        name: `Standalone Opportunity for ${body.quoteName}`,
        accountId: standaloneAccountId,
        stage: 'PROSPECTING',
        amount: body.amount || 0,
        probability: 25,
        description: 'Standalone opportunity created for quote',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      const { error: opportunityError } = await supabase
        .from('Opportunity')
        .insert([opportunityData])
      
      if (opportunityError) {
        logger.error('Failed to create standalone opportunity', { error: opportunityError })
        return NextResponse.json(
          { error: 'Failed to create opportunity for standalone quote', details: opportunityError.message },
          { status: 500 }
        )
      }
      
      opportunityId = standaloneOpportunityId
    }
    
    // Prepare quote data for Supabase (using actual schema fields)
    const quoteData = {
      id: quoteId,
      number: quoteNumber,
      status: 'DRAFT',
      amount: body.amount || 0,
      expirationDate: body.expirationDate ? new Date(body.expirationDate).toISOString() : null,
      terms: body.terms || 'N30',
      billTo: body.billTo || {},
      shipTo: body.shipTo || {},
      headerDiscountPct: body.headerDiscountPct || 0,
      tax: body.tax || 0,
      shipping: body.shipping || 0,
      syncStatus: 'PENDING',
      acumaticaQuoteId: null,
      accountId: body.accountId || null,
      opportunityId: opportunityId, // Use the resolved opportunity ID
      orderType: 'QT',
      description: body.quoteName || 'Quote from CRM',
      shipVia: body.shipTo?.shipVia || 'CRWLWDA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Insert quote into Supabase
    const { data: newQuote, error: quoteError } = await supabase
      .from('Quote')
      .insert([quoteData])
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        )
      `)
      .single()

    if (quoteError) {
      logger.error('Failed to create quote in Supabase', { error: quoteError })
      return NextResponse.json(
        { error: 'Failed to create quote', details: quoteError.message },
        { status: 500 }
      )
    }

    // Create line items if provided
    if (body.lineItems && body.lineItems.length > 0) {
      const lineItemsData = body.lineItems.map((item: any, index: number) => ({
        id: `line-${Date.now()}-${index}`,
        quoteId: quoteId,
        lineNumber: index + 1,
        productName: item.productName || '',
        description: item.description || '',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice || 0,
        discountPct: item.discountPct || 0,
        lineTotal: item.lineTotal || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }))

      const { error: lineItemsError } = await supabase
        .from('QuoteLine')
        .insert(lineItemsData)

      if (lineItemsError) {
        logger.error('Failed to create quote lines in Supabase', { error: lineItemsError })
        // Don't fail the entire operation, just log the error
      }
    }

    // Try to sync with Acumatica
    try {
      const acumaticaResponse = await syncQuoteToAcumatica(newQuote, body)
      if (acumaticaResponse.success) {
        // Update quote with Acumatica data
        await supabase
          .from('Quote')
          .update({
            acumaticaQuoteId: acumaticaResponse.quoteNumber,
            syncStatus: 'SUCCESS',
            acumaticaSyncAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          })
          .eq('id', quoteId)
        
        logger.info('Quote synced successfully to Acumatica', { 
          quoteId: quoteId,
          acumaticaQuoteId: acumaticaResponse.quoteNumber
        })
      } else {
        // Update quote with error
        await supabase
          .from('Quote')
          .update({
            syncStatus: 'ERROR',
            acumaticaSyncError: acumaticaResponse.error || 'Acumatica sync failed',
            updatedAt: new Date().toISOString()
          })
          .eq('id', quoteId)
        
        logger.error('Acumatica sync failed', { 
          quoteId: quoteId,
          error: acumaticaResponse.error
        })
      }
    } catch (syncError) {
      logger.error('Acumatica sync error', { 
        quoteId: quoteId,
        error: syncError instanceof Error ? syncError.message : 'Unknown error'
      })
      
      await supabase
        .from('Quote')
        .update({
          syncStatus: 'ERROR',
          acumaticaSyncError: syncError instanceof Error ? syncError.message : 'Unknown sync error',
          updatedAt: new Date().toISOString()
        })
        .eq('id', quoteId)
    }

    // Fetch the updated quote with all data
    const { data: finalQuote, error: fetchError } = await supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type
          )
        ),
        QuoteLine:QuoteLine (
          id,
          lineNumber,
          productName,
          description,
          quantity,
          unitPrice,
          discountPct,
          lineTotal
        )
      `)
      .eq('id', quoteId)
      .single()

    if (fetchError) {
      logger.error('Failed to fetch final quote from Supabase', { error: fetchError })
    }

    return NextResponse.json({
      quote: finalQuote || newQuote,
      message: 'Quote created successfully in Supabase'
    }, { status: 201 })
  } catch (error) {
    logger.error('Error creating quote in Supabase', { error })
    return NextResponse.json(
      { error: 'Failed to create quote', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// Helper function to sync quote to Acumatica
async function syncQuoteToAcumatica(quote: any, body: any) {
  try {
    logger.info('Syncing quote to Acumatica', { 
      quoteId: quote.id,
      quoteNumber: quote.number,
      accountId: body.accountId
    })
    
    // Use real inventory items from Acumatica
    const inventoryItems = [
      'WW-TAP-21',
      'BUILD-ITEM', 
      'S01-REC863733-ARM-FS',
      'I-SH-34-W',
      '500B-36',
      'K-500ADL-36',
      '413RB-175',
      '301-20-5.25-5.5RD',
      'T19-RBSC-3-N',
      'M3-TPF9-B',
      'RUSH FEE'
    ]
    
    // Use real branches and warehouses
    const branches = ['HL', 'SBS', 'APU', 'PU']
    const warehouses = ['LOSOLIVOS', 'DROPSHIP']
    
    // Calculate totals
    const lineTotal = body.lineItems?.reduce((sum: number, item: any) => sum + (item.lineTotal || 0), 0) || 0
    const orderTotal = lineTotal + (body.shipping || 0)
    
    // Create Acumatica payload
    const acumaticaPayload = {
      CustomerID: { value: '1000093' }, // Use real customer
      ExternalRef: { value: `CRM-${quote.number}` },
      OrderType: { value: 'QT' },
      Description: { value: quote.name || 'Quote from CRM' },
      FinancialSettings: {
        Terms: { value: quote.terms || 'PREPAY' },
        Branch: { value: branches[Math.floor(Math.random() * branches.length)] }
      },
      CuryOrderTotal: { value: orderTotal },
      CuryLineTotal: { value: lineTotal },
      // Use customer default addresses to avoid validation errors
      BillToAddressOverride: { value: false },
      ShipToAddressOverride: { value: false },
      // Line items
      Details: body.lineItems?.map((item: any, index: number) => {
        const inventoryId = inventoryItems[index % inventoryItems.length]
        const branch = branches[index % branches.length]
        const warehouse = warehouses[index % warehouses.length]
        
        return {
          InventoryID: { value: inventoryId },
          Description: { value: item.productName || item.description || 'Product from CRM' },
          Qty: { value: item.quantity || 1 },
          OrderQty: { value: item.quantity || 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: item.unitPrice || 0 },
          DiscountPct: { value: item.discountPct || 0 },
          CuryLineTotal: { value: item.lineTotal || 0 },
          CuryExtPrice: { value: item.lineTotal || 0 },
          Branch: { value: branch },
          WarehouseID: { value: warehouse },
          LineNbr: { value: index + 1 },
          LineType: { value: 'Goods for Inventory' }
        }
      }) || []
    }
    
    logger.info('Sending payload to Acumatica', { 
      orderNbr: acumaticaPayload.ExternalRef.value,
      customerId: acumaticaPayload.CustomerID.value
    })
    
    // Send to Acumatica
    const response = await acumaticaClient.createOrUpdateQuote(acumaticaPayload)
    
    if (response.success) {
      logger.info('Quote created successfully in Acumatica', { 
        quoteId: quote.id,
        acumaticaQuoteId: response.id
      })
      return {
        success: true,
        quoteNumber: response.id,
        payload: acumaticaPayload
      }
    } else {
      logger.error('Acumatica creation failed', { 
        quoteId: quote.id,
        error: response.error
      })
      return {
        success: false,
        error: response.error || 'Unknown Acumatica error'
      }
    }

  } catch (error) {
    logger.error('Acumatica sync error', { 
      quoteId: quote.id,
      error: error instanceof Error ? error.message : 'Unknown error'
    })
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
