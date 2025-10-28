"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSupabaseAuth } from "@/lib/supabase-auth"
import { toast } from "sonner"
import { Eye, EyeOff } from "lucide-react"

// Component that uses searchParams
function SignInWithSearchParams() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [debugMode, setDebugMode] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, signInWithGoogle, user, loading } = useSupabaseAuth()

  // Store redirectedFrom parameter if it exists
  useEffect(() => {
    const redirectedFrom = searchParams?.get('redirectedFrom')
    if (redirectedFrom) {
      console.log("Storing redirect destination:", redirectedFrom)
      sessionStorage.setItem('auth_redirect_url', redirectedFrom)
      localStorage.setItem('auth_redirect_url', redirectedFrom)
    }

    // Check for error parameter
    const errorParam = searchParams?.get('error')
    if (errorParam) {
      console.error("Auth error from URL:", errorParam)
      setAuthError(errorParam)
      
      // Enable debug mode for auth errors
      if (errorParam.includes('Auth') || process.env.NODE_ENV === 'development') {
        setDebugMode(true)
      }
    }

    // Debug auth state
    console.log("Signin page loaded, auth state:", { 
      user: !!user, 
      loading,
      redirectedFrom: searchParams?.get('redirectedFrom'),
      error: errorParam
    })
  }, [searchParams, user, loading])

  // Check if user is already authenticated and redirect to dashboard
  useEffect(() => {
    if (!loading && user) {
      console.log("User already authenticated, redirecting from signin page")
      
      // Get stored redirect URL or use default
      const redirectUrl = sessionStorage.getItem('auth_redirect_url') || 
                         localStorage.getItem('auth_redirect_url') || 
                         '/dashboard'
      console.log("Redirecting to:", redirectUrl)
      
      // Clear the stored redirect URL
      sessionStorage.removeItem('auth_redirect_url')
      localStorage.removeItem('auth_redirect_url')
      
      // Use hard redirect to avoid Next.js router caching issues
      window.location.href = redirectUrl
    }
  }, [loading, user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      console.log("Starting login process...")
      const result = await login(email, password)
      if (result.success) {
        toast.success("Signed in successfully")
        
        // CRITICAL: Force a direct hard navigation to dashboard
        console.log("Login successful, forcing direct navigation to dashboard")
        
        // Delayed redirect to ensure session is properly stored
        setTimeout(() => {
          // Get stored redirect URL or use default
          const redirectUrl = sessionStorage.getItem('auth_redirect_url') || 
                             localStorage.getItem('auth_redirect_url') || 
                             '/dashboard'
                             
          // Clear the stored redirect URL
          sessionStorage.removeItem('auth_redirect_url')
          localStorage.removeItem('auth_redirect_url')
          
          // Use window.location.href for the most reliable direct navigation
          window.location.href = redirectUrl
        }, 500) // Small delay to ensure session is set
      } else {
        toast.error(result.error || "Invalid email or password")
        setIsLoading(false)
      }
    } catch (error) {
      console.error("Login error:", error)
      toast.error("An error occurred during sign in")
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true)
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error("Google sign-in error:", error)
      toast.error("Failed to sign in with Google")
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side - Sign In Form */}
      <div className="flex w-full md:w-1/2 flex-col justify-center px-8 py-12 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-muted-foreground mt-2">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                <strong>Authentication Error:</strong> {authError}
                {debugMode && (
                  <div className="mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs w-full"
                      onClick={() => {
                        // Clear all auth related storage
                        localStorage.removeItem('supabase_code_verifier');
                        localStorage.removeItem('pkce_code_verifier');
                        sessionStorage.removeItem('supabase_code_verifier');
                        sessionStorage.removeItem('pkce_code_verifier');
                        localStorage.removeItem('supabase.auth.token');
                        localStorage.removeItem('supabase-auth');
                        document.cookie = 'supabase_auth_processing=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                        document.cookie = 'supabase_code_verifier=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                        toast.success("Auth storage cleared");
                      }}
                    >
                      Clear Auth Storage
                    </Button>
                  </div>
                )}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="sr-only">
                    {showPassword ? "Hide password" : "Show password"}
                  </span>
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>

            <Button 
              variant="outline" 
              type="button" 
              className="w-full mt-4 flex items-center justify-center gap-2"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
            >
              {isGoogleLoading ? (
                "Connecting..."
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                    <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                      <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
                      <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
                      <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
                      <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
                    </g>
                  </svg>
                  <span>Sign in with Google</span>
                </>
              )}
            </Button>
          </div>

          <div className="mt-6 text-center text-sm">
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>

      {/* Right side - Hero Content */}
      <div className="hidden md:flex md:w-1/2 flex-col justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/hero1.jpg"
            alt="Sign in"
            fill
            className="object-cover"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/80 to-primary-foreground/95" />
        </div>
        
        <div className="relative z-10 space-y-12 p-12">
          <div className="space-y-4">
            <h2 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-foreground to-primary-foreground/80">
              Dynamic Shipping and Logistics
            </h2>
            <div className="space-y-2">
              <p className="text-2xl font-medium text-primary-foreground">
                Ship smarter. Track better. Deliver faster.
              </p>
              <p className="text-lg text-primary-foreground/90">
                Manage all your shipping needs in one place with our powerful logistics platform.
              </p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-start gap-4 group">
              <div className="rounded-full bg-primary-foreground/10 p-3 group-hover:bg-primary-foreground/20 transition-all duration-300 backdrop-blur-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary-foreground"
                >
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.82 6.73 2.2" />
                  <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
                  <path d="M21.8 16.2a9 9 0 1 0-18 0" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-primary-foreground">Global Shipping</h3>
                <p className="text-primary-foreground/80">
                  Ship to over 200 countries with real-time tracking
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 group">
              <div className="rounded-full bg-primary-foreground/10 p-3 group-hover:bg-primary-foreground/20 transition-all duration-300 backdrop-blur-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary-foreground"
                >
                  <path d="M12 2v20" />
                  <path d="M2 12h20" />
                  <path d="M12 2a10 10 0 0 1 10 10" />
                  <path d="M12 2a10 10 0 0 0-10 10" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-primary-foreground">Quick Access</h3>
                <p className="text-primary-foreground/80">
                  Book and manage shipments with just a few clicks
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Fallback component while loading
function SignInFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Loading sign-in page...</h2>
        <div className="animate-spin h-8 w-8 border-4 border-primary rounded-full border-t-transparent mx-auto"></div>
      </div>
    </div>
  )
}

// Main component with Suspense boundary
export default function SignInPage() {
  return (
    <Suspense fallback={<SignInFallback />}>
      <SignInWithSearchParams />
    </Suspense>
  )
} 