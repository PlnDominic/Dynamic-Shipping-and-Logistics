"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { BarChart3, TrendingUp, Users, Truck, Package2, DollarSign, Calendar, Download } from "lucide-react"

// Chart.js components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { addDays, format, parseISO, subDays } from "date-fns"

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

// Shipment type definition
interface Shipment {
  id: string;
  created_at: string;
  status: string;
  price: string | number;
}

// User type definition
interface User {
  id: string;
  created_at: string;
}

// Progress stats interface
interface ProgressStats {
  totalShipments: number;
  pendingShipments: number;
  deliveredShipments: number;
  totalCustomers: number;
  newCustomers: number;
  totalRevenue: number;
}

// Define interface for analytics data items
interface AnalyticsDataItem {
  date: string;
  shipments_count: number;
  revenue: number;
}

// Define interface for chart data
interface ChartData {
  labels: string[];
  shipmentsData: number[];
  revenueData: number[];
  statusData: number[];
  customerData: number[];
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<"7days" | "30days" | "90days" | "365days">("30days")
  const [loading, setLoading] = useState<boolean>(true)
  const [stats, setStats] = useState<ProgressStats>({
    totalShipments: 0,
    pendingShipments: 0,
    deliveredShipments: 0,
    totalCustomers: 0,
    newCustomers: 0,
    totalRevenue: 0
  })
  
  // Use the ChartData interface
  const [chartData, setChartData] = useState<ChartData>({
    labels: [],
    shipmentsData: [],
    revenueData: [],
    statusData: [],
    customerData: []
  })

  const supabase = createClientComponentClient()
  
