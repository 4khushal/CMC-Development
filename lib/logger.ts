import { supabase } from './supabase'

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
    // Temporarily disable Supabase logging to avoid ErrorLog table issues
    // TODO: Re-enable once ErrorLog table is created in Supabase
    
    // Log to console for development
    console.error(`[${context.stage}] ${context.userFriendly}`, {
      relatedType: context.relatedType,
      relatedId: context.relatedId,
      retryable: context.retryable,
      payload: context.payload,
      raw: context.raw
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









