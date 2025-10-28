"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { ChevronLeft, MapPin, Package, Search, Truck, AlertTriangle } from "lucide-react"
import { format } from "date-fns"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import AuthGuard from "@/components/auth-guard"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Define the shipment type
type Shipment = {
  id: string
  tracking_number: string
  customer_name: string
  origin: string
  destination: string
  status: "pending" | "processing" | "in_transit" | "delivered" | "cancelled"
  carrier: string
  created_at: string
  updated_at: string
  current_location?: string
  estimated_delivery?: string
}

const trackingFormSchema = z.object({
  trackingNumber: z.string().min(5, "Tracking number must be at least 5 characters"),
})

export default function TrackShipmentPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const supabase = createClientComponentClient()
  
  const form = useForm<z.infer<typeof trackingFormSchema>>({
    resolver: zodResolver(trackingFormSchema),
    defaultValues: {
      trackingNumber: "",
    },
  })
  
  // Helper function to validate date strings
  const isValidDate = (dateString: string | undefined): boolean => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  }

  // Format date with validation
  const formatDate = (dateString: string | undefined, formatString: string): string => {
    if (!isValidDate(dateString)) return "N/A";
    return format(new Date(dateString), formatString);
  }
  
  async function onSubmit(values: z.infer<typeof trackingFormSchema>) {
    setLoading(true)
    setError(null)
    setShipment(null)
    
    try {
      // Normalize the tracking number for more reliable matching
      const normalizedInput = values.trackingNumber.trim().replace(/[-\s]/g, '').toUpperCase();
      
      // Fetch from Supabase
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .ilike('tracking_number', `%${normalizedInput}%`)
        .maybeSingle()
      
      if (error) throw error
      
      if (!data) {
        setError(`Shipment with tracking number "${values.trackingNumber}" was not found. Please check the number and try again.`)
        return
      }
      
      // Set the shipment data
      setShipment(data as Shipment)
    } catch (error: any) {
      console.error("Error searching for shipment:", error)
      setError(error.message || "An error occurred while searching for the shipment")
    } finally {
      setLoading(false)
    }
  }
  
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-500";
      case "in_transit":
        return "bg-amber-500";
      case "processing":
        return "bg-blue-500";
      case "pending":
        return "bg-yellow-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-slate-500";
    }
  }
  
  // Function to generate shipment history based on status and timestamps
  const generateShipmentHistory = (shipment: Shipment) => {
    const history = [];
    
    // Always add order created/processing entry
    history.push({
      status: "Processing",
      location: shipment.origin,
      timestamp: formatDate(shipment.created_at, "MMMM d, yyyy 'at' h:mm a"),
      details: "Shipment information received",
    });
    
    // If beyond processing status, add pickup entry
    if (["in_transit", "delivered"].includes(shipment.status)) {
      const pickupDate = new Date(shipment.created_at);
      pickupDate.setHours(pickupDate.getHours() + 8);
      
      history.push({
        status: "Picked Up",
        location: shipment.origin,
        timestamp: format(pickupDate, "MMMM d, yyyy 'at' h:mm a"),
        details: "Package picked up by carrier",
      });
      
      // If in transit, add current location
      if (shipment.current_location && shipment.current_location !== shipment.origin) {
        history.push({
          status: "In Transit",
          location: shipment.current_location,
          timestamp: formatDate(shipment.updated_at, "MMMM d, yyyy 'at' h:mm a"),
          details: "Package in transit to destination",
        });
      }
    }
    
    // If delivered, add delivery entry
    if (shipment.status === "delivered") {
      history.push({
        status: "Delivered",
        location: shipment.destination,
        timestamp: formatDate(shipment.updated_at, "MMMM d, yyyy 'at' h:mm a"),
        details: "Package delivered to recipient",
      });
    }
    
    return history;
  };
  
  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col">
        <DashboardNavbar />
        <div className="container max-w-5xl py-8 mx-auto px-4">
          <div className="mb-8">
            <button
              onClick={() => window.location.href = "/dashboard"}
              className="flex items-center text-muted-foreground hover:text-primary"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to Dashboard
            </button>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">Track Shipment</h1>
            <p className="mt-2 text-muted-foreground">
              Enter your tracking number to see the current status and location of your shipment.
            </p>
          </div>
          
          <div className="mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="mr-2 h-5 w-5" />
                  Track Your Shipment
                </CardTitle>
                <CardDescription>
                  Enter your tracking number to get real-time updates on your shipment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="trackingNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tracking Number</FormLabel>
                          <div className="flex space-x-2">
                            <FormControl>
                              <Input placeholder="e.g. TR-7845" {...field} />
                            </FormControl>
                            <Button type="submit" disabled={loading}>
                              {loading ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              ) : (
                                "Track"
                              )}
                            </Button>
                          </div>
                          <FormDescription>
                            Enter the tracking number provided in your shipping confirmation.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </CardContent>
              <CardFooter className="flex flex-col items-start">
                {error && (
                  <Alert variant="destructive" className="w-full">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                      {error}
                    </AlertDescription>
                  </Alert>
                )}
              </CardFooter>
            </Card>
          </div>
          
          {shipment && (
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Tracking Details</CardTitle>
                    <Badge className={`${getStatusColor(shipment.status)} text-white px-3 py-1 text-sm capitalize`}>
                      {shipment.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <CardDescription>
                    Tracking Number: {shipment.tracking_number}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Current Location</div>
                      <div className="font-medium">{shipment.current_location || shipment.origin}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Estimated Delivery</div>
                      <div className="font-medium">
                        {shipment.estimated_delivery ? formatDate(shipment.estimated_delivery, "MMMM d, yyyy") : "N/A"}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Last Updated</div>
                      <div className="font-medium">{formatDate(shipment.updated_at, "MMMM d, yyyy 'at' h:mm a")}</div>
                    </div>
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-2 pt-2">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">From</div>
                      <div className="font-medium">{shipment.origin}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">To</div>
                      <div className="font-medium">{shipment.destination}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Truck className="mr-2 h-5 w-5" />
                    Shipment Progress
                  </CardTitle>
                  <CardDescription>
                    Track the journey of your package
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative space-y-0">
                    {generateShipmentHistory(shipment).map((event, i) => (
                      <div key={i} className="flex pb-8 last:pb-0">
                        <div className="relative mr-4 flex items-start">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            {event.status.includes("Transit") ? (
                              <Truck className="h-5 w-5" />
                            ) : event.status.includes("Picked") ? (
                              <Package className="h-5 w-5" />
                            ) : event.status.includes("Delivered") ? (
                              <MapPin className="h-5 w-5" />
                            ) : (
                              <MapPin className="h-5 w-5" />
                            )}
                          </div>
                          {i < generateShipmentHistory(shipment).length - 1 && (
                            <div className="absolute left-4 top-[18px] bottom-0 w-[1px] bg-border" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <div className="font-medium">{event.status}</div>
                            <div className="text-sm text-muted-foreground">{event.timestamp}</div>
                          </div>
                          <div className="text-sm">{event.location}</div>
                          {event.details && <div className="mt-1 text-sm text-muted-foreground">{event.details}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <div className="rounded-md bg-muted p-4">
                <div className="flex items-center space-x-4">
                  <Truck className="h-6 w-6 text-primary" />
                  <div>
                    <h3 className="font-medium">Need assistance with your shipment?</h3>
                    <p className="text-sm text-muted-foreground">
                      Contact our customer support at support@dynamicshipping.com or call us at +233(0)248634650.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  )
} 