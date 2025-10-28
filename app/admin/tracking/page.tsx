"use client"

import { useState, useEffect, useRef } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Truck, Package2, Search, MapPin, AlertTriangle, CheckCircle2 } from "lucide-react"
import { format } from "date-fns"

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

// Define schemas for form validation
const trackingNumberFormSchema = z.object({
  tracking_number: z.string().min(4, {
    message: "Tracking number must be at least 4 characters.",
  }),
})

const updateTrackingFormSchema = z.object({
  status: z.enum(["pending", "processing", "in_transit", "delivered", "cancelled"], {
    required_error: "Please select a status.",
  }),
  current_location: z.string().min(2, {
    message: "Location must be at least 2 characters.",
  }),
  estimated_delivery: z.string().optional(),
  notes: z.string().optional(),
})

export default function TrackingPage() {
  const [loading, setLoading] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [updateSuccess, setUpdateSuccess] = useState(false)
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previousShipmentIdRef = useRef<string | null>(null)

  // Create forms
  const searchForm = useForm<z.infer<typeof trackingNumberFormSchema>>({
    resolver: zodResolver(trackingNumberFormSchema),
    defaultValues: {
      tracking_number: "",
    },
  })

  const updateForm = useForm<z.infer<typeof updateTrackingFormSchema>>({
    resolver: zodResolver(updateTrackingFormSchema),
    defaultValues: {
      status: shipment?.status || "in_transit",
      current_location: shipment?.current_location || "",
      estimated_delivery: shipment?.estimated_delivery ? format(new Date(shipment.estimated_delivery), "yyyy-MM-dd") : "",
      notes: "",
    },
  })

  const watchedStatus = (updateForm.watch("status") as Shipment["status"] | undefined) ?? shipment?.status

  // Update form default values when shipment changes
  useEffect(() => {
    if (!shipment) return

    const isSameShipment = previousShipmentIdRef.current === shipment.id
    const currentValues = updateForm.getValues()

    // Use current_location or origin as fallback
    const defaultLocation = shipment.current_location || shipment.origin || ""

    updateForm.reset({
      status: shipment.status,
      current_location: isSameShipment ? currentValues.current_location : defaultLocation,
      estimated_delivery: shipment.estimated_delivery && isValidDate(shipment.estimated_delivery)
        ? format(new Date(shipment.estimated_delivery), "yyyy-MM-dd")
        : isSameShipment ? currentValues.estimated_delivery : "",
      notes: isSameShipment ? currentValues.notes : "",
    })

    previousShipmentIdRef.current = shipment.id
  }, [shipment, updateForm])

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current)
      }
    }
  }, [])

  // Helper function to validate date strings
  const isValidDate = (dateString: string | undefined): boolean => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  }

  // Format date with validation
  const formatDate = (dateString: string | undefined, formatString: string): string => {
    if (!dateString || !isValidDate(dateString)) return "N/A";
    return format(new Date(dateString), formatString);
  }

  const handleUpdateSuccess = (updated: Shipment) => {
    setShipment(updated)
    setUpdateSuccess(true)

    if (successTimeoutRef.current) {
      clearTimeout(successTimeoutRef.current)
    }

    successTimeoutRef.current = setTimeout(() => {
      setUpdateSuccess(false)
    }, 3000)
  }

  const sendUpdateRequest = async ({
    status,
    currentLocation,
    estimatedDelivery,
    notes,
  }: {
    status: Shipment["status"]
    currentLocation: string
    estimatedDelivery?: string | null
    notes?: string | null
  }) => {
    if (!shipment) {
      throw new Error("No shipment selected")
    }

    const response = await fetch("/api/admin/update-tracking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        trackingNumber: shipment.tracking_number,
        status,
        currentLocation: currentLocation.trim(),
        estimatedDelivery: estimatedDelivery ?? null,
        notes: notes ?? null,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || "Failed to update shipment")
    }

    if (!result.shipment) {
      throw new Error("No shipment returned from update")
    }

    return result.shipment as Shipment
  }

  const handleStatusChange = async (
    newStatus: Shipment["status"],
    onChange: (value: string) => void
  ) => {
    const previousStatus = (updateForm.getValues("status") as Shipment["status"] | undefined) ?? shipment?.status ?? "pending"

    if (!shipment) {
      onChange(newStatus)
      updateForm.setValue("status", newStatus, { shouldDirty: true, shouldValidate: true })
      return
    }

    const rawLocation = updateForm.getValues("current_location")
    const trimmedLocation = rawLocation?.trim()
    const fallbackLocation = shipment.current_location?.trim()
    const originFallback = shipment.origin?.trim()
    
    // Use form location, then shipment current_location, then origin as fallback
    const locationToUse = trimmedLocation && trimmedLocation.length >= 2
      ? trimmedLocation
      : (fallbackLocation && fallbackLocation.length >= 2)
        ? fallbackLocation
        : originFallback

    if (!locationToUse || locationToUse.length < 2) {
      setError("Unable to update status: No location available. Please enter a current location.")
      onChange(previousStatus)
      updateForm.setValue("status", previousStatus, { shouldDirty: false })
      return
    }

    const existingEstimated = shipment.estimated_delivery && isValidDate(shipment.estimated_delivery)
      ? format(new Date(shipment.estimated_delivery), "yyyy-MM-dd")
      : null

    onChange(newStatus)
    updateForm.setValue("status", newStatus, { shouldDirty: true, shouldValidate: true })
    setStatusUpdating(true)
    setError(null)

    try {
      const updated = await sendUpdateRequest({
        status: newStatus,
        currentLocation: locationToUse,
        estimatedDelivery: existingEstimated,
        notes: null,
      })
      handleUpdateSuccess(updated)
    } catch (updateError) {
      console.error("Error updating status:", updateError)
      const message = updateError instanceof Error ? updateError.message : "Failed to update status"
      setError(message)
      onChange(previousStatus)
      updateForm.setValue("status", previousStatus, { shouldDirty: false })
    } finally {
      setStatusUpdating(false)
    }
  }

  // Search for shipment by tracking number
  const onSearch = async (values: z.infer<typeof trackingNumberFormSchema>) => {
    setSearchLoading(true)
    setError(null)
    setShipment(null)
    
    try {
      const response = await fetch(`/api/admin/shipments?trackingNumber=${encodeURIComponent(values.tracking_number)}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch shipment")
      }

      if (!result.shipment) {
        setError(`Shipment with tracking number "${values.tracking_number}" was not found. Please check the number and try again.`)
        return
      }
      
      setShipment(result.shipment as Shipment)
    } catch (error: any) {
      console.error("Error searching for shipment:", error)
      setError(error.message || "An error occurred while searching for the shipment")
    } finally {
      setSearchLoading(false)
    }
  }

  // Update shipment tracking
  const onUpdate = async (values: z.infer<typeof updateTrackingFormSchema>) => {
    if (!shipment) return
    
    setLoading(true)
    setError(null)
    setUpdateSuccess(false)
    
    try {
      const updated = await sendUpdateRequest({
        status: values.status,
        currentLocation: values.current_location.trim(),
        estimatedDelivery: values.estimated_delivery?.trim() ? values.estimated_delivery : null,
        notes: values.notes?.trim() ? values.notes : null,
      })

      handleUpdateSuccess(updated)
    } catch (error: any) {
      console.error("Error updating shipment:", error)
      setError(error.message || "An error occurred while updating the shipment")
    } finally {
      setLoading(false)
    }
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Pending</Badge>
      case 'processing':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Processing</Badge>
      case 'in_transit':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">In Transit</Badge>
      case 'delivered':
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Delivered</Badge>
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">Cancelled</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="flex flex-col">
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 mb-6">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Update Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Search for a shipment and update its tracking information
        </p>
      </div>

      <Tabs defaultValue="search" className="w-full">
        <TabsList className="mb-4 bg-slate-50 dark:bg-slate-900 p-1 h-auto rounded-lg border border-slate-100 dark:border-slate-800">
          <TabsTrigger value="search" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Search Shipment</TabsTrigger>
          {shipment && <TabsTrigger value="update" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Update Tracking</TabsTrigger>}
        </TabsList>

        <TabsContent value="search">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="overflow-hidden border-none rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
              <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-400 top-0 rounded-t-xl"></div>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center">
                  <Search className="mr-2 h-5 w-5 text-blue-500" />
                  Search by Tracking Number
                </CardTitle>
                <CardDescription>
                  Enter a tracking number to find a shipment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...searchForm}>
                  <form onSubmit={searchForm.handleSubmit(onSearch)} className="space-y-4">
                    <FormField
                      control={searchForm.control}
                      name="tracking_number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tracking Number</FormLabel>
                          <FormControl>
                            <div className="flex space-x-2">
                              <Input placeholder="e.g. TR-7845" {...field} />
                              <Button type="submit" disabled={searchLoading}>
                                {searchLoading ? (
                                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                ) : (
                                  <Search className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormDescription>
                            Enter a tracking number to search (try "TR-7845" or "TR-5632")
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

            {shipment && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Shipment Details</CardTitle>
                    {getStatusBadge(watchedStatus ?? shipment.status)}
                  </div>
                  <CardDescription>
                    Tracking # {shipment.tracking_number}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Customer</p>
                      <p>{shipment.customer_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Carrier</p>
                      <p>{shipment.carrier}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Route</p>
                    <div className="mt-1 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{shipment.origin}</p>
                      <span className="text-muted-foreground">→</span>
                      <p className="font-medium">{shipment.destination}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Location</p>
                    <p>{shipment.current_location || shipment.origin || "Unknown"}</p>
                  </div>

                  {shipment.estimated_delivery && isValidDate(shipment.estimated_delivery) && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Est. Delivery</p>
                      <p>{formatDate(shipment.estimated_delivery, "MMMM d, yyyy")}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div>
                      <p>Created</p>
                      <p>{formatDate(shipment.created_at, "MMM d, yyyy")}</p>
                    </div>
                    <div>
                      <p>Last Updated</p>
                      <p>{formatDate(shipment.updated_at, "MMM d, yyyy")}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      document.querySelectorAll('[role="tab"]')[1]?.dispatchEvent(
                        new MouseEvent('click', { bubbles: true })
                      );
                    }}
                  >
                    Update Tracking
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        </TabsContent>

        {shipment && (
          <TabsContent value="update">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Update Tracking Information</CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Tracking #:</span>
                    <Badge variant="outline" className="font-mono">
                      {shipment.tracking_number}
                    </Badge>
                  </div>
                </div>
                <CardDescription>
                  Update the status and location of this shipment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...updateForm}>
                  <form onSubmit={updateForm.handleSubmit(onUpdate)} className="space-y-6">
                    <FormField
                      control={updateForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Shipment Status</FormLabel>
                          <Select
                            onValueChange={(value) => handleStatusChange(value as Shipment["status"], field.onChange)}
                            value={field.value}
                            disabled={statusUpdating || loading}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="in_transit">In Transit</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          {statusUpdating && (
                            <p className="text-xs text-muted-foreground mt-2">Saving status...</p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={updateForm.control}
                      name="current_location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Location</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Chicago, IL" {...field} />
                          </FormControl>
                          <FormDescription>
                            Enter the current city and state/country of the shipment
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={updateForm.control}
                      name="estimated_delivery"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estimated Delivery Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormDescription>
                            Leave blank if not applicable or unknown
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={updateForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Update Notes (Internal)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Add any relevant notes about this update"
                              className="min-h-[100px]"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            These notes are for internal use only and won't be visible to customers
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex gap-4">
                      <Button type="submit" disabled={loading || statusUpdating}>
                        {loading ? (
                          <>
                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            Updating...
                          </>
                        ) : (
                          <>Update Tracking</>
                        )}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => updateForm.reset()}
                      >
                        Reset Form
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
              <CardFooter className="flex-col items-start">
                {updateSuccess && (
                  <Alert className="w-full bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>
                      Tracking information has been updated successfully!
                    </AlertDescription>
                  </Alert>
                )}
                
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
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
} 