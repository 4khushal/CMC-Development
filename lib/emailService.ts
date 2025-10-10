import { Resend } from 'resend'
// import { env } from './env'

export interface EmailAttachment {
  filename: string
  content: Buffer | string
  contentType?: string
}

export interface SendEmailOptions {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  attachments?: EmailAttachment[]
  replyTo?: string
  cc?: string | string[]
  bcc?: string | string[]
}

export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

export interface EmailService {
  send(options: SendEmailOptions): Promise<EmailResult>
}

export class ResendEmailService implements EmailService {
  private resend: Resend

  constructor() {
    this.resend = new Resend(env.RESEND_API_KEY)
  }

  async send(options: SendEmailOptions): Promise<EmailResult> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: 'Carlsbad Manufacturing <noreply@carlsbadmanufacturing.com>',
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments?.map(att => ({
          filename: att.filename,
          content: att.content,
          content_type: att.contentType
        })),
        reply_to: options.replyTo,
        cc: options.cc ? (Array.isArray(options.cc) ? options.cc : [options.cc]) : undefined,
        bcc: options.bcc ? (Array.isArray(options.bcc) ? options.bcc : [options.bcc]) : undefined,
      })

      if (error) {
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true,
        messageId: data?.id
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }
}

// Mock email service for development
export class MockEmailService implements EmailService {
  async send(options: SendEmailOptions): Promise<EmailResult> {
    console.log('Mock email sent:', {
      to: options.to,
      subject: options.subject,
      hasHtml: !!options.html,
      hasText: !!options.text,
      attachments: options.attachments?.length || 0
    })

    return {
      success: true,
      messageId: `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }
  }
}

// Factory function to create email service
export function createEmailService(): EmailService {
  if (process.env.NODE_ENV === 'development' && !env.RESEND_API_KEY) {
    return new MockEmailService()
  }
  return new ResendEmailService()
}

export const emailService = createEmailService()
