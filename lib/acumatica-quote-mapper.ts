import { Quote, QuoteLine } from '@prisma/client'

export interface AcumaticaQuote {
  id: string
  OrderNbr: { value: string }
  OrderType: { value: string }
  Status: { value: string }
  CustomerID: { value: string }
  Date: { value: string }
  OrderTotal: { value: number }
  TaxTotal: { value: number }
  ExternalRef: { value: string }
  Description: { value: string }
  ShipVia: { value: string }
  LocationID: { value: string }
  Approved: { value: boolean }
  Hold: { value: boolean }
  ControlTotal: { value: number }
  OrderedQty: { value: number }
  CurrencyID: { value: string }
  Branch: { value: string }
  SalespersonID: { value: string }
  Details: AcumaticaQuoteLine[]
  [key: string]: any
}

export interface AcumaticaQuoteLine {
  id: string
  InventoryID: { value: string }
  LineDescription: { value: string }
  OrderQty: { value: number }
  UnitPrice: { value: number }
  ExtendedPrice: { value: number }
  TaxCategory: { value: string }
  TaxZone: { value: string }
  UOM: { value: string }
  WarehouseID: { value: string }
  Branch: { value: string }
  SalespersonID: { value: string }
  LineNbr: { value: number }
  LineType: { value: string }
  Account: { value: string }
  UnitCost: { value: number }
  AverageCost: { value: number }
  DiscountAmount: { value: number }
  DiscountedUnitPrice: { value: number }
  Completed: { value: boolean }
  Commissionable: { value: boolean }
  FreeItem: { value: boolean }
  MarkForPO: { value: boolean }
  OpenQty: { value: number }
  QtyOnShipments: { value: number }
  RequestedOn: { value: string }
  SchedOrderDate: { value: string }
  ShipOn: { value: string }
  ShippingRule: { value: string }
  ShipToLocation: { value: string }
  UnbilledAmount: { value: number }
  OvershipThreshold: { value: number }
  UndershipThreshold: { value: number }
  [key: string]: any
}

export function mapAcumaticaQuoteToCRM(acumaticaQuote: AcumaticaQuote, opportunityId: string): Partial<Quote> {
  // Map header fields
  const mappedQuote: Partial<Quote> = {
    opportunityId,
    number: acumaticaQuote.OrderNbr?.value || '',
    orderType: acumaticaQuote.OrderType?.value || 'QT',
    status: acumaticaQuote.Status?.value || 'Draft',
    customerIdAcu: acumaticaQuote.CustomerID?.value || '',
    externalRef: acumaticaQuote.ExternalRef?.value || '',
    description: acumaticaQuote.Description?.value || '',
    shipVia: acumaticaQuote.ShipVia?.value || '',
    locationId: acumaticaQuote.LocationID?.value || '',
    approved: acumaticaQuote.Approved?.value || false,
    hold: acumaticaQuote.Hold?.value || false,
    orderTotal: acumaticaQuote.OrderTotal?.value || 0,
    taxTotal: acumaticaQuote.TaxTotal?.value || 0,
    controlTotal: acumaticaQuote.ControlTotal?.value || 0,
    orderedQty: acumaticaQuote.OrderedQty?.value || 0,
    currencyId: acumaticaQuote.CurrencyID?.value || 'USD',
    branch: acumaticaQuote.Branch?.value || '',
    salespersonId: acumaticaQuote.SalespersonID?.value || '',
    
    // Map basic fields
    amount: acumaticaQuote.OrderTotal?.value || 0,
    tax: acumaticaQuote.TaxTotal?.value || 0,
    taxZone: 'AVALARA', // Default to AVALARA as seen in the data
    syncStatus: 'SUCCESS',
    acumaticaQuoteId: acumaticaQuote.OrderNbr?.value || '',
    payloadAcu: acumaticaQuote,
    
    // Set default values for required fields
    terms: 'Net 30',
    headerDiscountPct: 0,
    shipping: 0,
    billTo: {},
    shipTo: {},
  }

  return mappedQuote
}

