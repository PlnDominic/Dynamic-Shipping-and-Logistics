import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This middleware refreshes the user's session and must be run
// for any Server Component route that uses the Supabase client.
export async function middleware(req: NextRequest) {
  // CRITICAL: Skip middleware entirely for auth pages, callback routes and public routes
  if (
    req.nextUrl.pathname === '/signin' ||
    req.nextUrl.pathname === '/signup' ||
    req.nextUrl.pathname.startsWith('/auth/') ||
    req.nextUrl.pathname.startsWith('/api/auth/') ||
    req.nextUrl.pathname === '/auth-complete' ||
    req.nextUrl.pathname === '/forgot-password' ||
    req.nextUrl.pathname.startsWith('/book-shipment') ||
    req.nextUrl.pathname.startsWith('/track-shipment')
  ) {
    console.log('Skipping middleware for public/auth route:', req.nextUrl.pathname);
    return NextResponse.next();
  }
  
  const res = NextResponse.next()
  
  try {
    // Log the URL for debugging
    console.log('Middleware processing URL:', req.nextUrl.pathname);
    
    // Create a Supabase client configured to use cookies
    const supabase = createMiddlewareClient({ req, res })
    
    // Get the current session without immediately refreshing
    const { data: { session } } = await supabase.auth.getSession()
    
    // Log authentication status
    console.log('Auth middleware - Session exists:', !!session);
    
    // For dashboard routes, check if session exists
    if (req.nextUrl.pathname === '/dashboard' && !session) {
      // Two options: either redirect to signin, or allow the dashboard component to handle auth
      // We'll allow the dashboard to handle auth for a better user experience
      console.log('Dashboard access without session - letting client handle auth');
      return NextResponse.next();
    }
    
    // For protected routes, redirect to login if no session
    const isProtectedRoute = 
      req.nextUrl.pathname.startsWith('/profile') ||
      req.nextUrl.pathname.startsWith('/settings') ||
      req.nextUrl.pathname.startsWith('/shipment-history')
    
    if (isProtectedRoute && !session) {
      // Redirect to login page if accessing protected route without session
      console.log('Middleware redirecting to login due to protected route access');
      
      // Preserve the original URL so we can redirect back after login
      const callbackUrl = encodeURIComponent(req.nextUrl.pathname);
      return NextResponse.redirect(new URL(`/signin?callbackUrl=${callbackUrl}`, req.url))
    }
    
    // If session exists but is close to expiry, refresh it
    if (session) {
      const expiresAt = session.expires_at ? new Date(session.expires_at * 1000) : null
      const now = new Date()
      const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000)
      
      if (expiresAt && expiresAt < fiveMinutesFromNow) {
        console.log('Token expires soon, refreshing in middleware')
        // Refresh the session
        await supabase.auth.refreshSession()
      }
    }
  } catch (error) {
    // Log the error but don't prevent the request from proceeding
    console.error('Error in auth middleware:', error)
  }
  
  // Add debugging headers
  const response = res;
  response.headers.set('x-middleware-cache', 'no-cache');
  return response;
}

// Specify which routes this middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
} 