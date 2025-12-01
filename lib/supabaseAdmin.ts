import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Note: This client has admin privileges. Use only on the server.
// We use a Proxy to allow this module to be imported during build time (when env vars might be missing)
// without crashing, as long as the client isn't actually used.
export const supabaseAdmin = (supabaseUrl && supabaseServiceRoleKey)
    ? createClient(supabaseUrl, supabaseServiceRoleKey)
    : new Proxy({} as any, {
        get: (_target, prop) => {
            throw new Error(`Cannot access supabaseAdmin.${String(prop)}: Missing Supabase Service Role environment variables (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)`)
        }
    })
