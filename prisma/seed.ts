import { PrismaClient, Brand, DataSource, ContactRole, MarketSegment, LeadStatus, AccountType, OpportunityStage, SyncStatus, InvoiceStatus, UserRole } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@carlsbadmanufacturing.com' },
    update: {},
    create: {
      email: 'admin@carlsbadmanufacturing.com',
      role: UserRole.ADMIN,
      brandScope: [Brand.APU, Brand.PU, Brand.SBS, Brand.WB, Brand.SY, Brand.HL],
    },
  })

  const salesUser = await prisma.user.upsert({
    where: { email: 'sales@carlsbadmanufacturing.com' },
    update: {},
    create: {
      email: 'sales@carlsbadmanufacturing.com',
      role: UserRole.SALES,
      brandScope: [Brand.APU, Brand.PU, Brand.SBS],
    },
  })

  console.log('Created users')

  // Create products
  const products = [
    {
      name: 'APU Architectural Panel - Standard',
      sku: 'APU-001-STD',
      family: 'Architectural Panels',
      standardPrice: 125.50,
      brand: Brand.APU,
      finish: 'Anodized Aluminum',
      material: 'Aluminum',
      dimensions: '4\' x 8\'',
      itemIdAcu: 'APU001',
      uom: 'SF',
      itemClass: 'Architectural',
      active: true,
    },
    {
      name: 'APU Architectural Panel - Premium',
      sku: 'APU-002-PREM',
      family: 'Architectural Panels',
      standardPrice: 185.75,
      brand: Brand.APU,
      finish: 'Powder Coated',
      material: 'Aluminum',
      dimensions: '4\' x 8\'',
      itemIdAcu: 'APU002',
      uom: 'SF',
      itemClass: 'Architectural',
      active: true,
    },
    {
      name: 'PU Composite Panel - Standard',
      sku: 'PU-001-STD',
      family: 'Composite Panels',
      standardPrice: 95.25,
      brand: Brand.PU,
      finish: 'Smooth',
      material: 'Composite',
      dimensions: '4\' x 10\'',
      itemIdAcu: 'PU001',
      uom: 'SF',
      itemClass: 'Composite',
      active: true,
    },
    {
      name: 'PU Composite Panel - Textured',
      sku: 'PU-002-TEX',
      family: 'Composite Panels',
      standardPrice: 105.50,
      brand: Brand.PU,
      finish: 'Textured',
      material: 'Composite',
      dimensions: '4\' x 10\'',
      itemIdAcu: 'PU002',
      uom: 'SF',
      itemClass: 'Composite',
      active: true,
    },
    {
      name: 'SBS Siding Board - Cedar',
      sku: 'SBS-001-CED',
      family: 'Siding Boards',
      standardPrice: 75.00,
      brand: Brand.SBS,
      finish: 'Natural Cedar',
      material: 'Cedar Wood',
      dimensions: '1x8x12\'',
      itemIdAcu: 'SBS001',
      uom: 'LF',
      itemClass: 'Siding',
      active: true,
    },
    {
      name: 'SBS Siding Board - Pine',
      sku: 'SBS-002-PIN',
      family: 'Siding Boards',
      standardPrice: 65.50,
      brand: Brand.SBS,
      finish: 'Natural Pine',
      material: 'Pine Wood',
      dimensions: '1x8x12\'',
      itemIdAcu: 'SBS002',
      uom: 'LF',
      itemClass: 'Siding',
      active: true,
    },
    {
      name: 'WB Weather Board - Aluminum',
      sku: 'WB-001-ALU',
      family: 'Weather Boards',
      standardPrice: 85.25,
      brand: Brand.WB,
      finish: 'Anodized',
      material: 'Aluminum',
      dimensions: '1x6x16\'',
      itemIdAcu: 'WB001',
      uom: 'LF',
      itemClass: 'Weather',
      active: true,
    },
    {
      name: 'WB Weather Board - Steel',
      sku: 'WB-002-STL',
      family: 'Weather Boards',
      standardPrice: 78.75,
      brand: Brand.WB,
      finish: 'Galvanized',
      material: 'Steel',
      dimensions: '1x6x16\'',
      itemIdAcu: 'WB002',
      uom: 'LF',
      itemClass: 'Weather',
      active: true,
    },
    {
      name: 'SY System Component - Bracket',
      sku: 'SY-001-BRK',
      family: 'System Components',
      standardPrice: 25.50,
      brand: Brand.SY,
      finish: 'Powder Coated',
      material: 'Steel',
      dimensions: '2" x 4" x 6"',
      itemIdAcu: 'SY001',
      uom: 'EA',
      itemClass: 'Hardware',
      active: true,
    },
    {
      name: 'HL Hardware - Fastener Kit',
      sku: 'HL-001-FST',
      family: 'Hardware',
      standardPrice: 15.75,
      brand: Brand.HL,
      finish: 'Stainless Steel',
      material: 'Stainless Steel',
      dimensions: 'Kit',
      itemIdAcu: 'HL001',
      uom: 'KT',
      itemClass: 'Hardware',
      active: true,
    },
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: product,
    })
  }

  console.log('Created products')

  // Create accounts
  const accounts = [
    {
      name: 'ABC Corporation',
      type: AccountType.CUSTOMER,
      website: 'https://abccorp.com',
      customerIdAcu: 'CUST001',
      acumaticaStatus: 'SYNCED' as const,
      primaryBrand: Brand.APU,
      billingAddress: {
        company: 'ABC Corporation',
        address1: '123 Business St',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90210',
        country: 'USA',
      },
      shippingAddress: {
        company: 'ABC Corporation',
        address1: '123 Business St',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90210',
        country: 'USA',
      },
    },
    {
      name: 'XYZ Industries',
      type: AccountType.CUSTOMER,
      website: 'https://xyzindustries.com',
      customerIdAcu: 'CUST002',
      acumaticaStatus: 'SYNCED' as const,
      primaryBrand: Brand.PU,
      billingAddress: {
        company: 'XYZ Industries',
        address1: '456 Industrial Ave',
        city: 'San Francisco',
        state: 'CA',
        zip: '94102',
        country: 'USA',
      },
    },
    {
      name: 'DEF Construction',
      type: AccountType.PROSPECT,
      website: 'https://defconstruction.com',
      primaryBrand: Brand.SBS,
      billingAddress: {
        company: 'DEF Construction',
        address1: '789 Builder Blvd',
        city: 'San Diego',
        state: 'CA',
        zip: '92101',
        country: 'USA',
      },
    },
  ]

  const createdAccounts = []
  for (const account of accounts) {
    const created = await prisma.account.upsert({
      where: { name: account.name },
      update: {},
      create: account,
    })
    createdAccounts.push(created)
  }

  console.log('Created accounts')

  // Create contacts
  const contacts = [
    {
      accountId: createdAccounts[0].id,
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@abccorp.com',
      phone: '+1-555-0123',
      title: 'Project Manager',
      contactRole: ContactRole.ARCHITECT,
      brandPreference: Brand.APU,
      marketingOptIn: true,
    },
    {
      accountId: createdAccounts[1].id,
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane.doe@xyzindustries.com',
      phone: '+1-555-0456',
      title: 'Procurement Manager',
      contactRole: ContactRole.CONTRACTOR,
      brandPreference: Brand.PU,
      marketingOptIn: true,
    },
    {
      accountId: createdAccounts[2].id,
      firstName: 'Bob',
      lastName: 'Johnson',
      email: 'bob.johnson@defconstruction.com',
      phone: '+1-555-0789',
      title: 'Design Director',
      contactRole: ContactRole.DESIGNER,
      brandPreference: Brand.SBS,
      marketingOptIn: false,
    },
  ]

  const createdContacts = []
  for (const contact of contacts) {
    const created = await prisma.contact.upsert({
      where: { email: contact.email },
      update: {},
      create: contact,
    })
    createdContacts.push(created)
  }

  console.log('Created contacts')

  // Create opportunities
  const opportunities = [
    {
      accountId: createdAccounts[0].id,
      primaryContactId: createdContacts[0].id,
      stage: OpportunityStage.QUOTE_SENT,
      useCase: 'Office building facade renovation',
      estimatedInstallDate: new Date('2024-06-01'),
      budget: 150000,
      probability: 75,
      primaryBrand: Brand.APU,
    },
    {
      accountId: createdAccounts[1].id,
      primaryContactId: createdContacts[1].id,
      stage: OpportunityStage.NEGOTIATION,
      useCase: 'Manufacturing facility siding',
      estimatedInstallDate: new Date('2024-07-15'),
      budget: 85000,
      probability: 60,
      primaryBrand: Brand.PU,
    },
    {
      accountId: createdAccounts[2].id,
      primaryContactId: createdContacts[2].id,
      stage: OpportunityStage.CLOSED_WON,
      useCase: 'Residential development siding',
      estimatedInstallDate: new Date('2024-05-01'),
      budget: 120000,
      probability: 100,
      primaryBrand: Brand.SBS,
    },
  ]

  const createdOpportunities = []
  for (const opportunity of opportunities) {
    const created = await prisma.opportunity.upsert({
      where: { 
        accountId_primaryContactId: {
          accountId: opportunity.accountId,
          primaryContactId: opportunity.primaryContactId!,
        }
      },
      update: {},
      create: opportunity,
    })
    createdOpportunities.push(created)
  }

  console.log('Created opportunities')

  // Create leads
  const leads = [
    {
      firstName: 'Sarah',
      lastName: 'Wilson',
      company: 'GHI Architects',
      email: 'sarah.wilson@ghi.com',
      phone: '+1-555-0321',
      city: 'Seattle',
      state: 'WA',
      country: 'USA',
      brand: Brand.WB,
      dataSource: DataSource.WEBSITE,
      productInterest: 'Government building materials',
      contactRole: ContactRole.ARCHITECT,
      marketSegment: MarketSegment.PUBLIC,
      leadScore: 58,
      status: LeadStatus.NURTURE,
      qualificationNotes: 'Long-term project - needs nurturing',
    },
    {
      firstName: 'Mike',
      lastName: 'Brown',
      company: 'JKL Contractors',
      email: 'mike.brown@jkl.com',
      phone: '+1-555-0654',
      city: 'Portland',
      state: 'OR',
      country: 'USA',
      brand: Brand.SY,
      dataSource: DataSource.REFERRAL,
      productInterest: 'System components for large project',
      contactRole: ContactRole.CONTRACTOR,
      marketSegment: MarketSegment.COMMERCIAL,
      leadScore: 72,
      status: LeadStatus.WORKING,
      qualificationNotes: 'Referred by existing customer - high potential',
    },
    {
      firstName: 'Lisa',
      lastName: 'Davis',
      company: 'MNO Design Studio',
      email: 'lisa.davis@mno.com',
      phone: '+1-555-0987',
      city: 'Vancouver',
      state: 'BC',
      country: 'Canada',
      brand: Brand.HL,
      dataSource: DataSource.GOOGLE,
      productInterest: 'Hardware for architectural projects',
      contactRole: ContactRole.DESIGNER,
      marketSegment: MarketSegment.HOSPITALITY,
      leadScore: 45,
      status: LeadStatus.NEW,
      qualificationNotes: 'Early stage - needs qualification',
    },
  ]

  for (const lead of leads) {
    await prisma.lead.upsert({
      where: { email: lead.email },
      update: {},
      create: lead,
    })
  }

  console.log('Created leads')

  // Create quotes
  const quotes = [
    {
      opportunityId: createdOpportunities[0].id,
      number: 'Q-2024-001',
      expirationDate: new Date('2024-03-15'),
      terms: 'Net 30 days',
      headerDiscountPct: 5,
      tax: 12000,
      shipping: 2500,
      syncStatus: SyncStatus.SUCCESS,
      acumaticaQuoteId: 'ACU-Q-001',
      billTo: {
        company: 'ABC Corporation',
        address1: '123 Business St',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90210',
      },
      shipTo: {
        company: 'ABC Corporation',
        address1: '123 Business St',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90210',
      },
    },
    {
      opportunityId: createdOpportunities[1].id,
      number: 'Q-2024-002',
      expirationDate: new Date('2024-03-20'),
      terms: 'Net 45 days',
      headerDiscountPct: 0,
      tax: 6800,
      shipping: 1800,
      syncStatus: SyncStatus.PENDING,
      billTo: {
        company: 'XYZ Industries',
        address1: '456 Industrial Ave',
        city: 'San Francisco',
        state: 'CA',
        zip: '94102',
      },
    },
  ]

  const createdQuotes = []
  for (const quote of quotes) {
    const created = await prisma.quote.upsert({
      where: { number: quote.number },
      update: {},
      create: quote,
    })
    createdQuotes.push(created)
  }

  console.log('Created quotes')

  // Create quote lines
  const quoteLines = [
    {
      quoteId: createdQuotes[0].id,
      productId: (await prisma.product.findUnique({ where: { sku: 'APU-001-STD' } }))!.id,
      quantity: 1000,
      unitPrice: 125.50,
      discountPct: 5,
      lineTotal: 119225,
      brand: Brand.APU,
      finish: 'Anodized Aluminum',
      dimensions: '4\' x 8\'',
    },
    {
      quoteId: createdQuotes[0].id,
      productId: (await prisma.product.findUnique({ where: { sku: 'APU-002-PREM' } }))!.id,
      quantity: 500,
      unitPrice: 185.75,
      discountPct: 5,
      lineTotal: 88231.25,
      brand: Brand.APU,
      finish: 'Powder Coated',
      dimensions: '4\' x 8\'',
    },
    {
      quoteId: createdQuotes[1].id,
      productId: (await prisma.product.findUnique({ where: { sku: 'PU-001-STD' } }))!.id,
      quantity: 800,
      unitPrice: 95.25,
      discountPct: 0,
      lineTotal: 76200,
      brand: Brand.PU,
      finish: 'Smooth',
      dimensions: '4\' x 10\'',
    },
  ]

  for (const line of quoteLines) {
    await prisma.quoteLine.create({
      data: line,
    })
  }

  console.log('Created quote lines')

  // Create orders
  const orders = [
    {
      accountId: createdAccounts[2].id,
      opportunityId: createdOpportunities[2].id,
      number: 'SO-2024-001',
      requestedShipDate: new Date('2024-05-01'),
      syncStatus: SyncStatus.SUCCESS,
      acumaticaSalesOrderId: 'ACU-SO-001',
      billTo: {
        company: 'DEF Construction',
        address1: '789 Builder Blvd',
        city: 'San Diego',
        state: 'CA',
        zip: '92101',
      },
    },
  ]

  const createdOrders = []
  for (const order of orders) {
    const created = await prisma.order.upsert({
      where: { number: order.number },
      update: {},
      create: order,
    })
    createdOrders.push(created)
  }

  console.log('Created orders')

  // Create order lines
  const orderLines = [
    {
      orderId: createdOrders[0].id,
      productId: (await prisma.product.findUnique({ where: { sku: 'SBS-001-CED' } }))!.id,
      quantity: 2000,
      unitPrice: 75.00,
      lineTotal: 150000,
      itemIdAcu: 'SBS001',
    },
  ]

  for (const line of orderLines) {
    await prisma.orderLine.create({
      data: line,
    })
  }

  console.log('Created order lines')

  // Create invoices
  const invoices = [
    {
      orderId: createdOrders[0].id,
      number: 'INV-2024-001',
      amount: 150000,
      balance: 0,
      dueDate: new Date('2024-04-15'),
      status: InvoiceStatus.PAID,
      acumaticaInvoiceId: 'ACU-INV-001',
    },
  ]

  for (const invoice of invoices) {
    await prisma.invoice.upsert({
      where: { number: invoice.number },
      update: {},
      create: invoice,
    })
  }

  console.log('Created invoices')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })









