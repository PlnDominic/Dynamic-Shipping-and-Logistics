'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import supabase from './supabase'
import { Session, User } from '@supabase/supabase-js'
import { toast } from "@/components/ui/use-toast";
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export interface AuthResult {
  success: boolean
  error?: string
}

// Mock users for testing when Supabase is not available
const MOCK_USERS = [
  {
    id: '12345',
    email: 'test@example.com',
    password: 'password123',
    user_metadata: {
      first_name: 'Test',
      last_name: 'User',
    }
  },
  {
    id: '67890',
    email: 'demo@example.com',
    password: 'demo123',
    user_metadata: {
      first_name: 'Demo',
      last_name: 'User',
    }
  }
];

// Flag to use mock auth instead of Supabase (for testing)
const USE_MOCK_AUTH = false; // Temporarily enabled for testing

// Keys for localStorage
const MOCK_AUTH_USER_KEY = 'mock_auth_user';
const MOCK_AUTH_SESSION_KEY = 'mock_auth_session';

// Safe storage access for browser/server environments
const isBrowser = typeof window !== 'undefined';
const browserSafeStorage = {
  getItem: (key: string): string | null => {
    if (!isBrowser) return null;
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error("Error accessing localStorage:", error);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    if (!isBrowser) return;
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.error("Error writing to localStorage:", error);
    }
  },
  removeItem: (key: string): void => {
    if (!isBrowser) return;
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing from localStorage:", error);
    }
  }
};

// Create a Supabase client for auth operations
const createClient = () => {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, 
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      }
    }
  )
}

export function useAuth() {
  return useSupabaseAuth();
}

