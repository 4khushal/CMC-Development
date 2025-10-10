import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { withAuth, validateBrandAccess, handleApiError } from '@/lib/api-helpers'
import { emailService } from '@/lib/emailService'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/quotes/[id]/email - Send quote via email
export const POST = withAuth(async (req: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const body = await req.json()
    const { to, subject, message } = body

    if (!to || !subject) {
      return Response.json({ error: 'To and subject are required' }, { status: 400 })
    }

    // Get quote with all related data
    const quote = await prisma.quote.findUnique({
      where: { id: params.id },
      include: {
        opportunity: {
          include: {
            account: true,
            primaryContact: true,
          },
        },
        lines: {
          include: {
            product: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!quote) {
      return Response.json({ error: 'Quote not found' }, { status: 404 })
    }

    if (!validateBrandAccess(req.user, quote.opportunity.primaryBrand)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (!quote.pdfUrl) {
      return Response.json({ error: 'Quote PDF not generated. Please generate PDF first.' }, { status: 400 })
    }

    // Prepare email content
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Quote #${quote.number}</h2>
        <p>Dear ${quote.opportunity.primaryContact?.firstName || 'Valued Customer'},</p>
        
        <p>Thank you for your interest in our products. Please find attached your quote #${quote.number}.</p>
        
        ${message ? `<p>${message}</p>` : ''}
        
        <p><strong>Quote Summary:</strong></p>
        <ul>
          <li>Quote Number: ${quote.number}</li>
          <li>Account: ${quote.opportunity.account.name}</li>
          <li>Items: ${quote.lines.length} line(s)</li>
          ${quote.expirationDate ? `<li>Expires: ${new Date(quote.expirationDate).toLocaleDateString()}</li>` : ''}
        </ul>
        
        <p>If you have any questions about this quote, please don't hesitate to contact us.</p>
        
        <p>Best regards,<br>
        Carlsbad Manufacturing Sales Team</p>
      </div>
    `

    const textContent = `
Quote #${quote.number}

Dear ${quote.opportunity.primaryContact?.firstName || 'Valued Customer'},

Thank you for your interest in our products. Please find attached your quote #${quote.number}.

${message ? message : ''}

Quote Summary:
- Quote Number: ${quote.number}
- Account: ${quote.opportunity.account.name}
- Items: ${quote.lines.length} line(s)
${quote.expirationDate ? `- Expires: ${new Date(quote.expirationDate).toLocaleDateString()}` : ''}

If you have any questions about this quote, please don't hesitate to contact us.

Best regards,
Carlsbad Manufacturing Sales Team
    `

    // Send email
    const emailResult = await emailService.send({
      to,
      subject: `Quote #${quote.number} - ${subject}`,
      html: htmlContent,
      text: textContent,
      attachments: quote.pdfUrl ? [{
        filename: `quote-${quote.number}.pdf`,
        content: quote.pdfUrl, // In a real implementation, you'd fetch the PDF content
        contentType: 'application/pdf'
      }] : undefined,
    })

    if (!emailResult.success) {
      return Response.json({ error: `Failed to send email: ${emailResult.error}` }, { status: 500 })
    }

    // Store email message in database
    const emailMessage = await prisma.emailMessage.create({
      data: {
        relatedType: 'QUOTE',
        relatedId: quote.id,
        direction: 'OUTBOUND',
        subject: `Quote #${quote.number} - ${subject}`,
        bodyHtml: htmlContent,
        bodyText: textContent,
        messageId: emailResult.messageId!,
        fromEmail: 'sales@carlsbadmanufacturing.com',
        toEmail: Array.isArray(to) ? to.join(', ') : to,
        providerMeta: {
          provider: 'resend',
          sentAt: new Date().toISOString(),
        },
      },
    })

    // Update quote with email thread ID
    const updatedQuote = await prisma.quote.update({
      where: { id: params.id },
      data: { emailThreadId: emailResult.messageId },
    })

    logger.info('Quote email sent', { 
      quoteId: quote.id, 
      messageId: emailResult.messageId,
      toEmail: to 
    })

    return Response.json({ 
      success: true,
      messageId: emailResult.messageId,
      emailMessage 
    })
  } catch (error) {
    return handleApiError(error, 'SEND_QUOTE_EMAIL')
  }
})









