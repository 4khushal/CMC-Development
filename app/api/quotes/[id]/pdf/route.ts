import { NextRequest } from 'next/server'

// Generate HTML content for the quote that can be printed as PDF
function generateQuoteHTML(quote: any): string {
  const lineItemsHTML = quote.lineItems?.map((item: any) => `
    <tr>
      <td>${item.productName}</td>
      <td>${item.quantity}</td>
      <td>$${item.unitPrice.toLocaleString()}</td>
      <td>$${item.lineTotal.toLocaleString()}</td>
    </tr>
  `).join('') || '<tr><td colspan="4">No line items</td></tr>'

  return `
<!DOCTYPE html>
<html>
<head>
  <title>Quote ${quote.number}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .quote-info { margin-bottom: 20px; }
    .line-items { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .line-items th, .line-items td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    .line-items th { background-color: #f2f2f2; }
    .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>QUOTE</h1>
    <h2>${quote.number}</h2>
    <p style="color: #666; font-size: 14px; margin-top: 10px;">
      Click "Print / Save as PDF" below to download this quote as a PDF file
    </p>
  </div>
  
  <div class="quote-info">
    <p><strong>Company:</strong> ${quote.billTo.company}</p>
    <p><strong>Contact:</strong> ${quote.billTo.contact}</p>
    <p><strong>Status:</strong> ${quote.status}</p>
    <p><strong>Created:</strong> ${new Date(quote.createdAt).toLocaleDateString()}</p>
    <p><strong>Expires:</strong> ${quote.expirationDate ? new Date(quote.expirationDate).toLocaleDateString() : 'N/A'}</p>
  </div>
  
  <table class="line-items">
    <thead>
      <tr>
        <th>Product</th>
        <th>Quantity</th>
        <th>Unit Price</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${lineItemsHTML}
    </tbody>
  </table>
  
  <div class="total">
    <p>Total Amount: $${quote.amount.toLocaleString()}</p>
  </div>
  
  <div style="text-align: center; margin: 20px 0;">
    <button onclick="window.print()" style="
      background: #007bff; 
      color: white; 
      border: none; 
      padding: 12px 24px; 
      font-size: 16px; 
      border-radius: 4px; 
      cursor: pointer;
      margin-right: 10px;
    ">Print / Save as PDF</button>
    <button onclick="window.close()" style="
      background: #6c757d; 
      color: white; 
      border: none; 
      padding: 12px 24px; 
      font-size: 16px; 
      border-radius: 4px; 
      cursor: pointer;
    ">Close</button>
  </div>
  
  <script>
    // Optional: Auto-print after a short delay
    // setTimeout(() => { window.print(); }, 1000);
  </script>
</body>
</html>`
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Fetch quote data from the API
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/quotes/${params.id}`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return new Response('Quote not found', { status: 404 })
    }
    
    const data = await response.json()
    const quote = data.quote
    
    if (!quote) {
      return new Response('Quote not found', { status: 404 })
    }
    
    // Generate HTML content for printing as PDF
    const htmlContent = generateQuoteHTML(quote)
    
    // Return HTML response that can be printed as PDF
    return new Response(htmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  } catch (error) {
    console.error('Error generating PDF:', error)
    return new Response('Error generating PDF', { status: 500 })
  }
}