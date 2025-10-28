'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/supabase-auth'
import supabase from '@/lib/supabase'

// The main component logic
function AuthCompleteContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, loading, user } = useSupabaseAuth()
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(true)
  
  // Handle auth code exchange on the client side
  useEffect(() => {
    const exchangeCodeForSession = async () => {
      try {
        // Get the code from URL search params
        const code = searchParams?.get('code')
        
        if (!code) {
          setError('No authentication code found')
          setProcessing(false)
          return
        }
        
        console.log('Handling auth code exchange on client side')
        
        // Try to validate code before proceeding
        if (!code || typeof code !== 'string' || code.trim() === '') {
          setError('Authentication failed: Invalid authorization code')
          setProcessing(false)
          return
        }
        
        // Check if we already have a session to avoid duplicate exchanges
        const { data: existingSession } = await supabase.auth.getSession()
        if (existingSession?.session) {
          console.log('Session already exists, skipping code exchange')
          // Get the next URL from search params or default to dashboard
          const next = searchParams?.get('next') || '/dashboard'
          router.push(next)
          return
        }
        
        try {
          console.log('Attempting to exchange code for session...')
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
        
          if (exchangeError) {
            console.error('Error exchanging code for session:', exchangeError)
            setError(`Authentication failed: ${exchangeError.message}`)
            setProcessing(false)
            return
          }
          
          if (data?.session) {
            console.log('Successfully exchanged code for session')
            
            // Get the next URL from search params or default to dashboard
            const next = searchParams?.get('next') || '/dashboard'
            
            // Clear any temporary auth data
            localStorage.removeItem('auth_attempt_metadata')
            sessionStorage.removeItem('auth_attempt_metadata')
            
            // Redirect to the next URL
            console.log('Redirecting to:', next)
            router.push(next)
          } else {
            setError('Failed to create session')
            setProcessing(false)
          }
        } catch (e) {
          console.error('Error during authentication:', e)
          setError('Authentication failed. Please try again.')
          setProcessing(false)
        }
      } catch (e) {
        console.error('Error in auth code exchange:', e)
        setError('Authentication process failed. Please try again.')
        setProcessing(false)
      }
    }

    // Only run once when component mounts and has params
    if (searchParams && !loading) {
      exchangeCodeForSession()
    }
    
    // Handle already authenticated users
    if (!processing && isAuthenticated && user) {
      console.log('User already authenticated, redirecting to dashboard')
      router.push('/dashboard')
    }
  }, [searchParams, loading, router, processing, isAuthenticated, user])

  // Render loading state
  if (processing) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Completing authentication...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    )
  }

  // Render error state
  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6 bg-background rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-destructive mb-4">Authentication Error</h2>
          <p className="mb-6">{error}</p>
          <button
            onClick={() => router.push('/signin')}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Return to Sign In
          </button>
        </div>
      </div>
    )
  }

  // Default fallback for unknown states
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">Processing authentication...</h2>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      </div>
    </div>
  )
}

// Fallback component for Suspense
function AuthCompleteFallback() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-4">Loading authentication handler...</h2>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      </div>
    </div>
  )
}

// Main page component with Suspense for client components
export default function AuthCompletePage() {
  return (
    <Suspense fallback={<AuthCompleteFallback />}>
      <AuthCompleteContent />
    </Suspense>
  )
} 