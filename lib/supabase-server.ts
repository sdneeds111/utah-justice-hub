import { createClient } from "@supabase/supabase-js"

// Check if environment variables are available
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""

// Create a singleton instance for the server-side Supabase client
let supabaseServerInstance: ReturnType<typeof createClient> | null = null

export const getSupabaseServer = () => {
  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn(
      "Supabase URL or Service Role Key is missing. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.",
    )
    // Return a mock client that won't throw errors but won't work either
    return {
      from: () => ({
        select: () => ({ data: null, error: new Error("Supabase not configured") }),
        insert: () => ({ data: null, error: new Error("Supabase not configured") }),
        update: () => ({ data: null, error: new Error("Supabase not configured") }),
        delete: () => ({ data: null, error: new Error("Supabase not configured") }),
      }),
    } as any
  }

  if (!supabaseServerInstance) {
    supabaseServerInstance = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }

  return supabaseServerInstance
}

// For backward compatibility
export const supabaseServer = getSupabaseServer()

// This file is deprecated - use lib/supabase/server.ts instead from './supabase/server' from './supabase/server'
