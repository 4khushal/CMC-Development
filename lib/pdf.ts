import PDFDocument from 'pdfkit'
import { Brand } from '@prisma/client'
// import { env } from './env'
import { supabase } from './auth'

export interface QuoteData {
  id: string
  number: string
  expirationDate?: Date
  terms?: string
  billTo?: any
  shipTo?: any
  headerDiscountPct: number
  tax: number
  shipping: number
  opportunity: {
    account: {
      name: string
      billingAddress?: any
      shippingAddress?: any
    }
    primaryContact?: {
      firstName: string
      lastName: string
      email: string
    }
  }
  lines: Array<{
    product: {
      name: string
      sku: string
      brand: Brand
    }
    quantity: number
    unitPrice: number
    discountPct: number
    lineTotal: number
    finish?: string
    color?: string
    dimensions?: string
  }>
}

export interface InvoiceData {
  id: string
  number: string
  amount: number
  balance: number
  dueDate: Date
  order: {
    account: {
      name: string
      billingAddress?: any
      shippingAddress?: any
    }
    number: string
  }
  lines: Array<{
    product: {
      name: string
      sku: string
    }
    quantity: number
    unitPrice: number
    lineTotal: number
  }>
}

function getBrandLogo(brand: Brand): string {
  // In a real implementation, these would be actual logo URLs
  const logos: Record<Brand, string> = {
    APU: 'https://example.com/logos/apu.png',
    PU: 'https://example.com/logos/pu.png',
    SBS: 'https://example.com/logos/sbs.png',
    WB: 'https://example.com/logos/wb.png',
    SY: 'https://example.com/logos/sy.png',
    HL: 'https://example.com/logos/hl.png',
  }
  return logos[brand]
}

function getBrandColors(brand: Brand): { primary: string; secondary: string } {
  const colors: Record<Brand, { primary: string; secondary: string }> = {
    APU: { primary: '#1e40af', secondary: '#3b82f6' },
    PU: { primary: '#059669', secondary: '#10b981' },
    SBS: { primary: '#dc2626', secondary: '#ef4444' },
    WB: { primary: '#7c3aed', secondary: '#8b5cf6' },
    SY: { primary: '#ea580c', secondary: '#f97316' },
    HL: { primary: '#0891b2', secondary: '#06b6d4' },
  }
  return colors[brand]
}

