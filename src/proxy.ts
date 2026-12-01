import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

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

export async function proxy(req: NextRequest) {
  const res = NextResponse.next()
  const { url, anonKey } = getSupabaseConfig()

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return req.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          res.cookies.set(name, value, options)
        })
      },
    },
  })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protect main routes
  if (!session && req.nextUrl.pathname === '/') {
    const redirectUrl = new URL('/auth/login', req.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Protect settings page
  if (!session && req.nextUrl.pathname.startsWith('/settings')) {
    const redirectUrl = new URL('/auth/login', req.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect authenticated users away from auth pages
  if (session && (req.nextUrl.pathname.startsWith('/auth/login') || req.nextUrl.pathname.startsWith('/auth/register'))) {
    const redirectUrl = new URL('/', req.url)
    return NextResponse.redirect(redirectUrl)
  }

  return res
}
