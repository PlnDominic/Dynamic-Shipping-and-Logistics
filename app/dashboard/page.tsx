"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSupabaseAuth } from "@/lib/supabase-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RecentShipments } from "@/components/recent-shipments"
import { ShippingStats } from "@/components/shipping-stats"
import { toast } from "sonner"
import { getShipmentStats, ShipmentStats as ShipmentStatsType } from "@/lib/shipment-service"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import AuthGuard from "@/components/auth-guard"
import { useState } from "react"
import supabase from "@/lib/supabase"
import { PlusCircle, TruckIcon, ClockIcon, HistoryIcon } from "lucide-react"

export default function DashboardPage() {
  const { user } = useSupabaseAuth()
  const router = useRouter()
  const [stats, setStats] = useState<ShipmentStatsType>({
    activeShipments: 0,
    deliveredShipments: 0
  })
  const [statsLoading, setStatsLoading] = useState(true)
  const [welcomed, setWelcomed] = useState(false)

  // Function to get user display name with better fallbacks
  const getUserDisplayName = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name;
    } else if (user?.user_metadata?.name) {
      return user.user_metadata.name;
    } else if (user?.email) {
      // Extract name from email (part before @)
      return user.email.split('@')[0];
    }
    return 'User';
  }

  // Only show welcome message once
  useEffect(() => {
    async function initializeSession() {
      if (!user) {
        // Check for auth_success in URL parameters or cookies, which would indicate
        // we just completed authentication but don't have the user object yet
        const url = new URL(window.location.href);
        const authSuccess = url.searchParams.get('auth_success') === 'true';
        const forceAuth = url.searchParams.get('force_auth') === 'true';
        const authCookie = document.cookie.match(/auth_success=true/);
        
        if (authSuccess || authCookie || forceAuth) {
          console.log('Auth success or force auth detected, attempting to get session');
          try {
            const { data } = await supabase.auth.getSession();
            
            // If we have a forced auth parameter, don't require a session
            if (data.session || forceAuth) {
              console.log('Session found or force auth enabled');
              
              // Show welcome toast with user's name or email
              const firstName = data.session?.user?.user_metadata?.first_name || 
                              data.session?.user?.email?.split('@')[0] || 
                              'User';
              
              toast.success(`Welcome back, ${firstName}!`);
              setWelcomed(true);
              
              // Update URL to remove auth parameters
              const cleanUrl = new URL(window.location.href);
              cleanUrl.searchParams.delete('auth_success');
              cleanUrl.searchParams.delete('_ts');
              cleanUrl.searchParams.delete('_auth_ts');
              cleanUrl.searchParams.delete('force_auth');
              window.history.replaceState({}, '', cleanUrl.toString());
              
              // Store authentication status
              sessionStorage.setItem('auth_status', 'authenticated');
              
              // Load stats directly, but only if we have a session
              if (data.session) {
                loadShipmentStats(data.session.user.id);
              } else {
                // Stop loading indicator for stats if we're using force auth
                setStatsLoading(false);
              }
              return;
            }
          } catch (e) {
            console.error('Error checking session in dashboard:', e);
          }
        }
        
        return; // Don't proceed with the rest if we don't have user
      }
      
      try {
        // Ensure we have a valid session before proceeding
        const { data } = await supabase.auth.getSession();
        
        if (!data.session) {
          console.log('No active session found in dashboard, attempting to refresh');
          const { data: refreshData } = await supabase.auth.refreshSession();
          
          if (!refreshData.session) {
            console.log('Failed to refresh session in dashboard');
            
            // Try to recover the session from localStorage backup
            try {
              const backupSessionStr = localStorage.getItem('supabase-auth-backup');
              if (backupSessionStr) {
                const backupSession = JSON.parse(backupSessionStr);
                console.log('Found backup session, attempting recovery');
                
                // Check if the backup session is still valid
                const expiresAt = backupSession.expires_at ? new Date(backupSession.expires_at * 1000) : null;
                const now = new Date();
                
                if (expiresAt && expiresAt > now) {
                  console.log('Backup session is still valid, using it');
                  // Session is still valid, use it
                  localStorage.setItem('supabase-auth', JSON.stringify(backupSession));
                  
                  // Reload page to apply the recovered session
                  window.location.reload();
                  return;
                }
              }
            } catch (e) {
              console.error('Error trying to recover session:', e);
            }
            
            // If all recovery attempts fail, redirect to signin
            toast.error('Session expired, please sign in again');
            router.push('/signin');
            return;
          }
          
          console.log('Session refreshed successfully in dashboard');
        } else {
          console.log('Valid session confirmed in dashboard');
        }
        
        // Now show welcome message and load stats
        toast.success(`Welcome back, ${getUserDisplayName()}!`);
        setWelcomed(true);
        loadShipmentStats();
      } catch (error) {
        console.error('Error initializing dashboard session:', error);
        toast.error('Failed to initialize session');
      }
    }
    
    if (user && !welcomed) {
      initializeSession();
    }
  }, [user, welcomed])

  // Load shipment stats
  const loadShipmentStats = async (userId?: string) => {
    try {
      setStatsLoading(true)
      
      // If userId is not provided, get it from the current user or session
      const id = userId || user?.id;
      
      if (!id) {
        console.error('No user ID available for loading stats');
        return;
      }
      
      const shipmentStats = await getShipmentStats(id)
      setStats(shipmentStats)
    } catch (error) {
      console.error('Error loading shipment stats:', error)
      toast.error('Failed to load shipment statistics')
    } finally {
      setStatsLoading(false)
    }
  }

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
        <DashboardNavbar />
        <div className="container mx-auto px-6 py-12">
          <div className="mb-12 max-w-3xl">
            <h1 className="text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 animate-gradient">
              Welcome, {getUserDisplayName()}
            </h1>
            <p className="text-muted-foreground text-xl">
              Here's an overview of your shipping activity
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-12">
            <Card className="overflow-hidden border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-cyan-400 top-0 rounded-t-xl"></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Active Shipments</CardTitle>
                <CardDescription>Currently in transit</CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                    <span className="text-muted-foreground">Loading data...</span>
                  </div>
                ) : (
                  <>
                    <div className="text-5xl font-bold text-blue-600 my-3">{stats.activeShipments}</div>
                    <Button variant="link" className="p-0 h-auto font-medium text-sm text-blue-600 hover:text-blue-700 group" onClick={() => router.push('/active-shipments')}>
                      View active shipments <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-green-500 to-emerald-400 top-0 rounded-t-xl"></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Delivered</CardTitle>
                <CardDescription>Last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-full border-2 border-green-500 border-t-transparent animate-spin"></div>
                    <span className="text-muted-foreground">Loading data...</span>
                  </div>
                ) : (
                  <>
                    <div className="text-5xl font-bold text-green-600 my-3">{stats.deliveredShipments}</div>
                    <Button variant="link" className="p-0 h-auto font-medium text-sm text-green-600 hover:text-green-700 group" onClick={() => router.push('/shipment-history')}>
                      View delivery history <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
            
            <Card className="md:col-span-2 overflow-hidden border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-purple-500 to-indigo-400 top-0 rounded-t-xl"></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
                <CardDescription>Frequently used operations</CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <Button 
                    className="w-full justify-start font-medium transition-all duration-300 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-6 rounded-xl shadow-md hover:shadow-lg flex items-center" 
                    onClick={() => {
                      window.location.href = "/book-shipment";
                    }}
                  >
                    <PlusCircle className="mr-2 h-5 w-5" /> Book New Shipment
                  </Button>
                  <Button 
                    className="w-full justify-start font-medium transition-all duration-300 bg-gradient-to-r from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200 text-slate-800 border border-slate-200 py-6 rounded-xl shadow-sm hover:shadow flex items-center dark:from-slate-800 dark:to-slate-700 dark:text-slate-100 dark:border-slate-700" 
                    onClick={() => {
                      window.location.href = "/track-shipment";
                    }}
                  >
                    <TruckIcon className="mr-2 h-5 w-5" /> Track Shipment
                  </Button>
                  <Button 
                    className="w-full justify-start font-medium transition-all duration-300 bg-gradient-to-r from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200 text-slate-800 border border-slate-200 py-6 rounded-xl shadow-sm hover:shadow flex items-center dark:from-slate-800 dark:to-slate-700 dark:text-slate-100 dark:border-slate-700" 
                    onClick={() => {
                      window.location.href = "/shipment-history";
                    }}
                  >
                    <HistoryIcon className="mr-2 h-5 w-5" /> Shipping History
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-8 md:grid-cols-3 mb-12">
            <div className="md:col-span-2">
              <Card className="h-full border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-xl font-semibold">Recent Shipments</CardTitle>
                  <CardDescription>Your last 5 shipments</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <RecentShipments />
                </CardContent>
              </Card>
            </div>
            <div>
              <Card className="h-full border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <CardTitle className="text-xl font-semibold flex items-center">
                    <ClockIcon className="mr-2 h-5 w-5 text-indigo-500" />
                    Upcoming Deliveries
                  </CardTitle>
                  <CardDescription>Expected in the next 48 hours</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Placeholder for upcoming deliveries */}
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                      <div className="text-sm font-medium">No upcoming deliveries</div>
                      <div className="text-xs text-muted-foreground mt-1">Check back later for updates</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mb-10">
            <Card className="border-none rounded-xl bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-xl font-semibold">Shipping Statistics</CardTitle>
                <CardDescription>Last 30 days performance</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ShippingStats />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
} 