export async function generateQuotePDF(quoteData: QuoteData): Promise<string> {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  const brand = quoteData.lines[0]?.product.brand || 'APU'
  const colors = getBrandColors(brand)

  // Header
  doc.fillColor(colors.primary)
  doc.fontSize(24)
  doc.text('QUOTE', 50, 50)
  
  doc.fontSize(12)
  doc.fillColor('#666666')
  doc.text(`Quote #${quoteData.number}`, 50, 80)
  
  if (quoteData.expirationDate) {
    doc.text(`Expires: ${quoteData.expirationDate.toLocaleDateString()}`, 50, 95)
  }

  // Company info
  doc.fillColor('#000000')
  doc.fontSize(10)
  doc.text('Carlsbad Manufacturing', 400, 50)
  doc.text('123 Manufacturing St', 400, 65)
  doc.text('Carlsbad, CA 92008', 400, 80)
  doc.text('Phone: (555) 123-4567', 400, 95)
  doc.text('Email: sales@carlsbadmanufacturing.com', 400, 110)

  // Bill to / Ship to
  const yStart = 130
  doc.fontSize(10)
  doc.fillColor('#000000')
  
  if (quoteData.billTo) {
    doc.text('Bill To:', 50, yStart)
    doc.text(quoteData.opportunity.account.name, 50, yStart + 15)
    if (quoteData.billTo.address1) {
      doc.text(quoteData.billTo.address1, 50, yStart + 30)
    }
    if (quoteData.billTo.city && quoteData.billTo.state) {
      doc.text(`${quoteData.billTo.city}, ${quoteData.billTo.state} ${quoteData.billTo.zip}`, 50, yStart + 45)
    }
  }

  if (quoteData.shipTo) {
    doc.text('Ship To:', 300, yStart)
    doc.text(quoteData.opportunity.account.name, 300, yStart + 15)
    if (quoteData.shipTo.address1) {
      doc.text(quoteData.shipTo.address1, 300, yStart + 30)
    }
    if (quoteData.shipTo.city && quoteData.shipTo.state) {
      doc.text(`${quoteData.shipTo.city}, ${quoteData.shipTo.state} ${quoteData.shipTo.zip}`, 300, yStart + 45)
    }
  }

  // Line items table
  const tableTop = yStart + 80
  const itemHeight = 20
  let currentY = tableTop

  // Table header
  doc.fillColor(colors.primary)
  doc.rect(50, currentY, 500, itemHeight).fill()
  doc.fillColor('#ffffff')
  doc.fontSize(9)
  doc.text('Product', 60, currentY + 6)
  doc.text('SKU', 200, currentY + 6)
  doc.text('Qty', 280, currentY + 6)
  doc.text('Unit Price', 320, currentY + 6)
  doc.text('Discount', 400, currentY + 6)
  doc.text('Total', 480, currentY + 6)

  currentY += itemHeight

  // Table rows
  doc.fillColor('#000000')
  let subtotal = 0

  quoteData.lines.forEach((line, index) => {
    if (currentY > 700) {
      doc.addPage()
      currentY = 50
    }

    const bgColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff'
    doc.fillColor(bgColor)
    doc.rect(50, currentY, 500, itemHeight).fill()
    
    doc.fillColor('#000000')
    doc.fontSize(8)
    doc.text(line.product.name, 60, currentY + 6)
    doc.text(line.product.sku, 200, currentY + 6)
    doc.text(line.quantity.toString(), 280, currentY + 6)
    doc.text(`$${line.unitPrice.toFixed(2)}`, 320, currentY + 6)
    doc.text(`${line.discountPct}%`, 400, currentY + 6)
    doc.text(`$${line.lineTotal.toFixed(2)}`, 480, currentY + 6)

    subtotal += line.lineTotal
    currentY += itemHeight
  })

  // Totals
  currentY += 10
  const discountAmount = subtotal * (quoteData.headerDiscountPct / 100)
  const subtotalAfterDiscount = subtotal - discountAmount
  const total = subtotalAfterDiscount + quoteData.tax + quoteData.shipping

  doc.fontSize(10)
  doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 400, currentY)
  currentY += 15

  if (quoteData.headerDiscountPct > 0) {
    doc.text(`Discount (${quoteData.headerDiscountPct}%): -$${discountAmount.toFixed(2)}`, 400, currentY)
    currentY += 15
    doc.text(`Subtotal after discount: $${subtotalAfterDiscount.toFixed(2)}`, 400, currentY)
    currentY += 15
  }

  doc.text(`Tax: $${quoteData.tax.toFixed(2)}`, 400, currentY)
  currentY += 15
  doc.text(`Shipping: $${quoteData.shipping.toFixed(2)}`, 400, currentY)
  currentY += 15

  doc.fontSize(12)
  doc.fillColor(colors.primary)
  doc.text(`Total: $${total.toFixed(2)}`, 400, currentY)

  // Terms
  if (quoteData.terms) {
    currentY += 30
    doc.fillColor('#000000')
    doc.fontSize(10)
    doc.text('Terms:', 50, currentY)
    currentY += 15
    doc.text(quoteData.terms, 50, currentY, { width: 500 })
  }

  // Footer
  doc.fontSize(8)
  doc.fillColor('#666666')
  doc.text('Thank you for your business!', 50, 750)
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 400, 750)

  // Convert to buffer and upload to Supabase Storage
  const chunks: Buffer[] = []
  doc.on('data', (chunk) => chunks.push(chunk))
  
  return new Promise((resolve, reject) => {
    doc.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks)
        const fileName = `quotes/quote-${quoteData.number}-${Date.now()}.pdf`
        
        const { data, error } = await supabase.storage
          .from(env.PUBLIC_STORAGE_BUCKET)
          .upload(fileName, buffer, {
            contentType: 'application/pdf',
            cacheControl: '3600'
          })

        if (error) {
          reject(new Error(`Failed to upload PDF: ${error.message}`))
          return
        }

        const { data: { publicUrl } } = supabase.storage
          .from(env.PUBLIC_STORAGE_BUCKET)
          .getPublicUrl(fileName)

        resolve(publicUrl)
      } catch (error) {
        reject(error)
      }
    })

    doc.on('error', reject)
    doc.end()
  })
}

