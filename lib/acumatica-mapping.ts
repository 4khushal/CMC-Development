import { Brand } from '@prisma/client'

// Acumatica Quote Response Interface
export interface AcumaticaQuoteResponse {
  UsrCCSubTotal?: { value: number | null }
  UsrCCRequestedTransferDate?: { value: string }
  Status?: { value: string }
  ShipVia?: { value: string }
  ShipToContactOverride?: { value: boolean }
  ShipToContact?: {
    Phone1?: { value: string }
    Email?: { value: string }
    BusinessName?: { value: string }
    Attention?: { value: string }
  }
  ShipToAddressOverride?: { value: boolean }
  ShipToAddress?: {
    Validated?: { value: boolean }
    State?: { value: string }
    PostalCode?: { value: string }
    Country?: { value: string }
    City?: { value: string }
    AddressLine2?: { value: string }
    AddressLine1?: { value: string }
  }
  ShippingSettings?: {
    ShipVia?: { value: string }
  }
  RequestedOn?: { value: string }
  OrderType?: { value: string }
  OrderTotal?: { value: number }
  OrderNbr?: { value: string }
  LeadTime?: { value: string }
  HoldReason?: { value: string }
  FinancialSettings?: {
    Terms?: { value: string }
    Branch?: { value: string }
  }
  ExternalRef?: { value: string }
  Description?: { value: string }
  CustomerOrder?: { value: string }
  CustomerID?: { value: string | null }
  custom?: {
    Document?: {
      AttributeRSMCONFIRM?: { value: boolean }
      AttributePONUMBER?: { value: string }
      AttributePAYMENTEMA?: { value: string | null }
      AttributeHANDEMAIL?: { value: boolean }
      AttributeEMAILDFA?: { value: string }
      AttributeDRAWRQDATE?: { value: string | null }
      AttributeDFASENT?: { value: boolean }
      AttributeCLOSEDATE?: { value: string }
      AttributeCCINFO?: { value: boolean }
    }
  }
  CuryPremiumFreightAmt?: { value: number }
  BillToContactOverride?: { value: boolean }
  BillToContact?: {
    Phone1?: { value: string }
    Email?: { value: string }
    BusinessName?: { value: string }
    Attention?: { value: string }
  }
  BillToAddressOverride?: { value: boolean }
  BillToAddress?: {
    Validated?: { value: boolean }
    State?: { value: string }
    PostalCode?: { value: string }
    Country?: { value: string }
    City?: { value: string }
    AddressLine2?: { value: string }
    AddressLine1?: { value: string }
  }
  Date?: { value: string }
  Details?: Array<{
    LineNbr?: { value: number }
    InventoryID?: { value: string }
    Description?: { value: string }
    Qty?: { value: number }
    UOM?: { value: string }
    UnitPrice?: { value: number }
    DiscountPct?: { value: number }
    LineTotal?: { value: number }
    Brand?: { value: string }
    Finish?: { value: string }
    Color?: { value: string }
    Dimensions?: { value: string }
  }>
}

// CRM Quote Interface
export interface CRMQuote {
  id: string
  number: string
  status: string
  amount: number
  expirationDate?: string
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
  syncStatus: string
  lastSyncError?: string
  createdAt: string
  updatedAt: string
  lineItems: Array<{
    id: string
    productName: string
    description: string
    quantity: number
    unitPrice: number
    discountPct: number
    lineTotal: number
    brand: string
    finish: string
    color: string
    dimensions: string
  }>
}

// Helper function to extract value from Acumatica response
function getValue<T>(field: { value: T } | undefined): T | undefined {
  return field?.value
}

// Helper function to format address
function formatAddress(address: any): string {
  if (!address) return ''
  
  const line1 = getValue(address.AddressLine1) || ''
  const line2 = getValue(address.AddressLine2) || ''
  const city = getValue(address.City) || ''
  const state = getValue(address.State) || ''
  const postalCode = getValue(address.PostalCode) || ''
  const country = getValue(address.Country) || ''
  
  const addressParts = [line1, line2, city, state, postalCode, country].filter(Boolean)
  return addressParts.join(', ')
}

