'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useSupabaseAuth } from '@/lib/supabase-auth'
import { useToast } from '@/components/ui/use-toast'
import supabase from '@/lib/supabase'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface AuthGuardProps {
  children: React.ReactNode
  redirectTo?: string
}

export default function AuthGuard({ 
  children, 
  redirectTo = '/signin' 
}: AuthGuardProps) {
  const { user, loading } = useSupabaseAuth()
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()
  const [isMounted, setIsMounted] = useState(false)
  
  // Handle client-side mounting to prevent hydration errors
  useEffect(() => {
    setIsMounted(true)
  }, [])
  
  // Force immediate check for session on mount
  useEffect(() => {
    if (!isMounted) return
    
    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!data.session && !loading) {
          // If no session and not still loading, redirect to login
          router.push(redirectTo)
        }
      } catch (e) {
        console.error('Error checking session:', e)
      }
    }
    
    checkSession()
  }, [isMounted, loading, redirectTo, router])
  
  useEffect(() => {
    // Skip this effect during server-side rendering or before hydration
    if (!isMounted) return
    
    // Skip this logic for auth-related paths or the booking shipment page
    if (pathname?.startsWith('/signin') || 
        pathname?.startsWith('/signup') || 
        pathname?.startsWith('/book-shipment') ||
        pathname?.startsWith('/auth-complete') ||
        pathname?.startsWith('/auth/callback')) {
      return
    }
    
    // If no user and not loading, redirect to signin
    if (!user && !loading) {
      console.log('User not authenticated, redirecting to signin')
      
      // Store the current URL to redirect back after signin
      const currentUrl = pathname || '/'
      sessionStorage.setItem('auth_redirect_url', currentUrl)
      
      // Redirect to signin
      router.push(redirectTo)
      return
    }
  }, [user, loading, isMounted, pathname, router, redirectTo])
  
  // If not mounted yet, show nothing
  if (!isMounted) {
    return null
  }
  
  // If loading, show loading spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center p-8">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
          <p className="mt-4 text-lg">Checking authentication...</p>
        </div>
      </div>
    )
  }
  
  // If user is authenticated, render children
  if (user) {
    return <>{children}</>
  }
  
  // Show fallback while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center p-8 max-w-md">
        <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
        <p className="mb-6">You need to be signed in to view this page.</p>
        <div className="flex flex-col space-y-4">
          <Button asChild>
            <Link href="/signin">
              Sign In
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/signup">
              Create an Account
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
} 