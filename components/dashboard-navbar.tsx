"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Package2, Menu, X, LogOut, User, Settings, Bell } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { useSupabaseAuth } from "@/lib/supabase-auth"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

export function DashboardNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout } = useSupabaseAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    await logout()
    router.push("/")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const userInitials = user?.user_metadata?.first_name
    ? getInitials(`${user.user_metadata.first_name} ${user.user_metadata.last_name || ""}`)
    : "U"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-md px-4 md:px-6 lg:px-10 shadow-sm">
      <div className="flex h-16 items-center justify-between mx-auto max-w-7xl">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-foreground relative group">
          <div className="bg-primary/10 rounded-lg p-1.5 flex items-center justify-center transition-colors duration-200 group-hover:bg-primary/15">
            <Package2 className="h-5 w-5 text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg leading-tight">Dynamic</span>
            <span className="text-xs text-muted-foreground leading-tight">Shipping and Logistics</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center md:flex space-x-1">
          <Link 
            href="/dashboard" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            Dashboard
          </Link>
          <Link 
            href="/book-shipment" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            Book Shipment
          </Link>
          <Link 
            href="/active-shipments" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            Active Shipments
          </Link>
          <Link 
            href="/track-shipment" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            Track
          </Link>
          <Link 
            href="/shipment-history" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            History
          </Link>
          <Link 
            href="/document-demo" 
            className="px-3 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
          >
            Documents
          </Link>
          
          <div className="mx-2 h-6 w-px bg-border/50"></div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted transition-colors">
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">2</Badge>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={user?.user_metadata?.avatar_url || ""} alt={user?.user_metadata?.first_name || "User"} />
                    <AvatarFallback>{userInitials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push("/settings")} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <ThemeToggle />
          </div>
        </nav>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-2 md:hidden">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted transition-colors">
            <Bell className="h-5 w-5" />
            <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">2</Badge>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarImage src={user?.user_metadata?.avatar_url || ""} alt={user?.user_metadata?.first_name || "User"} />
                  <AvatarFallback>{userInitials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")} className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/settings")} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <ThemeToggle />
          
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menu" className="text-foreground">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
              <div className="flex justify-between items-center mb-6">
                <Link href="/dashboard" className="flex items-center gap-2">
                  <div className="bg-primary/10 rounded-lg p-1.5 flex items-center justify-center">
                    <Package2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg leading-tight font-bold">Dynamic</span>
                    <span className="text-xs text-muted-foreground leading-tight">Shipping and Logistics</span>
                  </div>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <nav className="flex flex-col gap-0.5">
                <Link
                  href="/dashboard"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/book-shipment"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Book Shipment
                </Link>
                <Link
                  href="/active-shipments"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Active Shipments
                </Link>
                <Link
                  href="/track-shipment"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Track Shipment
                </Link>
                <Link
                  href="/shipment-history"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Shipment History
                </Link>
                <Link
                  href="/document-demo"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Document Viewer
                </Link>
                <Link
                  href="/profile"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Profile
                </Link>
                <Link
                  href="/settings"
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Settings
                </Link>
                <div className="h-px bg-border my-2"></div>
                <button
                  className="px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-md transition-colors text-left"
                  onClick={() => {
                    setIsMobileMenuOpen(false)
                    handleSignOut()
                  }}
                >
                  Log out
                </button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