// Helper function to map Acumatica status to CRM status
function mapStatus(acumaticaStatus: string): string {
  const statusMap: Record<string, string> = {
    'Closed Won': 'ACCEPTED',
    'Closed Lost': 'REJECTED',
    'Open': 'SENT',
    'Draft': 'DRAFT',
    'Pending': 'SENT',
    'Approved': 'ACCEPTED',
    'Rejected': 'REJECTED'
  }
  
  return statusMap[acumaticaStatus] || 'DRAFT'
}

// Helper function to map branch to brand
function mapBranchToBrand(branch: string): Brand {
  const brandMap: Record<string, Brand> = {
    'PU': 'PU',
    'APU': 'APU',
    'SBS': 'SBS',
    'WB': 'WB',
    'SY': 'SY',
    'HL': 'HL'
  }
  
  return brandMap[branch] || 'PU' // Default to PU
}

// Main mapping function
export function mapAcumaticaQuoteToCRM(acumaticaQuote: AcumaticaQuoteResponse, quoteId?: string): CRMQuote {
  const now = new Date().toISOString()
  
  // Extract basic quote information
  const orderNumber = getValue(acumaticaQuote.OrderNbr) || 'Unknown'
  const status = mapStatus(getValue(acumaticaQuote.Status) || 'Draft')
  const orderTotal = getValue(acumaticaQuote.OrderTotal) || 0
  const description = getValue(acumaticaQuote.Description) || ''
  const customerOrder = getValue(acumaticaQuote.CustomerOrder) || ''
  const requestedDate = getValue(acumaticaQuote.RequestedOn)
  const closeDate = getValue(acumaticaQuote.custom?.Document?.AttributeCLOSEDATE)
  
  // Extract billing information
  const billToContact = acumaticaQuote.BillToContact
  const billToAddress = acumaticaQuote.BillToAddress
  const billToCompany = getValue(billToContact?.BusinessName) || 'Unknown Company'
  const billToContactName = getValue(billToContact?.Attention) || 'Unknown Contact'
  const billToPhone = getValue(billToContact?.Phone1) || ''
  const billToEmail = getValue(billToContact?.Email) || ''
  const billToAddressFormatted = formatAddress(billToAddress)
  
  // Extract shipping information
  const shipToContact = acumaticaQuote.ShipToContact
  const shipToAddress = acumaticaQuote.ShipToAddress
  const shipToCompany = getValue(shipToContact?.BusinessName) || 'Unknown Company'
  const shipToContactName = getValue(shipToContact?.Attention) || 'Unknown Contact'
  const shipToPhone = getValue(shipToContact?.Phone1) || ''
  const shipToEmail = getValue(shipToContact?.Email) || ''
  const shipToAddressFormatted = formatAddress(shipToAddress)
  
  // Extract financial information
  const terms = getValue(acumaticaQuote.FinancialSettings?.Terms) || 'Net 30'
  const branch = getValue(acumaticaQuote.FinancialSettings?.Branch) || 'PU'
  const brand = mapBranchToBrand(branch)
  const premiumFreight = getValue(acumaticaQuote.CuryPremiumFreightAmt) || 0
  
  // Calculate discount percentage (this might need adjustment based on your business logic)
  const headerDiscountPct = 0 // Acumatica doesn't seem to have this field in the response
  
  // Extract line items
  const lineItems = (acumaticaQuote.Details || []).map((detail, index) => {
    const productName = getValue(detail.InventoryID) || `Product ${index + 1}`
    const description = getValue(detail.LineDescription) || getValue(detail.Description) || ''
    const quantity = getValue(detail.OrderQty) || getValue(detail.Qty) || 1
    const unitPrice = getValue(detail.UnitPrice) || 0
    const discountPct = getValue(detail.DiscountPercent) || getValue(detail.DiscountPct) || 0
    const lineTotal = getValue(detail.Amount) || getValue(detail.LineTotal) || (quantity * unitPrice * (1 - discountPct / 100))
    const itemBrand = getValue(detail.Brand) || brand
    const finish = getValue(detail.Finish) || ''
    const color = getValue(detail.Color) || ''
    const dimensions = getValue(detail.Dimensions) || ''
    
    return {
      id: `line-${index + 1}`,
      productName,
      description,
      quantity,
      unitPrice,
      discountPct,
      lineTotal,
      brand: itemBrand,
      finish,
      color,
      dimensions
    }
  })
  
  // Calculate totals
  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0)
  const discount = subtotal * (headerDiscountPct / 100)
  const tax = 0 // This would need to be calculated based on your tax logic
  const shipping = premiumFreight
  const total = subtotal - discount + tax + shipping
  
  return {
    id: quoteId || `quote-${Date.now()}`,
    number: orderNumber,
    status,
    amount: total,
    expirationDate: closeDate ? new Date(closeDate).toISOString() : undefined,
    terms,
    billTo: {
      company: billToCompany,
      address: billToAddressFormatted,
      contact: `${billToContactName} | ${billToPhone} | ${billToEmail}`
    },
    shipTo: {
      company: shipToCompany,
      address: shipToAddressFormatted,
      contact: `${shipToContactName} | ${shipToPhone} | ${shipToEmail}`
    },
    headerDiscountPct,
    tax,
    shipping,
    syncStatus: 'SUCCESS',
    createdAt: requestedDate ? new Date(requestedDate).toISOString() : now,
    updatedAt: now,
    lineItems
  }
}

