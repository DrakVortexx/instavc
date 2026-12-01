import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const connectionString = process.env.SUPABASE_CONNECTION_STRING

  if (connectionString) {
    // Extract project URL from connection string
    // Format: postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
    const match = connectionString.match(/postgres\.([a-z0-9]+)@/)
    if (match) {
      const projectRef = match[1]
      const url = `https://${projectRef}.supabase.co`
      // Anon key is still needed for client-side auth - you can get this from Supabase dashboard
      const anonKey = process.env.SUPABASE_ANON_KEY || ''
      return createBrowserClient(url, anonKey)
    }
  }

  // Fallback to individual env vars
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
