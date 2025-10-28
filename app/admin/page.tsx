"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Package2, Truck, Map, BarChart3, ShieldCheck, CheckCheck } from "lucide-react"
import { getAdminUser, AdminUser } from "@/lib/admin-auth"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { format } from 'date-fns'
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
// import { DatePickerWithRange } from "@/components/ui/date-range-picker"

// Define interfaces for dashboard statistics
interface DashboardStats {
  activeShipments: number;
  deliveriesToday: number;
  pendingConfirmations: number;
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const supabase = createClientComponentClient()
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [stats, setStats] = useState<DashboardStats>({
    activeShipments: 0,
    deliveriesToday: 0,
    pendingConfirmations: 0,
  })

  // Check admin authentication on page load
  useEffect(() => {
    console.log("Checking admin authentication");
    const admin = getAdminUser();
    console.log("Admin user from localStorage:", admin);
    
    if (!admin) {
      console.log("No admin user found, redirecting to login");
      router.push('/admin-login');
    } else {
      console.log("Admin authenticated:", admin.email, admin.role);
      setAdminUser(admin);
      fetchDashboardData();
    }
  }, [router])

  // Fetch live dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Get today's date in ISO format for filtering
      const today = new Date();
      const todayStr = format(today, 'yyyy-MM-dd');
      
      // 1. Get active shipments (anything not Delivered or Cancelled)
      const { count: activeShipmentsCount, error: activeShipmentsError } = await supabase
        .from('shipments')
        .select('*', { count: 'exact' })
        .filter('status', 'not.in', '(Delivered,Cancelled)');
      
      if (activeShipmentsError) throw activeShipmentsError;
      
      // 2. Get deliveries scheduled for today
      const { count: todayDeliveriesCount, error: todayDeliveriesError } = await supabase
        .from('shipments')
        .select('*', { count: 'exact' })
        .eq('delivery_date', todayStr);
      
      if (todayDeliveriesError) throw todayDeliveriesError;
      
      // 3. Count pending confirmations (delivered today but not confirmed)
      const { count: pendingConfirmations, error: pendingConfError } = await supabase
        .from('shipments')
        .select('*', { count: 'exact' })
        .eq('delivery_date', todayStr)
        .eq('status', 'In Transit')
        .eq('delivery_confirmed', false);
      
      if (pendingConfError) throw pendingConfError;
      
      // Update the stats
      setStats({
        activeShipments: activeShipmentsCount || 0,
        deliveriesToday: todayDeliveriesCount || 0,
        pendingConfirmations: pendingConfirmations || 0
      });
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Set up an interval to refresh data
  useEffect(() => {
    // Initial fetch
    if (adminUser) {
      fetchDashboardData();
    }
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      if (adminUser) {
        fetchDashboardData();
      }
    }, 30000);
    
    // Clean up on unmount
    return () => clearInterval(interval);
  }, [adminUser]);

  if (loading && !adminUser) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of your shipping operations</p>
      </div>

      {/* Date range picker & Refresh */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-white dark:bg-slate-950 p-4 rounded-lg border border-slate-100 dark:border-slate-800 shadow-sm">
        <div>
          <div className="font-semibold mb-1">Select Date Range</div>
          <div className="text-sm text-gray-500">Date range selection is not available</div>
        </div>
        <Button 
          size="sm" 
          onClick={fetchDashboardData}
          className="gap-2 transition-all duration-300 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Data
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-400 top-0"></div>
          <div className="p-6">
            <h3 className="text-base font-medium text-muted-foreground mb-4">Active Shipments</h3>
            <div className="flex items-center">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 mr-6">
                <Truck className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                <span className="absolute h-full w-full rounded-full border-4 border-blue-500/20 animate-ping-slow"></span>
              </div>
              <div>
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                  {loading ? (
                    <div className="h-10 w-20 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    stats.activeShipments.toLocaleString()
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Currently in transit</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-green-500 to-emerald-400 top-0"></div>
          <div className="p-6">
            <h3 className="text-base font-medium text-muted-foreground mb-4">Deliveries Today</h3>
            <div className="flex items-center">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 mr-6">
                <CheckCheck className="h-8 w-8 text-green-600 dark:text-green-400" />
                <span className="absolute h-full w-full rounded-full border-4 border-green-500/20 animate-ping-slow"></span>
              </div>
              <div>
                <div className="text-4xl font-bold text-green-600 dark:text-green-400">
                  {loading ? (
                    <div className="h-10 w-20 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    stats.deliveriesToday.toLocaleString()
                  )}
                </div>
                {stats.pendingConfirmations > 0 ? (
                  <div className="text-sm text-amber-500 font-medium">
                    {stats.pendingConfirmations} pending confirmation
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Scheduled for today</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Admin information */}
      <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800">
        <div className="absolute h-1.5 w-full bg-gradient-to-r from-purple-500 to-indigo-400 top-0"></div>
        <div className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 text-white font-bold text-lg">
              {adminUser?.name?.charAt(0) || 'A'}
            </div>
            <div>
              <h2 className="text-xl font-bold">Welcome, {adminUser?.name}</h2>
              <p className="text-muted-foreground">You are logged in as an {adminUser?.role}</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50 dark:bg-indigo-900/20 p-4 text-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-500" />
              <p className="text-indigo-900 dark:text-indigo-100">
                You have full access to the administrative functions of the shipping platform.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Section */}
      <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800">
        <div className="border-b border-slate-100 dark:border-slate-800 p-6">
          <h2 className="text-xl font-bold">Recent Activity</h2>
          <p className="text-muted-foreground text-sm">Latest updates from the shipping platform</p>
        </div>
        <div className="p-6">
          <div className="flex flex-col space-y-4">
            <p className="text-muted-foreground text-center py-8">Activity data will be displayed here</p>
          </div>
        </div>
      </div>
    </div>
  )
} 