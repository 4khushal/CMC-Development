import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface LogContext {
  relatedType?: string
  relatedId?: string
  stage: string
  userFriendly: string
  raw: string
  retryable?: boolean
  payload?: any
}

export class Logger {
  async error(context: LogContext): Promise<void> {
    try {
      await prisma.errorLog.create({
        data: {
          relatedType: context.relatedType,
          relatedId: context.relatedId,
          stage: context.stage,
          userFriendly: context.userFriendly,
          raw: context.raw,
          retryable: context.retryable || false,
          payload: context.payload
        }
      })
    } catch (error) {
      console.error('Failed to log error to database:', error)
    }
    
    // Also log to console for development
    console.error(`[${context.stage}] ${context.userFriendly}`, {
      relatedType: context.relatedType,
      relatedId: context.relatedId,
      retryable: context.retryable,
      payload: context.payload
    })
  }

  async info(message: string, context?: any): Promise<void> {
    console.log(`[INFO] ${message}`, context || '')
  }

  async warn(message: string, context?: any): Promise<void> {
    console.warn(`[WARN] ${message}`, context || '')
  }

  async debug(message: string, context?: any): Promise<void> {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, context || '')
    }
  }
}

export const logger = new Logger()









