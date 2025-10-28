"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Package2, Shield, AlertCircle, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { authenticateAdmin } from "@/lib/admin-auth"

export default function AdminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    
    console.log("Login attempt:", email);

    try {
      // For development environment only
      if (process.env.NODE_ENV === 'development' && 
          email === 'admin@example.com' && 
          password === 'admin123') {
        
        toast.success("Signed in as development admin")
        router.push("/admin")
        return
      }

      // Use the enhanced authenticateAdmin function
      const result = await authenticateAdmin(email, password);
      
      console.log("Authentication result:", result);
      
      if (result.success && result.user) {
        console.log("Login successful, redirecting to admin dashboard");
        toast.success(`Signed in successfully as ${result.user.name}`);
        
        // Give localStorage a moment to update
        setTimeout(() => {
          try {
            console.log("Navigating to admin dashboard...");
            router.push("/admin");
          } catch (navError) {
            console.error("Navigation error:", navError);
            // Fallback - direct page change
            window.location.href = "/admin";
          }
        }, 100);
      } else {
        console.log("Login failed:", result.error);
        toast.error(result.error || "Authentication failed")
        setError(result.error || "Invalid admin credentials")
      }
    } catch (err) {
      console.error("Unexpected error during login:", err)
      setError("An unexpected error occurred. Please try again.")
      toast.error("An error occurred during sign in")
    } finally {
      setLoading(false)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-primary/10">
      {/* Decorative elements */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-5"></div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

      {/* Header with logo */}
      <header className="relative z-10 w-full p-6">
        <div className="max-w-7xl mx-auto">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-xl font-bold text-foreground hover:text-primary transition-colors"
          >
            <Package2 className="h-6 w-6 text-primary" />
            <span>Dynamic Shipping and Logistics</span>
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-grow flex items-center justify-center p-6">
        <div className="w-full max-w-md relative z-10">
          {/* Card container */}
          <div className="bg-background/80 backdrop-blur-sm border border-border/40 rounded-xl shadow-xl overflow-hidden">
            {/* Card header */}
            <div className="p-6 pb-0 flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4 ring-4 ring-primary/5">
                <Shield className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">Admin Login</h1>
              <p className="text-muted-foreground max-w-sm mb-6">
                Enter your credentials to access the admin dashboard
              </p>
            </div>

            {/* Card body */}
            <div className="p-6">
              {error && (
                <Alert variant="destructive" className="mb-6 border-red-300 text-red-800 bg-red-50 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Authentication Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={togglePasswordVisibility}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <Button 
                  className="w-full h-11 font-medium transition-all" 
                  type="submit" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Authenticating...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </div>

            {/* Card footer */}
            <div className="p-6 pt-0">
              <div className="pt-6 text-center text-sm border-t border-border/30">
                <Link href="/signin" className="text-primary font-medium hover:text-primary/80 transition-colors hover:underline">
                  Return to customer login
                </Link>
              </div>
            </div>
          </div>

          {/* Security note */}
          <p className="text-xs text-center text-muted-foreground mt-8">
            This is a protected area. If you're not an administrator, 
            please return to the <Link href="/" className="text-primary hover:underline">main site</Link>.
          </p>
        </div>
      </main>
    </div>
  )
} 