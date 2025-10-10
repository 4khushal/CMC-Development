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
      email: 'info@abc-corp.com',
      phone: '+1-555-0100',
      address: '123 Business St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'US',
      industry: 'Technology',
      annualRevenue: 5000000,
      employeeCount: 150,
      description: 'Leading technology company specializing in innovative solutions',
      taxZone: 'AVALARA',
      taxRegistrationId: 'TAX-123456',
      billingAddress: {
        addressLine1: '123 Business St',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'US'
      },
      shippingAddress: {
        addressLine1: '123 Business St',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'US'
      },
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
      email: 'contact@xyz-ind.com',
      phone: '+1-555-0200',
      address: '456 Industrial Ave',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'US',
      industry: 'Manufacturing',
      annualRevenue: 2500000,
      employeeCount: 75,
      description: 'Manufacturing company focused on industrial solutions',
      taxZone: 'AVALARA',
      taxRegistrationId: 'TAX-789012',
      billingAddress: {
        addressLine1: '456 Industrial Ave',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
        country: 'US'
      },
      shippingAddress: {
        addressLine1: '456 Industrial Ave',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
        country: 'US'
      },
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
    }
  ]
}

// GET /api/accounts-mock/[id] - Get account by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id
    
    const account = global.mockAccounts.find(acc => acc.id === accountId)
    
    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 })
    }

    return Response.json({ account })
  } catch (error) {
    console.error('Error fetching account:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
