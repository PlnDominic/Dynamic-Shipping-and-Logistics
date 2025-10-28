'use client'

import { useSupabaseAuth } from "@/lib/supabase-auth"
import { redirect } from "next/navigation"
import { ReactNode } from "react"

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useSupabaseAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-16 w-16 animate-spin rounded-full border-b-2 border-t-2 border-blue-900"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    redirect("/signin")
  }

  return <>{children}</>
} 