"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarDateRangePicker } from "@/components/date-range-picker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CircleOff,
  DollarSign,
  Download,
  Package,
  PackageOpen,
  RefreshCw,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts"

// Define TypeScript interfaces for data
interface RevenueDataItem {
  name: string;
  total: number;
}

interface ShipmentDataItem {
  name: string;
  completed: number;
  pending: number;
  cancelled: number;
}

interface StatusDataItem {
  name: string;
  value: number;
  color: string;
}

interface ShipmentItem {
  id: string;
  customer: string;
  destination: string;
  status: "delivered" | "in_transit" | "processing" | "cancelled";
  amount: string;
  date: string;
}

// Dashboard mock data
const revenueData: RevenueDataItem[] = [
  { name: "Jan", total: 1240 },
  { name: "Feb", total: 1835 },
  { name: "Mar", total: 2943 },
  { name: "Apr", total: 3842 },
  { name: "May", total: 2789 },
  { name: "Jun", total: 4284 },
  { name: "Jul", total: 3573 },
  { name: "Aug", total: 4921 },
  { name: "Sep", total: 6329 },
  { name: "Oct", total: 5892 },
  { name: "Nov", total: 7023 },
  { name: "Dec", total: 8291 },
]

const shipmentsData: ShipmentDataItem[] = [
  { name: "Jan", completed: 420, pending: 120, cancelled: 30 },
  { name: "Feb", completed: 510, pending: 145, cancelled: 25 },
  { name: "Mar", completed: 620, pending: 160, cancelled: 40 },
  { name: "Apr", completed: 780, pending: 190, cancelled: 35 },
  { name: "May", completed: 650, pending: 170, cancelled: 28 },
  { name: "Jun", completed: 890, pending: 210, cancelled: 42 },
]

const statusData: StatusDataItem[] = [
  { name: "Delivered", value: 68, color: "#10b981" },
  { name: "In Transit", value: 18, color: "#3b82f6" },
  { name: "Processing", value: 9, color: "#f59e0b" },
  { name: "Cancelled", value: 5, color: "#ef4444" },
]

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"]

const recentShipments: ShipmentItem[] = [
  {
    id: "SHP-1023",
    customer: "John Anderson",
    destination: "New York, USA",
    status: "delivered",
    amount: "$238.50",
    date: "2 hours ago",
  },
  {
    id: "SHP-1022",
    customer: "Sarah Miller",
    destination: "London, UK",
    status: "in_transit",
    amount: "$548.75",
    date: "5 hours ago",
  },
  {
    id: "SHP-1021",
    customer: "David Chen",
    destination: "Toronto, Canada",
    status: "processing",
    amount: "$124.30",
    date: "6 hours ago",
  },
  {
    id: "SHP-1020",
    customer: "Lisa Brown",
    destination: "Sydney, Australia",
    status: "processing",
    amount: "$482.90",
    date: "8 hours ago",
  },
  {
    id: "SHP-1019",
    customer: "Michael Johnson",
    destination: "Paris, France",
    status: "cancelled",
    amount: "$329.15",
    date: "10 hours ago",
  },
]

