import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
// import { env } from '@/lib/env'
import { logger } from '@/lib/logger'

const prisma = new PrismaClient()

// POST /api/webhooks/email/inbound - Handle inbound email from Mailgun
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Verify Mailgun signature (in production, you should verify the signature)
    // For now, we'll skip verification in development
    if (process.env.NODE_ENV === 'production') {
      // TODO: Implement Mailgun signature verification
      // const signature = req.headers.get('x-mailgun-signature')
      // const timestamp = req.headers.get('x-mailgun-timestamp')
      // const token = req.headers.get('x-mailgun-token')
    }

    // Extract email data
    const {
      'Message-Id': messageId,
      'In-Reply-To': inReplyTo,
      'References': references,
      'From': from,
      'To': to,
      'Subject': subject,
      'body-html': bodyHtml,
      'body-plain': bodyText,
      'attachment-count': attachmentCount,
      'attachments': attachments,
    } = body

    if (!messageId || !from || !to || !subject) {
      return Response.json({ error: 'Missing required email fields' }, { status: 400 })
    }

    // Parse email addresses
    const fromEmail = extractEmail(from)
    const toEmail = extractEmail(to)

    // Determine related record by parsing subject or references
    let relatedType = 'LEAD' as const
    let relatedId: string | null = null

    // Try to match by email thread ID in references
    if (references || inReplyTo) {
      const threadId = references || inReplyTo
      const quote = await prisma.quote.findFirst({
        where: { emailThreadId: threadId },
      })
      
      if (quote) {
        relatedType = 'QUOTE'
        relatedId = quote.id
      }
    }

    // Try to match by subject patterns
    if (!relatedId) {
      // Look for Quote #Q-XXXX pattern
      const quoteMatch = subject.match(/Quote #(Q-\w+)/i)
      if (quoteMatch) {
        const quote = await prisma.quote.findFirst({
          where: { number: quoteMatch[1] },
        })
        
        if (quote) {
          relatedType = 'QUOTE'
          relatedId = quote.id
        }
      }
    }

    // Try to match by email address
    if (!relatedId) {
      // Look for contact with this email
      const contact = await prisma.contact.findFirst({
        where: { email: { equals: fromEmail, mode: 'insensitive' } },
        include: { account: true },
      })
      
      if (contact) {
        relatedType = 'CONTACT'
        relatedId = contact.id
      }
    }

    // Try to match by account email domain
    if (!relatedId) {
      const domain = fromEmail.split('@')[1]
      const account = await prisma.account.findFirst({
        where: {
          OR: [
            { website: { contains: domain, mode: 'insensitive' } },
            { name: { contains: domain.split('.')[0], mode: 'insensitive' } },
          ],
        },
      })
      
      if (account) {
        relatedType = 'ACCOUNT'
        relatedId = account.id
      }
    }

    // Create email message
    const emailMessage = await prisma.emailMessage.create({
      data: {
        relatedType,
        relatedId: relatedId || '00000000-0000-0000-0000-000000000000', // Dummy UUID if no match
        direction: 'INBOUND',
        subject,
        bodyHtml: bodyHtml || null,
        bodyText: bodyText || null,
        messageId,
        references: references || null,
        fromEmail,
        toEmail,
        providerMeta: {
          provider: 'mailgun',
          receivedAt: new Date().toISOString(),
          attachmentCount: parseInt(attachmentCount || '0'),
        },
        attachments: attachments ? JSON.parse(attachments) : null,
      },
    })

    logger.info('Inbound email processed', {
      messageId,
      fromEmail,
      toEmail,
      subject,
      relatedType,
      relatedId,
    })

    return Response.json({ success: true, messageId: emailMessage.id })
  } catch (error) {
    logger.error({
      stage: 'EMAIL_WEBHOOK',
      userFriendly: 'Failed to process inbound email',
      raw: error instanceof Error ? error.message : 'Unknown error',
      retryable: true,
    })

    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function extractEmail(emailString: string): string {
  // Extract email from "Name <email@domain.com>" format
  const match = emailString.match(/<(.+?)>/) || emailString.match(/([^\s]+@[^\s]+)/)
  return match ? match[1] : emailString.trim()
}