export function useSupabaseAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  // Handle client-side mounting
  useEffect(() => {
    setMounted(true)
  }, [])

  // Function to refresh the session if needed - using useCallback to prevent dependency changes
  const refreshSession = useCallback(async (): Promise<boolean> => {
    try {
      console.log("Attempting to refresh session...");
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error("Error refreshing session:", error);
        return false;
      }
      
      if (data.session) {
        console.log("Session refreshed successfully");
        setSession(data.session);
        setUser(data.session.user);
        return true;
      } else {
        console.log("No session returned from refresh");
        return false;
      }
    } catch (error) {
      console.error("Session refresh error:", error);
      return false;
    }
  }, []);

  useEffect(() => {
    // Skip this effect during SSR
    if (!mounted) return
    
    if (USE_MOCK_AUTH) {
      // Check for existing mock session in localStorage
      const storedUser = browserSafeStorage.getItem(MOCK_AUTH_USER_KEY);
      const storedSession = browserSafeStorage.getItem(MOCK_AUTH_SESSION_KEY);
      
      if (storedUser && storedSession) {
        try {
          const parsedUser = JSON.parse(storedUser);
          const parsedSession = JSON.parse(storedSession);
          setUser(parsedUser);
          setSession(parsedSession);
          console.log("Mock session restored from localStorage", parsedUser);
        } catch (error) {
          console.error("Error parsing stored mock session:", error);
          browserSafeStorage.removeItem(MOCK_AUTH_USER_KEY);
          browserSafeStorage.removeItem(MOCK_AUTH_SESSION_KEY);
        }
      }
      
      setLoading(false);
      return;
    }
    
    // Get session data
    const getSession = async () => {
      try {
        console.log("Fetching authentication session from Supabase...");
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error("Error fetching session:", error);
          setLoading(false);
          return;
        } 
        
        if (session) {
          console.log("Session found for user:", session.user.email);
          setSession(session);
          setUser(session.user);
        } else {
          console.log("No active session found");
          setSession(null);
          setUser(null);
        }
      } catch (error) {
        console.error("Session fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    getSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log("Auth state changed:", event, session ? "Session exists" : "No session");
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [mounted])

  // Save mock session to localStorage
  const saveMockSession = (mockUser: any, mockSession: any) => {
    try {
      browserSafeStorage.setItem(MOCK_AUTH_USER_KEY, JSON.stringify(mockUser));
      browserSafeStorage.setItem(MOCK_AUTH_SESSION_KEY, JSON.stringify(mockSession));
    } catch (error) {
      console.error("Error saving mock session to localStorage:", error);
    }
  };

  const login = async (email: string, password: string): Promise<AuthResult> => {
    try {
      // Use mock auth for testing
      if (USE_MOCK_AUTH) {
        console.log("Using mock authentication");
        const mockUser = MOCK_USERS.find(u => u.email === email && u.password === password);
        
        if (mockUser) {
          // Create a mock session
          const mockSession = {
            user: {
              id: mockUser.id,
              email: mockUser.email,
              user_metadata: mockUser.user_metadata
            }
          };
          
          // Set the mock session and user
          setSession(mockSession as any);
          setUser(mockSession.user as any);
          
          // Save to localStorage
          saveMockSession(mockSession.user, mockSession);
          
          console.log("Mock login successful:", mockUser);
          
          // After successful login, redirect to dashboard
          router.push('/dashboard');
          
          return { success: true };
        }
        
        return {
          success: false,
          error: "Invalid email or password"
        };
      }
      
      // Use Supabase auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) {
        console.error("Login error:", error);
        return {
          success: false,
          error: error.message
        }
      }
      
      console.log("Login successful:", data.user?.email);
      
      // Update state with user and session
      setUser(data.user);
      setSession(data.session);
      
      console.log("User state updated after login");
      
      return { success: true }
    } catch (error) {
      console.error("Login error:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Authentication failed"
      }
    }
  }
  
  const logout = async (): Promise<void> => {
    try {
      if (USE_MOCK_AUTH) {
        // Clear mock user and session
        setUser(null);
        setSession(null);
        
        // Clear localStorage
        browserSafeStorage.removeItem(MOCK_AUTH_USER_KEY);
        browserSafeStorage.removeItem(MOCK_AUTH_SESSION_KEY);
        
        router.push('/signin');
        return;
      }
      
      await supabase.auth.signOut()
      
      // Clear user and session
      setUser(null)
      setSession(null)
      
      // Clear any auth-related storage
      sessionStorage.removeItem('auth_redirect_url');
      localStorage.removeItem('auth_redirect_url');
      
      // Add a small delay to ensure changes propagate
      setTimeout(() => {
        // Force reload to clear any cached state
        window.location.reload()
        
        // Redirect to signin page
        console.log("Logout completed, redirecting to signin");
        window.location.href = '/signin';
      }, 100);
    } catch (error) {
      console.error("Logout error:", error);
      // Force redirect even if there's an error
      setTimeout(() => {
        window.location.href = '/signin';
      }, 100);
    }
  }
  
  const register = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (USE_MOCK_AUTH) {
      // Create a new mock user
      const newUser = {
        id: `mock_${Date.now()}`,
        email,
        password,
        user_metadata: {
          first_name: firstName,
          last_name: lastName
        }
      };
      
      // Add to mock users array
      MOCK_USERS.push(newUser);
      
      // Create a mock session
      const mockSession = {
        user: {
          id: newUser.id,
          email: newUser.email,
          user_metadata: newUser.user_metadata
        }
      };
      
      // Set the mock session and user
      setSession(mockSession as any);
      setUser(mockSession.user as any);
      
      // Save to localStorage
      saveMockSession(mockSession.user, mockSession);
      
      // Auto-login after registration for testing
      router.push('/dashboard');
      
      return { success: true };
    }
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      })
      
      if (error) {
        console.error("Registration error:", error);
        return {
          success: false,
          error: error.message
        }
      }
      
      if (!data.user || !data.session) {
        // Email confirmation required
        toast({
          title: "Email Confirmation Required",
          description: "Please check your email to confirm your account before signing in.",
          duration: 5000,
        })
        
        return {
          success: true,
          error: "Please check your email to confirm your account."
        }
      }
      
      // If we have a session, the user was created and confirmed immediately
      console.log("Registration successful:", data.user?.email);
      
      // Update state with user and session
      setUser(data.user);
      setSession(data.session);
      
      return { success: true }
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        error: "Cannot connect to authentication service. Please check your internet connection and try again."
      }
    }
  }

  const signInWithGoogle = async (): Promise<void> => {
    try {
      if (USE_MOCK_AUTH) {
        console.log("Mock Google sign-in is not supported");
        throw new Error("Mock Google sign-in is not supported");
      }
      
      // Redirect to Google OAuth flow
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth-complete`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      
      if (error) {
        console.error("Google sign-in error:", error);
        throw error;
      }
      
      // The user will be redirected to Google for authentication
      console.log("Redirecting to Google for authentication", data);
    } catch (error) {
      console.error("Google sign-in error:", error);
      toast({
        title: "Error",
        description: "Failed to sign in with Google. Please try again.",
        duration: 5000,
      });
      throw error;
    }
  };
  
  return {
    user,
    session,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    register,
    refreshSession,
    signIn: login,
    signInWithGoogle,
  }
}

// Utility function for signing out from anywhere
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Error signing out:', error)
      throw error
    }
    return { success: true }
  } catch (error) {
    console.error('Exception signing out:', error)
    return { success: false, error: String(error) }
  }
} 