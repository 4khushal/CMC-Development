import { createClient } from '@supabase/supabase-js'
import { getUserFromRequest as getAuthUserFromRequest } from './auth-middleware'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uwpwethtwjomxdquugha.supabase.co'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder'

export const supabase = createClient(supabaseUrl, supabaseKey)

export const createServerClient = () => {
  return createClient(
    supabaseUrl,
    supabaseKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

// Legacy function for backward compatibility
export async function getUserFromRequest(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.substring(7)
  const { data: { user }, error } = await supabase.auth.getUser(token)
  
  if (error || !user) {
    return null
  }

  return user
}

export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('User')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !data) {
    return null
  }

  return data
}

// Export the new authentication functions
export { getAuthUserFromRequest as getAuthenticatedUser }
