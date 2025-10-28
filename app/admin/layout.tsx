"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Package2,
  Truck,
  Bell,
  Users,
  BarChart3,
  Search,
  LogOut,
  Menu,
  X,
  Map,
  Settings,
  Home,
} from "lucide-react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { getAdminUser, logoutAdmin } from "@/lib/admin-auth"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/ui/theme-toggle"

// Define Admin User type
type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

// Define navigation item interface
interface NavigationItem {
  name: string;
  href: string;
  icon: React.ElementType;
  active: boolean;
  badge?: number;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true)
  const [isMobile, setIsMobile] = useState<boolean>(false)
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [isChecking, setIsChecking] = useState<boolean>(true)
  const supabase = createClientComponentClient()

  useEffect(() => {
    // Check if admin is authenticated
    const adminUser = getAdminUser()
    
    if (!adminUser) {
      console.log("Admin not authenticated, redirecting to login")
      router.push("/admin-login")
    } else {
      console.log("Admin authenticated:", adminUser.email)
      setAdminUser(adminUser)
      setIsChecking(false)
    }
  }, [router])

  // Handle responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false)
      } else {
        setIsSidebarOpen(true)
      }
    }

    handleResize() // Initial check
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const handleLogout = async () => {
    try {
      // Use our dedicated logout function
      logoutAdmin();
      
      // Also sign out from Supabase auth (if it's being used)
      try {
        await supabase.auth.signOut()
      } catch (error) {
        console.warn("Error signing out from Supabase:", error)
      }
      
      // Redirect to admin login page
      router.push('/admin-login')
    } catch (error) {
      console.error("Error during logout:", error);
    }
  }

  // Show nothing while checking authentication
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  const navigation: NavigationItem[] = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: Home,
      active: pathname === "/admin",
    },
    {
      name: "Shipments",
      href: "/admin/shipments",
      icon: Truck,
      active: pathname === "/admin/shipments",
    },
    {
      name: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
      active: pathname === "/admin/notifications",
      badge: 3, // Example notification count
    },
    {
      name: "Update Tracking",
      href: "/admin/tracking",
      icon: Map,
      active: pathname === "/admin/tracking",
    },
    {
      name: "Customers",
      href: "/admin/customers",
      icon: Users,
      active: pathname === "/admin/customers",
    },
    {
      name: "Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      active: pathname === "/admin/analytics",
    },
  ]

  const secondaryNavigation: NavigationItem[] = [
    {
      name: "Settings",
      href: "/admin/settings",
      icon: Settings,
      active: pathname === "/admin/settings",
    },
  ]

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 z-50 flex w-64 flex-col border-r border-border transition-transform duration-300 lg:relative lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center gap-2 border-b border-border px-4">
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <Package2 className="h-5 w-5 text-primary" />
            <span className="text-lg">Admin Panel</span>
          </Link>
        </div>

        <div className="flex-1 overflow-auto py-2">
          <nav className="grid gap-1 px-2">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent",
                  item.active
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
                {item.badge && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="mt-6">
            <div className="px-4 text-xs font-semibold text-muted-foreground">
              System
            </div>
            <nav className="mt-2 grid gap-1 px-2">
              {secondaryNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent",
                    item.active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="border-t border-border p-4">
          {/* Admin info */}
          {adminUser && (
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                {adminUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="truncate font-medium">{adminUser.name}</p>
                <p className="truncate text-xs text-muted-foreground">{adminUser.email}</p>
              </div>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </Button>

          {process.env.NODE_ENV === 'development' && adminUser?.id === 'dev-admin-id' && (
            <div className="mt-2 rounded-md bg-yellow-100 px-2 py-1 text-xs text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
              Development mode
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center gap-4 border-b border-border px-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden"
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
            <span className="sr-only">Toggle menu</span>
          </Button>

          <div className="flex flex-1 items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="w-full rounded-md border border-input bg-background pl-8 md:max-w-xs"
              />
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  )
} 