export function mapAcumaticaQuoteLinesToCRM(acumaticaLines: AcumaticaQuoteLine[], quoteId: string): Partial<QuoteLine>[] {
  return acumaticaLines.map((line, index) => ({
    quoteId,
    productId: `product-${line.InventoryID?.value || 'unknown'}-${index}`, // Placeholder product ID
    quantity: line.OrderQty?.value || 0,
    unitPrice: line.UnitPrice?.value || 0,
    lineTotal: line.ExtendedPrice?.value || 0,
    brand: 'UNKNOWN', // Default brand
    discountPct: line.DiscountAmount?.value ? (line.DiscountAmount.value / line.ExtendedPrice?.value) * 100 : 0,
    
    // Acumatica-specific fields
    inventoryId: line.InventoryID?.value || '',
    lineDescription: line.LineDescription?.value || '',
    orderQty: line.OrderQty?.value || 0,
    extendedPrice: line.ExtendedPrice?.value || 0,
    taxCategory: line.TaxCategory?.value || 'TAXABLE',
    taxZone: line.TaxZone?.value || 'AVALARA',
    uom: line.UOM?.value || 'EA',
    warehouseId: line.WarehouseID?.value || '',
    branch: line.Branch?.value || '',
    salespersonId: line.SalespersonID?.value || '',
    lineNbr: line.LineNbr?.value || index + 1,
    lineType: line.LineType?.value || 'Goods for Inventory',
    account: line.Account?.value || '',
    unitCost: line.UnitCost?.value || 0,
    averageCost: line.AverageCost?.value || 0,
    discountAmount: line.DiscountAmount?.value || 0,
    discountedUnitPrice: line.DiscountedUnitPrice?.value || 0,
    completed: line.Completed?.value || false,
    commissionable: line.Commissionable?.value || true,
    freeItem: line.FreeItem?.value || false,
    markForPO: line.MarkForPO?.value || false,
    openQty: line.OpenQty?.value || 0,
    qtyOnShipments: line.QtyOnShipments?.value || 0,
    requestedOn: line.RequestedOn?.value ? new Date(line.RequestedOn.value) : null,
    schedOrderDate: line.SchedOrderDate?.value ? new Date(line.SchedOrderDate.value) : null,
    shipOn: line.ShipOn?.value ? new Date(line.ShipOn.value) : null,
    shippingRule: line.ShippingRule?.value || '',
    shipToLocation: line.ShipToLocation?.value || '',
    unbilledAmount: line.UnbilledAmount?.value || 0,
    overshipThreshold: line.OvershipThreshold?.value || 100,
    undershipThreshold: line.UndershipThreshold?.value || 100,
  }))
}

export function mapCRMQuoteToAcumatica(quote: Quote, lines: QuoteLine[]): any {
  return {
    CustomerID: { value: quote.customerIdAcu || '1000093' },
    ExternalRef: { value: quote.externalRef || `CRM-${quote.number}` },
    OrderType: { value: quote.orderType || 'QT' },
    Description: { value: quote.description || '' },
    FinancialSettings: {
      Terms: { value: quote.terms || 'Net 30' },
      Branch: { value: quote.branch || 'PU' }
    },
    TaxZone: { value: quote.taxZone || 'AVALARA' },
    TaxCalculationMode: { value: 'Line' },
    CuryOpenTaxTotal: { value: quote.taxTotal || 0 },
    CuryOrderTotal: { value: quote.orderTotal || quote.amount || 0 },
    CuryMarginAmt: { value: 0 },
    CuryTaxTotal: { value: quote.taxTotal || 0 },
    CuryLineTotal: { value: quote.orderTotal || quote.amount || 0 },
    Details: lines.map(line => ({
      InventoryID: { value: line.inventoryId || 'ABRANCH' },
      Description: { value: line.lineDescription || line.product?.name || 'Product' },
      Qty: { value: line.quantity },
      UOM: { value: line.uom || 'EA' },
      UnitPrice: { value: line.unitPrice },
      DiscountPct: { value: line.discountPct },
      TaxZone: { value: line.taxZone || 'AVALARA' },
      TaxCategory: { value: line.taxCategory || 'TAXABLE' },
      CuryLineTotal: { value: line.lineTotal },
      CuryExtPrice: { value: line.extendedPrice || line.lineTotal },
      CuryUnitCost: { value: line.unitCost || 0 },
      CuryMarginAmt: { value: line.unitCost ? (line.unitPrice - line.unitCost) * line.quantity : 0 }
    }))
  }
}



