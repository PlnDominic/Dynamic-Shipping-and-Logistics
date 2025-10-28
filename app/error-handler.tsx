'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSupabaseAuth } from '@/lib/supabase-auth';

export default function ErrorHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading } = useSupabaseAuth();
  
  useEffect(() => {
    // Only run this on the client side
    if (typeof window === 'undefined') return;
    
    // Check if we have a general auth error in the URL
    const error = searchParams?.get('error');
    
    if (error && !loading) {
      // Handle general auth errors
      if (isAuthenticated) {
        // User is authenticated despite the error, redirect to dashboard
        console.log('User is authenticated, redirecting to dashboard');
        router.push('/dashboard');
      } else {
        // Not authenticated, redirect to signin with error
        console.log('Not authenticated, redirecting to signin');
        router.push(`/signin?error=${encodeURIComponent(error)}`);
      }
    }
  }, [searchParams, isAuthenticated, loading, router]);
  
  // This component doesn't render anything visible
  return null;
} 