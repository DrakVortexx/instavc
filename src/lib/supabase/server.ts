import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

function getSupabaseConfig() {
  const connectionString = process.env.SUPABASE_CONNECTION_STRING

  if (connectionString) {
    // Extract project URL from connection string
    const match = connectionString.match(/postgres\.([a-z0-9]+)@/)
    if (match) {
      const projectRef = match[1]
      const url = `https://${projectRef}.supabase.co`
      const anonKey = process.env.SUPABASE_ANON_KEY || ''
      return { url, anonKey }
    }
  }

  // Fallback to individual env vars
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  }
}

export async function createClient() {
  const cookieStore = await cookies()
  const { url, anonKey } = getSupabaseConfig()

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
        }
      },
    },
  })
}