export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<string> {
  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  const colors = { primary: '#1e40af', secondary: '#3b82f6' }

  // Header
  doc.fillColor(colors.primary)
  doc.fontSize(24)
  doc.text('INVOICE', 50, 50)
  
  doc.fontSize(12)
  doc.fillColor('#666666')
  doc.text(`Invoice #${invoiceData.number}`, 50, 80)
  doc.text(`Due: ${invoiceData.dueDate.toLocaleDateString()}`, 50, 95)

  // Company info
  doc.fillColor('#000000')
  doc.fontSize(10)
  doc.text('Carlsbad Manufacturing', 400, 50)
  doc.text('123 Manufacturing St', 400, 65)
  doc.text('Carlsbad, CA 92008', 400, 80)
  doc.text('Phone: (555) 123-4567', 400, 95)
  doc.text('Email: billing@carlsbadmanufacturing.com', 400, 110)

  // Bill to
  const yStart = 130
  doc.fontSize(10)
  doc.fillColor('#000000')
  
  doc.text('Bill To:', 50, yStart)
  doc.text(invoiceData.order.account.name, 50, yStart + 15)
  if (invoiceData.order.account.billingAddress) {
    const addr = invoiceData.order.account.billingAddress
    if (addr.address1) doc.text(addr.address1, 50, yStart + 30)
    if (addr.city && addr.state) {
      doc.text(`${addr.city}, ${addr.state} ${addr.zip}`, 50, yStart + 45)
    }
  }

  // Order info
  doc.text(`Order #${invoiceData.order.number}`, 300, yStart)

  // Line items table
  const tableTop = yStart + 60
  const itemHeight = 20
  let currentY = tableTop

  // Table header
  doc.fillColor(colors.primary)
  doc.rect(50, currentY, 500, itemHeight).fill()
  doc.fillColor('#ffffff')
  doc.fontSize(9)
  doc.text('Product', 60, currentY + 6)
  doc.text('SKU', 200, currentY + 6)
  doc.text('Qty', 280, currentY + 6)
  doc.text('Unit Price', 320, currentY + 6)
  doc.text('Total', 480, currentY + 6)

  currentY += itemHeight

  // Table rows
  doc.fillColor('#000000')
  let subtotal = 0

  invoiceData.lines.forEach((line, index) => {
    if (currentY > 700) {
      doc.addPage()
      currentY = 50
    }

    const bgColor = index % 2 === 0 ? '#f8f9fa' : '#ffffff'
    doc.fillColor(bgColor)
    doc.rect(50, currentY, 500, itemHeight).fill()
    
    doc.fillColor('#000000')
    doc.fontSize(8)
    doc.text(line.product.name, 60, currentY + 6)
    doc.text(line.product.sku, 200, currentY + 6)
    doc.text(line.quantity.toString(), 280, currentY + 6)
    doc.text(`$${line.unitPrice.toFixed(2)}`, 320, currentY + 6)
    doc.text(`$${line.lineTotal.toFixed(2)}`, 480, currentY + 6)

    subtotal += line.lineTotal
    currentY += itemHeight
  })

  // Totals
  currentY += 10
  const balance = invoiceData.balance

  doc.fontSize(10)
  doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 400, currentY)
  currentY += 15

  doc.fontSize(12)
  doc.fillColor(colors.primary)
  doc.text(`Total: $${invoiceData.amount.toFixed(2)}`, 400, currentY)
  currentY += 15

  if (balance < invoiceData.amount) {
    doc.fillColor('#059669')
    doc.text(`Paid: $${(invoiceData.amount - balance).toFixed(2)}`, 400, currentY)
    currentY += 15
  }

  doc.fillColor(balance > 0 ? '#dc2626' : '#059669')
  doc.text(`Balance: $${balance.toFixed(2)}`, 400, currentY)

  // Payment info
  currentY += 30
  doc.fillColor('#000000')
  doc.fontSize(10)
  doc.text('Payment Information:', 50, currentY)
  currentY += 15
  doc.text('Please remit payment to the address above.', 50, currentY)
  currentY += 10
  doc.text('Thank you for your business!', 50, currentY)

  // Footer
  doc.fontSize(8)
  doc.fillColor('#666666')
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 400, 750)

  // Convert to buffer and upload to Supabase Storage
  const chunks: Buffer[] = []
  doc.on('data', (chunk) => chunks.push(chunk))
  
  return new Promise((resolve, reject) => {
    doc.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks)
        const fileName = `invoices/invoice-${invoiceData.number}-${Date.now()}.pdf`
        
        const { data, error } = await supabase.storage
          .from(env.PUBLIC_STORAGE_BUCKET)
          .upload(fileName, buffer, {
            contentType: 'application/pdf',
            cacheControl: '3600'
          })

        if (error) {
          reject(new Error(`Failed to upload PDF: ${error.message}`))
          return
        }

        const { data: { publicUrl } } = supabase.storage
          .from(env.PUBLIC_STORAGE_BUCKET)
          .getPublicUrl(fileName)

        resolve(publicUrl)
      } catch (error) {
        reject(error)
      }
    })

    doc.on('error', reject)
    doc.end()
  })
}
