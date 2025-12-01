import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('Missing Supabase Service Role environment variables')
}

// Note: This client has admin privileges. Use only on the server.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey)
