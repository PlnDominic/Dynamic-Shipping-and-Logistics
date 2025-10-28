import { NextResponse } from 'next/server'
import { type NextRequest } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next') ?? '/dashboard'
  
  console.log('Auth callback triggered:', { 
    hasCode: !!code, 
    next,
    url: requestUrl.toString(),
    headers: {
      host: request.headers.get('host'),
      referer: request.headers.get('referer')
    }
  });

  if (!code) {
    return NextResponse.redirect(`${requestUrl.origin}/signin?error=NoCodeError`);
  }
  
  // The standard domain to use consistently
  const primaryDomain = 'www.dynamicshippingandlogistics.com';
  
  try {
    // Instead of processing the code here, redirect to auth-complete page
    // This avoids two separate code exchange attempts
    const isLocalEnv = process.env.NODE_ENV === 'development';
    const baseUrl = isLocalEnv 
      ? requestUrl.origin 
      : `https://${primaryDomain}`;
    
    // Create the redirect URL with code and next parameters
    const redirectUrl = new URL(`${baseUrl}/auth-complete`);
    redirectUrl.searchParams.append('code', code);
    redirectUrl.searchParams.append('next', next);
    
    console.log(`Redirecting to auth-complete page: ${redirectUrl.toString()}`);
    return NextResponse.redirect(redirectUrl.toString());
  } catch (directHandlingError) {
    console.error('Failed to handle auth code:', directHandlingError);
    return NextResponse.redirect(`${requestUrl.origin}/signin?error=AuthError`);
  }
} 