  // Helper function to normalize status values
  const normalizeStatus = (status: string | null | undefined): string => {
    if (!status) return "unknown";
    
    // Convert to lowercase and handle common variations
    const normalized = status.toLowerCase().trim();
    
    // Handle specific status mappings
    if (normalized === "in transit" || normalized === "intransit" || normalized === "in_transit") {
      return "in_transit";
    }
    
    if (normalized === "pending" || normalized === "created" || normalized === "new") {
      return "pending";
    }
    
    if (normalized === "processing" || normalized === "prepared" || normalized === "preparing") {
      return "processing";
    }
    
    if (normalized === "delivered" || normalized === "complete" || normalized === "completed") {
      return "delivered";
    }
    
    if (normalized === "cancelled" || normalized === "canceled" || normalized === "rejected") {
      return "cancelled";
    }
    
    return normalized;
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      // Calculate date range
      const endDate = new Date()
      let startDate: Date
      
      switch (timeRange) {
        case "7days":
          startDate = subDays(endDate, 7)
          break
        case "30days":
          startDate = subDays(endDate, 30)
          break
        case "90days":
          startDate = subDays(endDate, 90)
          break
        case "365days":
          startDate = subDays(endDate, 365)
          break
        default:
          startDate = subDays(endDate, 30)
      }
      
      // Format dates for database query
      const startDateStr = format(startDate, "yyyy-MM-dd")
      const endDateStr = format(endDate, "yyyy-MM-dd")
      
      // Fetch shipments data
      const { data: fetchedShipments, error: shipmentsError } = await supabase
        .from("shipments")
        .select("id, created_at, status, price")
        .gte("created_at", startDateStr)
        .lte("created_at", endDateStr)
        .order("created_at", { ascending: true })
      
      if (shipmentsError) throw shipmentsError
      
      // Fetch customer data
      const { data: fetchedCustomers, error: customersError } = await supabase
        .from("profiles")
        .select("id, created_at")
        .gte("created_at", startDateStr)
        .lte("created_at", endDateStr)
        .order("created_at", { ascending: true })
      
      if (customersError) throw customersError
      
      // Ensure we have data arrays (even if empty)
      const shipments = fetchedShipments || []
      const customers = fetchedCustomers || []
      
      // Calculate total stats
      const totalShipments = shipments.length
      const totalRevenue = shipments.reduce((sum, shipment) => sum + (parseFloat(shipment.price as string) || 0), 0)
      
      // Use normalized status comparisons consistently
      const deliveredShipments = shipments.filter(shipment => 
        normalizeStatus(shipment.status) === "delivered").length
      
      const pendingShipments = shipments.filter(shipment => 
        ["pending", "processing", "in_transit"].includes(normalizeStatus(shipment.status))).length
      
      const totalCustomers = await supabase.from("profiles").select("id", { count: 'exact' }).then(res => res.count || 0)
      const newCustomers = customers.length
      
      setStats({
        totalShipments,
        totalRevenue,
        totalCustomers,
        newCustomers,
        deliveredShipments,
        pendingShipments,
      })
      
      // Process data for charts
      // Group by date and calculate daily metrics
      const dailyData: AnalyticsDataItem[] = []
      
      // Helper function to group array by key
      const groupBy = <T, K extends keyof any>(array: T[], getKey: (item: T) => K) => {
        return array.reduce((result, item) => {
          const key = getKey(item)
          if (!result[key]) {
            result[key] = []
          }
          result[key].push(item)
          return result
        }, {} as Record<K, T[]>)
      }
      
      // Group shipments by date
      const shipmentsByDate = groupBy(shipments as Shipment[], (shipment) => {
        // Parse the date from the ISO string and format it
        const date = parseISO(shipment.created_at)
        return format(date, "yyyy-MM-dd")
      })
      
      // Group customers by date
      const customersByDate = groupBy(customers as User[], (customer) => {
        const date = parseISO(customer.created_at)
        return format(date, "yyyy-MM-dd")
      })
      
      // Create a date range array
      const dateRange: Date[] = []
      let currentDate = startDate
      while (currentDate <= endDate) {
        dateRange.push(currentDate)
        currentDate = addDays(currentDate, 1)
      }
      
      // Generate analytics data for each day
      dateRange.forEach(date => {
        const dateStr = format(date, "yyyy-MM-dd")
        const dayShipments = shipmentsByDate[dateStr] || []
        
        dailyData.push({
          date: dateStr,
          shipments_count: dayShipments.length,
          revenue: dayShipments.reduce((sum, shipment) => sum + (parseFloat(shipment.price as string) || 0), 0)
        })
      })
      
      // Based on time range, aggregate data differently
      let chartLabels: string[] = []
      let chartShipmentsCount: number[] = []
      let chartRevenueData: number[] = []
      
      if (timeRange === "7days" || timeRange === "30days") {
        // For shorter time ranges, show daily data
        chartLabels = dailyData.map(item => {
          const date = parseISO(item.date)
          return format(date, "MMM d")
        })
        chartShipmentsCount = dailyData.map(item => item.shipments_count)
        chartRevenueData = dailyData.map(item => item.revenue)
      } else if (timeRange === "90days") {
        // For 90 days, aggregate by week
        const weeklyData = aggregateByWeek(dailyData)
        chartLabels = weeklyData.labels
        chartShipmentsCount = weeklyData.shipments
        chartRevenueData = weeklyData.revenue
      } else {
        // For 365 days, aggregate by month
        const monthlyData = aggregateByMonth(dailyData)
        chartLabels = monthlyData.labels
        chartShipmentsCount = monthlyData.shipments
        chartRevenueData = monthlyData.revenue
      }
      
      // Calculate shipment status distribution for pie chart
      const statusCounts = {
        Pending: shipments.filter(shipment => 
          normalizeStatus(shipment.status) === "pending").length,
        Processing: shipments.filter(shipment => 
          normalizeStatus(shipment.status) === "processing").length,
        "In Transit": shipments.filter(shipment => 
          normalizeStatus(shipment.status) === "in_transit").length,
        Delivered: shipments.filter(shipment => 
          normalizeStatus(shipment.status) === "delivered").length,
        Cancelled: shipments.filter(shipment => 
          normalizeStatus(shipment.status) === "cancelled").length,
      }
      
      // Add debugging information
      console.log("Status counts:", statusCounts);
      console.log("Raw shipment statuses:", shipments.map(s => s.status));
      console.log("Normalized statuses:", shipments.map(s => normalizeStatus(s.status)));
      
      const statusDataFormatted = [
        statusCounts.Pending,
        statusCounts.Processing,
        statusCounts["In Transit"],
        statusCounts.Delivered,
        statusCounts.Cancelled,
      ]
      
      // Calculate customer acquisition per time unit
      let customerAcquisitionData: number[] = []
      
      if (timeRange === "7days" || timeRange === "30days") {
        // Daily
        customerAcquisitionData = dailyData.map(day => {
          const dayCustomers = customersByDate[day.date] || []
          return dayCustomers.length
        })
      } else if (timeRange === "90days") {
        // Weekly
        const weeklyCustomers: Record<string, number> = {}
        customers.forEach(customer => {
          const date = parseISO(customer.created_at)
          const weekNum = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000))
          const weekLabel = `Week ${weekNum}`
          
          if (!weeklyCustomers[weekLabel]) {
            weeklyCustomers[weekLabel] = 0
          }
          
          weeklyCustomers[weekLabel]++
        })
        
