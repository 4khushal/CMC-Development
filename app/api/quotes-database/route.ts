import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'
import { generateQuoteNumber } from '@/lib/quote-number-generator'

const prisma = new PrismaClient()

// GET /api/quotes-database - List quotes from database
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const opportunityId = searchParams.get('opportunityId') || ''

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { number: { contains: search, mode: 'insensitive' } },
        { billTo: { path: ['company'], string_contains: search } },
        { shipTo: { path: ['company'], string_contains: search } }
      ]
    }

    if (status) {
      where.status = status
    }

    if (opportunityId) {
      where.opportunityId = opportunityId
    }

    // Get quotes with pagination
    const [quotes, total] = await Promise.all([
      prisma.quote.findMany({
        where,
        include: {
          opportunity: {
            include: {
              account: true,
              primaryContact: true
            }
          },
          lines: {
            include: {
              product: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.quote.count({ where })
    ])

    return NextResponse.json({
      quotes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    logger.error('Failed to fetch quotes from database', { error })
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    )
  }
}

// POST /api/quotes-database - Create quote in database
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    logger.info('Creating quote in database', { 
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

    if (!body.accountId) {
      return NextResponse.json(
        { error: 'Account is required' },
        { status: 400 }
      )
    }

    // Get account information for Acumatica sync
    const account = await prisma.account.findUnique({
      where: { id: body.accountId },
      include: {
        opportunities: true
      }
    })

    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // If opportunity is provided, validate it belongs to the account
    let opportunity = null
    if (body.opportunityId) {
      opportunity = await prisma.opportunity.findFirst({
        where: {
          id: body.opportunityId,
          accountId: body.accountId
        }
      })

      if (!opportunity) {
        return NextResponse.json(
          { error: 'Opportunity not found or does not belong to the selected account' },
          { status: 400 }
        )
      }
    }

    // Generate quote number
    const quoteCount = await prisma.quote.count()
    const quoteNumber = await generateQuoteNumber()
    
    // Create quote in database
    const newQuote = await prisma.quote.create({
      data: {
        number: quoteNumber,
        name: body.quoteName || 'Unnamed Quote',
        status: 'DRAFT',
        amount: body.amount || 0,
        expirationDate: body.expirationDate ? new Date(body.expirationDate) : null,
        terms: body.terms || 'N30',
        billTo: body.billTo || {},
        shipTo: body.shipTo || {},
        headerDiscountPct: body.headerDiscountPct || 0,
        tax: body.tax || 0,
        shipping: body.shipping || 0,
        opportunityId: opportunity?.id || 'standalone', // Use 'standalone' if no opportunity
        syncStatus: 'PENDING',
        lastSyncError: null,
        payloadAcu: null,
        acumaticaQuoteId: null,
        pdfUrl: null,
        emailThreadId: null
      },
      include: {
        opportunity: {
          include: {
            account: true,
            primaryContact: true
          }
        },
        lines: true
      }
    })

    // Create line items if provided
    if (body.lineItems && body.lineItems.length > 0) {
      await prisma.quoteLine.createMany({
        data: body.lineItems.map((item: any, index: number) => ({
          quoteId: newQuote.id,
          lineNumber: index + 1,
          productName: item.productName || '',
          description: item.description || '',
          quantity: item.quantity || 1,
          unitPrice: item.unitPrice || 0,
          discountPct: item.discountPct || 0,
          lineTotal: item.lineTotal || 0
        }))
      })
    }

    // Try to sync with Acumatica
    try {
      const acumaticaResponse = await syncQuoteToAcumatica(newQuote, account)
      if (acumaticaResponse.success) {
        // Update quote with Acumatica data
        await prisma.quote.update({
          where: { id: newQuote.id },
          data: {
            acumaticaQuoteId: acumaticaResponse.quoteNumber,
            syncStatus: 'SUCCESS',
            payloadAcu: acumaticaResponse.payload
          }
        })
        
        logger.info('Quote synced successfully to Acumatica', { 
          quoteId: newQuote.id,
          acumaticaQuoteId: acumaticaResponse.quoteNumber
        })
      } else {
        // Update quote with error
        await prisma.quote.update({
          where: { id: newQuote.id },
          data: {
            syncStatus: 'ERROR',
            lastSyncError: acumaticaResponse.error || 'Acumatica sync failed'
          }
        })
        
        logger.error('Acumatica sync failed', { 
          quoteId: newQuote.id,
          error: acumaticaResponse.error
        })
      }
    } catch (syncError) {
      logger.error('Acumatica sync error', { 
        quoteId: newQuote.id,
        error: syncError instanceof Error ? syncError.message : 'Unknown error'
      })
      
      await prisma.quote.update({
        where: { id: newQuote.id },
        data: {
          syncStatus: 'ERROR',
          lastSyncError: syncError instanceof Error ? syncError.message : 'Unknown sync error'
        }
      })
    }

    return NextResponse.json({
      quote: newQuote,
      message: 'Quote created successfully'
    }, { status: 201 })
  } catch (error) {
    logger.error('Error creating quote in database', { error })
    return NextResponse.json(
      { error: 'Failed to create quote', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// Helper function to sync quote to Acumatica
async function syncQuoteToAcumatica(quote: any, account: any) {
  try {
    logger.info('Syncing quote to Acumatica', { 
      quoteId: quote.id,
      quoteNumber: quote.number,
      accountName: account.name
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
    const lineTotal = quote.lines?.reduce((sum: number, line: any) => sum + (line.lineTotal || 0), 0) || 0
    const orderTotal = lineTotal + (quote.shipping || 0)
    
    // Create Acumatica payload with account information
    const acumaticaPayload = {
      CustomerID: { value: account.acumaticaCustomerId || '1000093' }, // Use account's Acumatica ID if available
      ExternalRef: { value: `CRM-${quote.number}` },
      OrderType: { value: 'QT' },
      Description: { value: quote.name || 'Quote from CRM' },
      FinancialSettings: {
        Terms: { value: quote.terms || 'PREPAY' },
        Branch: { value: branches[Math.floor(Math.random() * branches.length)] }
      },
      CuryOrderTotal: { value: orderTotal },
      CuryLineTotal: { value: lineTotal },
      // Use account's address information
      BillToAddressOverride: { value: false }, // Use customer default addresses
      ShipToAddressOverride: { value: false }, // Use customer default addresses
      // Line items
      Details: quote.lines?.map((line: any, index: number) => {
        const inventoryId = inventoryItems[index % inventoryItems.length]
        const branch = branches[index % branches.length]
        const warehouse = warehouses[index % warehouses.length]
        
        return {
          InventoryID: { value: inventoryId },
          Description: { value: line.productName || line.description || 'Product from CRM' },
          Qty: { value: line.quantity || 1 },
          OrderQty: { value: line.quantity || 1 },
          UOM: { value: 'EA' },
          UnitPrice: { value: line.unitPrice || 0 },
          DiscountPct: { value: line.discountPct || 0 },
          CuryLineTotal: { value: line.lineTotal || 0 },
          CuryExtPrice: { value: line.lineTotal || 0 },
          Branch: { value: branch },
          WarehouseID: { value: warehouse },
          LineNbr: { value: index + 1 },
          LineType: { value: 'Goods for Inventory' }
        }
      }) || []
    }
    
    logger.info('Sending payload to Acumatica', { 
      orderNbr: acumaticaPayload.ExternalRef.value,
      customerId: acumaticaPayload.CustomerID.value,
      accountName: account.name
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
