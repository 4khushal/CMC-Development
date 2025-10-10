import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ojaxkztfxsgrrcntackh.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qYXhrenRmeHNncnJjbnRhY2toIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMzI2NDAsImV4cCI6MjA3NDkwODY0MH0.UM7nwcmMOLqaq4BYQVXRz0RC32uJ_77iNbmlyLlE_so'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