// Function to create a test quote from your provided data
export function createTestQuoteFromAcumaticaData(): CRMQuote {
  const acumaticaData: AcumaticaQuoteResponse = {
    UsrCCSubTotal: { value: null },
    UsrCCRequestedTransferDate: { value: "2024-08-26" },
    Status: { value: "Closed Won" },
    ShipVia: { value: "CCWOLWDA" },
    ShipToContactOverride: { value: true },
    ShipToContact: {
      Phone1: { value: "843-804-8088" },
      Email: { value: "caitlin.lemesurier@thecardygroup.com" },
      BusinessName: { value: "CHARLESTON PLACE HOTEL C/O: SMITH DRAY LINE" },
      Attention: { value: "MELODY PALMER" }
    },
    ShipToAddressOverride: { value: true },
    ShipToAddress: {
      Validated: { value: true },
      State: { value: "SC" },
      PostalCode: { value: "29418" },
      Country: { value: "US" },
      City: { value: "North Charleston" },
      AddressLine2: { value: "" },
      AddressLine1: { value: "8350 Patriot Boulevard" }
    },
    ShippingSettings: {
      ShipVia: { value: "CCWOLWDA" }
    },
    RequestedOn: { value: "2024-08-26" },
    OrderType: { value: "QT" },
    OrderTotal: { value: 14552.00 },
    OrderNbr: { value: "QT1042884" },
    LeadTime: { value: "8-9 Weeks" },
    HoldReason: { value: "Ready to Convert" },
    FinancialSettings: {
      Terms: { value: "5050" },
      Branch: { value: "PU" }
    },
    ExternalRef: { value: "" },
    Description: { value: "1.5 x standard Xander pricing, per LD" },
    CustomerOrder: { value: "PO 1217-0134" },
    CustomerID: { value: null },
    custom: {
      Document: {
        AttributeRSMCONFIRM: { value: false },
        AttributePONUMBER: { value: "PO 1217-0134" },
        AttributePAYMENTEMA: { value: null },
        AttributeHANDEMAIL: { value: false },
        AttributeEMAILDFA: { value: "mford@bhc.com" },
        AttributeDRAWRQDATE: { value: null },
        AttributeDFASENT: { value: false },
        AttributeCLOSEDATE: { value: "2025-08-23" },
        AttributeCCINFO: { value: false }
      }
    },
    CuryPremiumFreightAmt: { value: 2314.54 },
    BillToContactOverride: { value: true },
    BillToContact: {
      Phone1: { value: "416.355.3532" },
      Email: { value: "caitlin.lemesurier@thecardygroup.com" },
      BusinessName: { value: "CHARLESTON PLACE PROPCO LLC C/O THE CARDY GROUP" },
      Attention: { value: "CAITLIN LEMESURIER" }
    },
    BillToAddressOverride: { value: true },
    BillToAddress: {
      Validated: { value: false },
      State: { value: "ON" },
      PostalCode: { value: "M4T 1W1" },
      Country: { value: "CA" },
      City: { value: "Toronto" },
      AddressLine2: { value: "" },
      AddressLine1: { value: "Suite 300" }
    },
    Date: { value: "2024-05-09" }
  }
  
  return mapAcumaticaQuoteToCRM(acumaticaData, 'test-quote-qt1042884')
}



