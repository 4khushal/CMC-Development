import { NextRequest } from 'next/server'

// Global in-memory storage for mock data (persists across requests)
declare global {
  var mockAccounts: any[] | undefined
}

if (!global.mockAccounts) {
  global.mockAccounts = [
    {
      id: 'acc-1',
      name: 'ABC Corporation',
      type: 'CUSTOMER',
      website: 'https://abc-corp.com',
      primaryBrand: 'APU',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      contacts: [
        {
          id: 'contact-1',
          firstName: 'John',
          lastName: 'Smith',
          email: 'john.smith@abc.com',
          phone: '+1-555-0123',
          role: 'ARCHITECT'
        },
        {
          id: 'contact-2',
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane.doe@abc.com',
          phone: '+1-555-0124',
          role: 'CONTRACTOR'
        }
      ],
      opportunities: [
        {
          id: 'opp-1',
          name: 'ABC Office Building',
          stage: 'PROSPECTING',
          amount: 125000,
          probability: 25,
          closeDate: '2024-06-30T00:00:00Z',
          primaryBrand: 'APU'
        }
      ],
      orders: [
        {
          id: 'order-1',
          orderNumber: 'ORD-2024-001',
          totalAmount: 25000,
          status: 'PENDING',
          createdAt: '2024-01-20T14:30:00Z'
        }
      ],
      _count: {
        contacts: 2,
        opportunities: 1,
        orders: 1
      }
    },
    {
      id: 'acc-2',
      name: 'XYZ Industries',
      type: 'PROSPECT',
      website: 'https://xyz-ind.com',
      primaryBrand: 'PU',
      createdAt: '2024-01-20T09:15:00Z',
      updatedAt: '2024-01-20T09:15:00Z',
      contacts: [
        {
          id: 'contact-3',
          firstName: 'Bob',
          lastName: 'Johnson',
          email: 'bob.johnson@xyz-ind.com',
          phone: '+1-555-0125',
          role: 'DESIGNER'
        }
      ],
      opportunities: [
        {
          id: 'opp-2',
          name: 'XYZ Manufacturing Plant',
          stage: 'QUALIFICATION',
          amount: 75000,
          probability: 50,
          closeDate: '2024-08-15T00:00:00Z',
          primaryBrand: 'PU'
        }
      ],
      orders: [],
      _count: {
        contacts: 1,
        opportunities: 1,
        orders: 0
      }
    },
    {
      id: 'acc-3',
      name: 'DEF Construction',
      type: 'CUSTOMER',
      website: 'https://def-construction.com',
      primaryBrand: 'SBS',
      createdAt: '2024-02-01T11:45:00Z',
      updatedAt: '2024-02-01T11:45:00Z',
      contacts: [
        {
          id: 'contact-4',
          firstName: 'Alice',
          lastName: 'Williams',
          email: 'alice.williams@def-construction.com',
          phone: '+1-555-0126',
          role: 'CONTRACTOR'
        },
        {
          id: 'contact-5',
          firstName: 'Charlie',
          lastName: 'Brown',
          email: 'charlie.brown@def-construction.com',
          phone: '+1-555-0127',
          role: 'ARCHITECT'
        }
      ],
      opportunities: [
        {
          id: 'opp-3',
          name: 'DEF Residential Complex',
          stage: 'PROPOSAL',
          amount: 200000,
          probability: 75,
          closeDate: '2024-05-20T00:00:00Z',
          primaryBrand: 'SBS'
        },
        {
          id: 'opp-4',
          name: 'DEF Office Renovation',
          stage: 'NEGOTIATION',
          amount: 45000,
          probability: 60,
          closeDate: '2024-04-10T00:00:00Z',
          primaryBrand: 'SBS'
        }
      ],
      orders: [
        {
          id: 'order-2',
          orderNumber: 'ORD-2024-002',
          totalAmount: 15000,
          status: 'SHIPPED',
          createdAt: '2024-02-05T10:20:00Z'
        },
        {
          id: 'order-3',
          orderNumber: 'ORD-2024-003',
          totalAmount: 32000,
          status: 'DELIVERED',
          createdAt: '2024-02-10T16:45:00Z'
        }
      ],
      _count: {
        contacts: 2,
        opportunities: 2,
        orders: 2
      }
    },
    {
      id: 'acc-4',
      name: 'GHI Partners',
      type: 'PARTNER',
      website: 'https://ghi-partners.com',
      primaryBrand: 'WB',
      createdAt: '2024-02-10T14:20:00Z',
      updatedAt: '2024-02-10T14:20:00Z',
      contacts: [
        {
          id: 'contact-6',
          firstName: 'David',
          lastName: 'Miller',
          email: 'david.miller@ghi-partners.com',
          phone: '+1-555-0128',
          role: 'DISTRIBUTOR'
        }
      ],
      opportunities: [],
      orders: [],
      _count: {
        contacts: 1,
        opportunities: 0,
        orders: 0
      }
    },
    {
      id: 'acc-5',
      name: 'JKL Enterprises',
      type: 'CUSTOMER',
      website: 'https://jkl-enterprises.com',
      primaryBrand: 'SY',
      createdAt: '2024-02-15T08:30:00Z',
      updatedAt: '2024-02-15T08:30:00Z',
      contacts: [
        {
          id: 'contact-7',
          firstName: 'Eva',
          lastName: 'Garcia',
          email: 'eva.garcia@jkl-enterprises.com',
          phone: '+1-555-0129',
          role: 'HOMEOWNER'
        }
      ],
      opportunities: [
        {
          id: 'opp-5',
          name: 'JKL Custom Home',
          stage: 'CLOSED_WON',
          amount: 85000,
          probability: 100,
          closeDate: '2024-03-01T00:00:00Z',
          primaryBrand: 'SY'
        }
      ],
      orders: [
        {
          id: 'order-4',
          orderNumber: 'ORD-2024-004',
          totalAmount: 85000,
          status: 'DELIVERED',
          createdAt: '2024-03-01T12:00:00Z'
        }
      ],
      _count: {
        contacts: 1,
        opportunities: 1,
        orders: 1
      }
    }
  ]
}

// GET /api/accounts-mock - List accounts with filters
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const brand = searchParams.get('brand') || ''
    const type = searchParams.get('type') || ''

    let filteredAccounts = [...global.mockAccounts]

    // Apply search filter
    if (search) {
      filteredAccounts = filteredAccounts.filter(account =>
        account.name.toLowerCase().includes(search.toLowerCase()) ||
        account.website?.toLowerCase().includes(search.toLowerCase())
      )
    }

    // Apply brand filter
    if (brand && brand !== 'all') {
      filteredAccounts = filteredAccounts.filter(account => account.primaryBrand === brand)
    }

    // Apply type filter
    if (type && type !== 'all') {
      filteredAccounts = filteredAccounts.filter(account => account.type === type)
    }

    return Response.json({
      accounts: filteredAccounts,
      total: filteredAccounts.length
    })
  } catch (error) {
    console.error('Error fetching accounts:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/accounts-mock - Create new account
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    const newAccount = {
      id: `acc-${Date.now()}`,
      name: body.name || 'New Account',
      type: body.type || 'CUSTOMER',
      website: body.website || null,
      primaryBrand: body.primaryBrand || 'APU',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      contacts: [],
      opportunities: [],
      orders: [],
      _count: {
        contacts: 0,
        opportunities: 0,
        orders: 0
      }
    }

    global.mockAccounts.push(newAccount)

    return Response.json({ account: newAccount }, { status: 201 })
  } catch (error) {
    console.error('Error creating account:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
