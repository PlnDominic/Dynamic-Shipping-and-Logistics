'use client'

import { ReactNode, createContext, useEffect, useState } from "react"
import { useSupabaseAuth } from "@/lib/supabase-auth"

// Define proper types for the auth context
type AuthContextType = {
  status: 'loading' | 'authenticated' | 'unauthenticated', 
  data: {
    user?: {
      id: string;
      name: string;
      email?: string;
    }
  } | null
}

// Create the auth context
export const AuthContext = createContext<AuthContextType>({ 
  status: 'unauthenticated', 
  data: null 
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, session, loading } = useSupabaseAuth()
  const [authState, setAuthState] = useState<AuthContextType>({
    status: 'loading',
    data: null
  })
  
  // Update the auth state based on Supabase session
  useEffect(() => {
    if (loading) {
      setAuthState({ status: 'loading', data: null })
    } else if (session && user) {
      setAuthState({ 
        status: 'authenticated', 
        data: { 
          user: {
            id: user.id,
            name: user.user_metadata?.name || user.user_metadata?.first_name || 'User',
            email: user.email,
          }
        }
      })
    } else {
      setAuthState({ status: 'unauthenticated', data: null })
    }
  }, [session, user, loading])
  
  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  )
} 