export default function DashboardPage() {
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex-1 space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Overview of your shipping operations and performance metrics
          </p>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0">
          <CalendarDateRangePicker />
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Download Report
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Shipments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Shipments
                </CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "2,834"}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3" />
                    14.8%
                  </span> from last month
                </p>
              </CardContent>
            </Card>
            
            {/* Active Shipments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Shipments
                </CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "492"}
                </div>
                <div className="text-xs text-muted-foreground">
                  <span className="text-amber-500 font-medium">62 awaiting pickup</span>
                </div>
              </CardContent>
            </Card>
            
            {/* Total Customers */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Customers
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "1,248"}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3" />
                    8.2%
                  </span> from last month
                </p>
              </CardContent>
            </Card>
            
            {/* Total Revenue */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Revenue
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "$54,249.32"}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="text-green-500 flex items-center">
                    <ArrowUpRight className="h-3 w-3" />
                    12.6%
                  </span> from last month
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Charts Row */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Revenue Trend */}
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
                <CardDescription>Monthly revenue over the last year</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="h-[250px] flex items-center justify-center">
                    <Skeleton className="h-[200px] w-full" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={revenueData}>
                      <XAxis 
                        dataKey="name" 
                        tickLine={false}
                        axisLine={false}
                        fontSize={12}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value}`}
                        fontSize={12}
                      />
                      <Tooltip
                        formatter={(value: number) => [`$${value}`, 'Revenue']}
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}
                      />
                      <CartesianGrid stroke="#f5f5f5" vertical={false} />
                      <Bar 
                        dataKey="total" 
                        fill="#3b82f6" 
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40} 
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            {/* Shipment Status */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Shipment Status</CardTitle>
                <CardDescription>Current distribution of shipments</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="h-[250px] flex items-center justify-center">
                    <Skeleton className="h-[200px] w-full" />
                  </div>
                ) : (
                  <div className="h-[250px] flex flex-col">
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value) => [`${value}%`, 'Percentage']}
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 mt-2">
                      {statusData.map((status, index) => (
                        <div key={index} className="flex items-center gap-1">
                          <div 
                            className="h-3 w-3 rounded-full" 
                            style={{ backgroundColor: status.color }}
                          />
                          <span className="text-xs">{status.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Shipments Chart and Recent Activity */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Shipments Over Time */}
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Shipments Overview</CardTitle>
                <CardDescription>Completed, pending and cancelled shipments</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="h-[250px] flex items-center justify-center">
                    <Skeleton className="h-[200px] w-full" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={shipmentsData}>
                      <CartesianGrid stroke="#f5f5f5" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="completed" 
                        stroke="#10b981" 
                        activeDot={{ r: 8 }} 
                        strokeWidth={2} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="pending" 
                        stroke="#f59e0b" 
                        activeDot={{ r: 8 }} 
                        strokeWidth={2} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="cancelled" 
                        stroke="#ef4444" 
                        activeDot={{ r: 8 }} 
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            {/* Recent Shipments */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Recent Shipments</CardTitle>
                <CardDescription>Latest shipping activity</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-[250px]" />
                          <Skeleton className="h-4 w-[200px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentShipments.map((shipment) => (
                      <div key={shipment.id} className="flex items-center gap-4">
                        <div className="relative">
                          <Avatar>
                            <AvatarFallback>
                              {shipment.customer.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          {shipment.status === "delivered" && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 ring-2 ring-white" />
                          )}
                          {shipment.status === "in_transit" && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-blue-500 ring-2 ring-white" />
                          )}
                          {shipment.status === "processing" && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-white" />
                          )}
                          {shipment.status === "cancelled" && (
                            <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white" />
                          )}
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-none">{shipment.customer}</p>
                          <p className="text-sm text-muted-foreground flex items-center">
                            {shipment.id} • {shipment.destination}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge
                            className={
                              shipment.status === "delivered"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                : shipment.status === "in_transit"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                                : shipment.status === "processing"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                            }
                          >
                            {shipment.status === "delivered"
                              ? "Delivered"
                              : shipment.status === "in_transit"
                              ? "In Transit"
                              : shipment.status === "processing"
                              ? "Processing"
                              : "Cancelled"}
                          </Badge>
                          <span className="text-sm">{shipment.amount}</span>
                          <span className="text-xs text-muted-foreground">{shipment.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" size="sm" className="w-full">
                    View All Shipments
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Operational Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Delivery Success Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "98.6%"}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">+0.8%</span> from last quarter
                </p>
                <div className="mt-4 h-1 w-full bg-secondary">
                  <div className="h-1 w-[98.6%] bg-green-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Average Delivery Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "2.4 days"}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">-0.3 days</span> from last quarter
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <div className="h-1 w-full bg-secondary">
                    <div className="h-1 w-[80%] bg-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Delayed Shipments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "3.2%"}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-red-500">+0.5%</span> from last month
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-amber-500" />
                  <div className="h-1 w-full bg-secondary">
                    <div className="h-1 w-[3.2%] bg-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Cancellation Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? <Skeleton className="h-8 w-20" /> : "1.4%"}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-500">-0.2%</span> from last month
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <CircleOff className="h-4 w-4 text-red-500" />
                  <div className="h-1 w-full bg-secondary">
                    <div className="h-1 w-[1.4%] bg-red-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="analytics" className="h-[400px] flex items-center justify-center">
          <div className="text-center">
            <h3 className="text-lg font-medium">Advanced Analytics</h3>
            <p className="text-muted-foreground">Coming soon in the next update</p>
          </div>
        </TabsContent>
        
        <TabsContent value="reports" className="h-[400px] flex items-center justify-center">
          <div className="text-center">
            <h3 className="text-lg font-medium">Custom Reports</h3>
            <p className="text-muted-foreground">Coming soon in the next update</p>
          </div>
        </TabsContent>
        
        <TabsContent value="notifications" className="h-[400px] flex items-center justify-center">
          <div className="text-center">
            <h3 className="text-lg font-medium">Notification Center</h3>
            <p className="text-muted-foreground">Coming soon in the next update</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
} 