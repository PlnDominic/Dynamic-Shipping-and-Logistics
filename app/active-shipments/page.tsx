"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSupabaseAuth } from "@/lib/supabase-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { useToast } from "@/components/ui/use-toast"
import { Truck, Search, ArrowUpDown, Calendar, RefreshCw, Filter, Package } from "lucide-react"
import AuthGuard from "@/components/auth-guard"
import Link from "next/link"
import { format } from "date-fns"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Separator } from "@/components/ui/separator"
import supabase from "@/lib/supabase"

// Define the Shipment type
type Shipment = {
  id: string
  tracking_number: string
  origin_address: string
  destination_address: string
  status: string
  created_at: string
  estimated_delivery: string
  price: number
  carrier?: string
  weight?: number
  shipping_method?: string
}

export default function ActiveShipmentsPage() {
  const { user } = useSupabaseAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  
  // Fetch active shipments from Supabase
  useEffect(() => {
    async function fetchActiveShipments() {
      if (!user) return
      
      try {
        setLoading(true)
        
        // Get JWT token for authenticated API call
        const { data: { session } } = await supabase.auth.getSession()
        const accessToken = session?.access_token
        
        if (!accessToken) {
          throw new Error("No access token available")
        }
        
        // Use REST API to query active shipments (In Transit or Processing)
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/shipments?select=*&user_id=eq.${user.id}&status=in.(In Transit,Processing)&order=created_at.desc`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
              'Authorization': `Bearer ${accessToken}`,
              'Prefer': 'return=representation'
            }
          }
        )
        
        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`API error ${response.status}: ${errorText}`)
        }
        
        const data = await response.json()
        setShipments(data || [])
      } catch (error) {
        console.error("Error fetching active shipments:", error)
        toast({
          title: "Error",
          description: "Failed to load active shipments",
          variant: "destructive"
        })
        setShipments([])
      } finally {
        setLoading(false)
      }
    }
    
    fetchActiveShipments()
  }, [user, toast])
  
  // Filter shipments based on search query
  const filteredShipments = shipments
    .filter(shipment => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          shipment.tracking_number.toLowerCase().includes(query) ||
          shipment.origin_address?.toLowerCase().includes(query) ||
          shipment.destination_address?.toLowerCase().includes(query) ||
          shipment.carrier?.toLowerCase().includes(query)
        )
      }
      return true
    })
    .sort((a, b) => {
      // Apply date sorting
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
      
      return sortDirection === "desc" ? dateB - dateA : dateA - dateB
    })
  
  // Refresh shipments list
  const refreshShipments = () => {
    setLoading(true)
    const fetchData = async () => {
      if (!user) return
      
      try {
        // Get JWT token for authenticated API call
        const { data: { session } } = await supabase.auth.getSession()
        const accessToken = session?.access_token
        
        if (!accessToken) {
          throw new Error("No access token available")
        }
        
        // Use REST API to query active shipments (In Transit or Processing)
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/shipments?select=*&user_id=eq.${user.id}&status=in.(In Transit,Processing)&order=created_at.desc`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
              'Authorization': `Bearer ${accessToken}`,
              'Prefer': 'return=representation'
            }
          }
        )
        
        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(`API error ${response.status}: ${errorText}`)
        }
        
        const data = await response.json()
        setShipments(data || [])
        toast({
          title: "Refreshed",
          description: "Shipment list has been updated",
        })
      } catch (error) {
        console.error("Error refreshing shipments:", error)
        toast({
          title: "Error",
          description: "Failed to refresh shipments",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }
  
  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col">
        <DashboardNavbar />
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Active Shipments</h1>
              <p className="text-muted-foreground mt-1">
                View and manage your shipments currently in transit or processing
              </p>
            </div>
            <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={refreshShipments} disabled={loading}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
              <Button onClick={() => router.push('/book-shipment')}>
                <Package className="mr-2 h-4 w-4" />
                Book New Shipment
              </Button>
            </div>
          </div>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Shipments In Progress</CardTitle>
              <CardDescription>
                Track your packages that are currently in transit or being processed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                <div className="relative w-full sm:w-96">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by tracking ID, location..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSortDirection(sortDirection === "desc" ? "asc" : "desc")}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    Date {sortDirection === "desc" ? "Newest" : "Oldest"}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                </div>
              ) : filteredShipments.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                    <Truck className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium">No active shipments found</h3>
                  <p className="text-muted-foreground mt-1">
                    {searchQuery ? "Try a different search term or" : "You have no shipments in transit or processing."}
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => router.push('/book-shipment')}
                  >
                    Book a new shipment
                  </Button>
                </div>
              ) : (
                <div className="overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Tracking ID</TableHead>
                        <TableHead>Origin</TableHead>
                        <TableHead>Destination</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Shipping Method</TableHead>
                        <TableHead>Est. Delivery</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredShipments.map((shipment) => (
                        <TableRow key={shipment.id}>
                          <TableCell className="font-medium">{shipment.tracking_number}</TableCell>
                          <TableCell>{shipment.origin_address || "N/A"}</TableCell>
                          <TableCell>{shipment.destination_address || "N/A"}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={shipment.status === "In Transit" ? "default" : "secondary"}
                            >
                              {shipment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{shipment.shipping_method || "Standard"}</TableCell>
                          <TableCell>
                            {shipment.estimated_delivery 
                              ? format(new Date(shipment.estimated_delivery), 'MMM dd, yyyy')
                              : "Not available"}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button 
                                variant="outline" 
                                size="icon" 
                                asChild
                              >
                                <Link href={`/track-shipment?tracking=${shipment.tracking_number}`}>
                                  <Truck className="h-4 w-4" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              
              {filteredShipments.length > 0 && (
                <div className="mt-4 flex justify-center">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious href="#" />
                      </PaginationItem>
                      <PaginationItem>
                        <PaginationLink href="#" isActive>1</PaginationLink>
                      </PaginationItem>
                      <PaginationItem>
                        <PaginationNext href="#" />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
} 