        chartLabels.forEach(label => {
          customerAcquisitionData.push(weeklyCustomers[label] || 0)
        })
      } else {
        // Monthly
        const monthlyCustomers: Record<string, number> = {}
        customers.forEach(customer => {
          const date = parseISO(customer.created_at)
          const monthLabel = format(date, "MMM yyyy")
          
          if (!monthlyCustomers[monthLabel]) {
            monthlyCustomers[monthLabel] = 0
          }
          
          monthlyCustomers[monthLabel]++
        })
        
        chartLabels.forEach(label => {
          customerAcquisitionData.push(monthlyCustomers[label] || 0)
        })
      }
      
      // Add debugging information for customer data
      console.log("Customer count:", customers.length);
      console.log("Customer acquisition data:", customerAcquisitionData);
      
      // Update chart data
      setChartData({
        labels: chartLabels,
        shipmentsData: chartShipmentsCount,
        revenueData: chartRevenueData,
        statusData: statusDataFormatted,
        customerData: customerAcquisitionData
      })
    } catch (error) {
      console.error("Error fetching analytics data:", error)
    } finally {
      setLoading(false)
    }
  }
  
  // Helper function to aggregate data by week
  const aggregateByWeek = (data: AnalyticsDataItem[]): { labels: string[], shipments: number[], revenue: number[] } => {
    const weeks: Record<string, { shipments: number; revenue: number }> = {}
    const labels: string[] = []
    const shipments: number[] = []
    const revenue: number[] = []
    
    data.forEach(item => {
      const date = new Date(item.date)
      const weekNum = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000))
      const weekLabel = `Week ${weekNum}`
      
      if (!weeks[weekLabel]) {
        weeks[weekLabel] = { shipments: 0, revenue: 0 }
        labels.push(weekLabel)
      }
      
      weeks[weekLabel].shipments += item.shipments_count || 0
      weeks[weekLabel].revenue += item.revenue || 0
    })
    
    labels.forEach(label => {
      shipments.push(weeks[label].shipments)
      revenue.push(weeks[label].revenue)
    })
    
    return { labels, shipments, revenue }
  }
  
  // Helper function to aggregate data by month
  const aggregateByMonth = (data: AnalyticsDataItem[]): { labels: string[], shipments: number[], revenue: number[] } => {
    const months: Record<string, { shipments: number; revenue: number }> = {}
    const labels: string[] = []
    const shipments: number[] = []
    const revenue: number[] = []
    
    data.forEach(item => {
      const date = new Date(item.date)
      const monthLabel = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      
      if (!months[monthLabel]) {
        months[monthLabel] = { shipments: 0, revenue: 0 }
        labels.push(monthLabel)
      }
      
      months[monthLabel].shipments += item.shipments_count || 0
      months[monthLabel].revenue += item.revenue || 0
    })
    
    labels.forEach(label => {
      shipments.push(months[label].shipments)
      revenue.push(months[label].revenue)
    })
    
    return { labels, shipments, revenue }
  }

  useEffect(() => {
    fetchData()
  }, [timeRange])

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Analytics</h1>
          <p className="text-muted-foreground">
            Track shipping performance and business metrics
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select
            value={timeRange}
            onValueChange={(value: "7days" | "30days" | "90days" | "365days") => setTimeRange(value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="365days">Last 365 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats overview cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-cyan-400 top-0 rounded-t-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Shipments</CardTitle>
            <div className="rounded-full p-2 bg-blue-100 dark:bg-blue-900/30">
              <Truck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalShipments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {timeRange === "7days"
                ? "Past 7 days"
                : timeRange === "30days"
                ? "Past 30 days"
                : timeRange === "90days"
                ? "Past 90 days"
                : "Past year"}
            </p>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-green-500 to-emerald-400 top-0 rounded-t-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Customers</CardTitle>
            <div className="rounded-full p-2 bg-green-100 dark:bg-green-900/30">
              <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.totalCustomers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.newCustomers} new customers
            </p>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-purple-500 to-indigo-400 top-0 rounded-t-xl"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed Shipments</CardTitle>
            <div className="rounded-full p-2 bg-purple-100 dark:bg-purple-900/30">
              <Package2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.deliveredShipments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.pendingShipments} shipments pending
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList className="bg-slate-50 dark:bg-slate-900 p-1 h-auto rounded-lg border border-slate-100 dark:border-slate-800 mb-4">
          <TabsTrigger value="overview" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Overview</TabsTrigger>
          <TabsTrigger value="shipments" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Shipments</TabsTrigger>
          <TabsTrigger value="customers" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Customers</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-400 top-0 rounded-t-xl"></div>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center">
                  <BarChart3 className="mr-2 h-5 w-5 text-blue-500" />
                  Shipments Over Time
                </CardTitle>
                <CardDescription>
                  Total number of shipments over the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {loading ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  ) : (
                    <Bar 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top' as const,
                          },
                        },
                      }} 
                      data={{
                        labels: chartData.labels,
                        datasets: [
                          {
                            label: "Shipments",
                            data: chartData.shipmentsData,
                            borderColor: "rgb(99, 102, 241)",
                            backgroundColor: "rgba(99, 102, 241, 0.5)",
                          },
                        ],
                      }} 
                    />
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-purple-500 to-indigo-400 top-0 rounded-t-xl"></div>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-purple-500" />
                  Shipment Status Distribution
                </CardTitle>
                <CardDescription>
                  Current distribution of shipment statuses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {loading ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  ) : chartData.statusData.every(val => val === 0) ? (
                    <div className="flex flex-col h-full items-center justify-center">
                      <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No status data available for this time period</p>
                    </div>
                  ) : (
                    <Doughnut 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'right' as const,
                          },
                        },
                      }} 
                      data={{
                        labels: ["Pending", "Processing", "In Transit", "Delivered", "Cancelled"],
                        datasets: [
                          {
                            label: "Status Distribution",
                            data: chartData.statusData,
                            backgroundColor: [
                              "rgba(234, 179, 8, 0.7)",
                              "rgba(59, 130, 246, 0.7)",
                              "rgba(168, 85, 247, 0.7)",
                              "rgba(34, 197, 94, 0.7)",
                              "rgba(239, 68, 68, 0.7)",
                            ],
                            borderColor: [
                              "rgb(234, 179, 8)",
                              "rgb(59, 130, 246)",
                              "rgb(168, 85, 247)",
                              "rgb(34, 197, 94)",
                              "rgb(239, 68, 68)",
                            ],
                            borderWidth: 1,
                          },
                        ],
                      }} 
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-purple-500 to-indigo-400 top-0 rounded-t-xl"></div>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center">
                  <Users className="mr-2 h-5 w-5 text-purple-500" />
                  Customer Acquisition
                </CardTitle>
                <CardDescription>
                  New customers over the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {loading ? (
                    <div className="flex h-full items-center justify-center">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                  ) : chartData.customerData.every(val => val === 0) ? (
                    <div className="flex flex-col h-full items-center justify-center">
                      <Users className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No customer data available for this time period</p>
                    </div>
                  ) : (
                    <Bar 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'top' as const,
                          },
                        },
                      }} 
                      data={{
                        labels: chartData.labels,
                        datasets: [
                          {
                            label: "New Customers",
                            data: chartData.customerData,
                            borderColor: "rgb(168, 85, 247)",
                            backgroundColor: "rgba(168, 85, 247, 0.5)",
                          },
                        ],
                      }} 
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="shipments" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Shipment Analytics</CardTitle>
              <CardDescription>
                Comprehensive analysis of shipment performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">Coming Soon</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Detailed shipment analytics are currently under development and will be available soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Analytics</CardTitle>
              <CardDescription>
                Detailed analysis of customer behavior and demographics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">Coming Soon</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Detailed customer analytics are currently under development and will be available soon.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
} 