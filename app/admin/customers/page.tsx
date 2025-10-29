"use client"

import { useState, useEffect } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Plus, Search, Download, RefreshCw, UserX, ChevronLeft, ChevronRight, Mail, User, Edit, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { format } from "date-fns"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Define the customer data type
type Customer = {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  shipments_count: number
  status: "active" | "inactive"
  created_at: string
  avatar_url?: string
  company?: string
}

export default function CustomersPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<Customer[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false)
  const supabase = createClientComponentClient()

  // Customer action functions
  const viewCustomerDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    // Navigate to customer detail page
    window.open(`/admin/customers/${customer.id}`, '_blank');
  };
  
  const editCustomerDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    // Open edit modal functionality would be implemented here
    toast.success(`Opening editor for ${customer.name}`);
    // In a real implementation, this would open a modal
  };
  
  const viewCustomerShipments = (customer: Customer) => {
    setSelectedCustomer(customer);
    // Navigate to shipments page filtered by this customer
    window.open(`/admin/shipments?customer=${customer.id}`, '_blank');
  };
  
  const sendEmailToCustomer = (customer: Customer) => {
    if (!customer.email || customer.email === 'N/A') {
      toast.error(`Cannot send email - no email address for ${customer.name}`);
      return;
    }
    
    setSelectedCustomer(customer);
    
    // Open default mail client with pre-filled details
    const subject = encodeURIComponent("Your Shipping Account");
    const body = encodeURIComponent(`Hello ${customer.name},\n\nThank you for choosing our shipping services.\n\nBest regards,\nThe Shipping Team`);
    window.open(`mailto:${customer.email}?subject=${subject}&body=${body}`, '_blank');
  };
  
  const deactivateCustomerAccount = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDeactivateModalOpen(true);
  };

  // Add this additional function to handle actual deactivation
  const handleDeactivateConfirm = async () => {
    if (!selectedCustomer) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/customers/${selectedCustomer.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'inactive',
        }),
      });

      if (response.ok) {
        // Update the customer in the local state
        setData(prev => prev.map(customer => 
          customer.id === selectedCustomer.id 
            ? { ...customer, status: 'inactive' } 
            : customer
        ));
        
        // Close the modal
        setIsDeactivateModalOpen(false);
        
        // Show success message
        toast.success("Customer account deactivated successfully");
      } else {
        // Show error message
        toast.error("Failed to deactivate customer account");
      }
    } catch (error) {
      console.error('Error deactivating customer:', error);
      toast.error("An error occurred while deactivating the customer account");
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    try {
      if (data.length === 0) {
        toast.error("No data to export");
        return;
      }

      // Create CSV content
      const csvContent = generateCSV(data);
      
      // Create a blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'customers.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Export successful");
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error("Failed to export data. Please try again.");
    }
  };

  // Generate CSV from data
  const generateCSV = (data: Customer[]) => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Status', 'Created At'];
    const rows = data.map(customer => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone || '',
      customer.company || '',
      customer.status,
      new Date(customer.created_at).toLocaleDateString()
    ]);
    
    return [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
  };

  // Define table columns
  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={row.original.avatar_url} alt={row.getValue("name")} />
            <AvatarFallback>{(row.getValue("name") as string).substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{row.getValue("name")}</div>
            <div className="text-xs text-muted-foreground">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => {
        const phoneValue = row.getValue("phone") as string;
        return <div>{phoneValue && phoneValue !== 'N/A' ? phoneValue : 'Not Available'}</div>;
      },
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate" title={`${row.getValue("address")}, ${row.original.city}, ${row.original.country}`}>
          {row.getValue("address")}, {row.original.city}, {row.original.country}
        </div>
      ),
    },
    {
      accessorKey: "shipments_count",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Shipments
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("shipments_count")}</div>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return status === "active" 
          ? <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>
          : <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">Inactive</Badge>
      },
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Customer Since
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const formattedDate = format(new Date(row.getValue("created_at")), "MMM dd, yyyy")
        return <div>{formattedDate}</div>
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const customer = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => viewCustomerDetails(customer)}>
                <User className="mr-2 h-4 w-4" />
                View customer
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editCustomerDetails(customer)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => viewCustomerShipments(customer)}>
                <Package className="mr-2 h-4 w-4" />
                View shipments
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => sendEmailToCustomer(customer)}>
                <Mail className="mr-2 h-4 w-4" />
                Send email
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-600 focus:text-red-600" 
                onClick={() => deactivateCustomerAccount(customer)}
              >
                <UserX className="mr-2 h-4 w-4" />
                Deactivate account
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  // Fetch customers data
  const fetchCustomers = async () => {
    try {
      setLoading(true)
      
      console.log("Fetching customer data from shipments and profiles...")
      
      // First, fetch customer data from shipments (senders)
      const { data: shipmentData, error: shipmentError } = await supabase
        .from('shipments')
        .select(`
          id,
          sender_name,
          sender_phone,
          user_id,
          origin,
          destination,
          price,
          created_at
        `)
        .order('created_at', { ascending: false })
      
      if (shipmentError) {
        console.error("Error fetching shipments:", shipmentError)
      }
      
      console.log(`Found ${shipmentData?.length || 0} shipments`, shipmentData)
      
      // Process shipment data to extract unique customers
      const shipmentCustomers = new Map()
      
      if (shipmentData && shipmentData.length > 0) {
        shipmentData.forEach(shipment => {
          if (!shipment.sender_name) return
          
          // Use sender_name as the key to avoid duplicates
          if (!shipmentCustomers.has(shipment.sender_name)) {
            shipmentCustomers.set(shipment.sender_name, {
              id: shipment.user_id || `ship_${shipment.id}`,
              name: shipment.sender_name,
              email: 'N/A', // Default values
              phone: shipment.sender_phone || 'Not Available', // Use sender_phone from shipments table
              address: shipment.origin || 'N/A',
              city: '',
              country: '',
              shipments_count: 1,
              status: 'active' as 'active' | 'inactive', // Type assertion for status
              created_at: shipment.created_at
            })
          } else {
            // Update existing customer data
            const customer = shipmentCustomers.get(shipment.sender_name)
            customer.shipments_count += 1
          }
        })
      }
      
      console.log(`Extracted ${shipmentCustomers.size} unique customers from shipments`)
      
      // Also fetch profiles for customers who have accounts
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          id,
          first_name,
          last_name,
          email,
          phone,
          address,
          created_at
        `)
        .order('created_at', { ascending: false })
      
      if (profileError) {
        console.error("Error fetching profiles:", profileError)
      }
      
      console.log(`Found ${profileData?.length || 0} profiles`, profileData)
      
      // Process profile data
      const profileCustomers = []
      
      if (profileData && profileData.length > 0) {
        for (const profile of profileData) {
          console.log(`Processing profile: ${profile.id}, ${profile.first_name} ${profile.last_name}`)
          
          // Get shipment count
          const { count: shipmentCount, error: countError } = await supabase
            .from('shipments')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', profile.id)
          
          if (countError) console.error('Error fetching shipment count:', countError)
          
          // Get total spent
          const { data: shipments, error: spentError } = await supabase
            .from('shipments')
            .select('price')
            .eq('user_id', profile.id)
          
          if (spentError) console.error('Error fetching total spent:', spentError)
          
          const totalSpent = shipments?.reduce((sum, shipment) => sum + (parseFloat(shipment.price) || 0), 0) || 0
          
          // Extract address parts
          let city = '';
          let country = '';
          
          if (profile.address) {
            const addressParts = profile.address.split(',');
            if (addressParts.length >= 2) {
              city = addressParts[addressParts.length - 2]?.trim() || '';
              country = addressParts[addressParts.length - 1]?.trim() || '';
            }
          }
          
          // Construct full name from first and last name
          const name = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown';
          
          profileCustomers.push({
            id: profile.id,
            name: name,
            email: profile.email || 'N/A',
            phone: profile.phone || 'N/A',
            address: profile.address || 'N/A',
            city: city,
            country: country,
            shipments_count: shipmentCount || 0,
            total_spent: totalSpent,
            status: 'active', // Default status - modify as needed
            created_at: profile.created_at,
            avatar_url: undefined // Add avatar URL if available
          })
        }
      }
      
      console.log(`Processed ${profileCustomers.length} customers from profiles`)
      
      // Merge the two customer sources
      // Prioritize profile data but fill in phone numbers from shipments if missing
      let allCustomers = [...profileCustomers]
      
      // For each profile customer, check if we have phone data from shipments
      console.log('Merging phone data from shipments into profiles...');
      allCustomers = allCustomers.map(profileCustomer => {
        // Try to find matching shipment by user_id first
        if (profileCustomer.id && shipmentData) {
          const matchingShipment = shipmentData.find(s => s.user_id === profileCustomer.id && s.sender_phone);
          if (matchingShipment && matchingShipment.sender_phone) {
            console.log(`  ✓ ${profileCustomer.name}: Matched by user_id, phone = ${matchingShipment.sender_phone}`);
            profileCustomer.phone = matchingShipment.sender_phone;
          }
        }
        
        // If still no phone, try matching by name
        if ((!profileCustomer.phone || profileCustomer.phone === 'N/A') && shipmentCustomers.has(profileCustomer.name)) {
          const shipmentCustomer = shipmentCustomers.get(profileCustomer.name);
          if (shipmentCustomer.phone && shipmentCustomer.phone !== 'Not Available') {
            console.log(`  ✓ ${profileCustomer.name}: Matched by name, phone = ${shipmentCustomer.phone}`);
            profileCustomer.phone = shipmentCustomer.phone;
          }
        }
        
        if (!profileCustomer.phone || profileCustomer.phone === 'N/A') {
          console.log(`  ❌ ${profileCustomer.name}: No phone found`);
        }
        
        return profileCustomer;
      });
      
      // Add shipment customers that don't exist in profiles
      console.log('Adding shipment-only customers (no profiles)...');
      for (const [name, customer] of shipmentCustomers.entries()) {
        // Only add if a profile with the same name doesn't exist
        if (!profileCustomers.some(p => p.name.toLowerCase() === name.toLowerCase())) {
          console.log(`  ✓ Adding ${name} (phone: ${customer.phone})`);
          allCustomers.push(customer)
        } else {
          console.log(`  ⊗ Skipping ${name} (already in profiles)`);
        }
      }
      
      console.log(`\n✓ Combined total: ${allCustomers.length} customers`);
      console.log('Customers with phones:', allCustomers.filter(c => c.phone && c.phone !== 'N/A' && c.phone !== 'Not Available').length);
      
      // Cast the entire array to the Customer[] type to satisfy TypeScript
      setData(allCustomers as Customer[])
    } catch (error) {
      console.error('Error fetching customers:', error)
      setData([]) // Set empty data on error
    } finally {
      setLoading(false)
    }
  }

  // Initial data load
  useEffect(() => {
    fetchCustomers()
  }, [])

  // Create a table instance
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  })

  // Customer statistics
  const customerStats = {
    totalCustomers: data.length,
    activeCustomers: data.filter(c => c.status === 'active').length,
    totalShipments: data.reduce((sum, c) => sum + c.shipments_count, 0),
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Customers</h1>
        <p className="text-muted-foreground mt-2">Manage customer profiles and view customer statistics</p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-400 top-0 rounded-t-xl"></div>
          <div className="p-6">
            <h3 className="text-base font-medium text-muted-foreground mb-4">Total Customers</h3>
            <div className="flex items-center">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 mr-6">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-blue-600 dark:text-blue-400">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
                <span className="absolute h-full w-full rounded-full border-4 border-blue-500/20 animate-ping-slow"></span>
              </div>
              <div>
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                  {loading ? (
                    <div className="h-10 w-20 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    customerStats.totalCustomers.toLocaleString()
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Total registered users</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-green-500 to-emerald-400 top-0 rounded-t-xl"></div>
          <div className="p-6">
            <h3 className="text-base font-medium text-muted-foreground mb-4">Active Customers</h3>
            <div className="flex items-center">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 mr-6">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-green-600 dark:text-green-400">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <polyline points="16 11 18 13 22 9"></polyline>
            </svg>
                <span className="absolute h-full w-full rounded-full border-4 border-green-500/20 animate-ping-slow"></span>
              </div>
              <div>
                <div className="text-4xl font-bold text-green-600 dark:text-green-400">
                  {loading ? (
                    <div className="h-10 w-20 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    customerStats.activeCustomers.toLocaleString()
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{Math.round((customerStats.activeCustomers / customerStats.totalCustomers) * 100) || 0}% of all customers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:translate-y-[-4px]">
          <div className="absolute h-1.5 w-full bg-gradient-to-r from-amber-500 to-yellow-400 top-0 rounded-t-xl"></div>
          <div className="p-6">
            <h3 className="text-base font-medium text-muted-foreground mb-4">Total Shipments</h3>
            <div className="flex items-center">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/20 to-yellow-500/20 mr-6">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-amber-600 dark:text-amber-400">
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
            </svg>
                <span className="absolute h-full w-full rounded-full border-4 border-amber-500/20 animate-ping-slow"></span>
              </div>
              <div>
                <div className="text-4xl font-bold text-amber-600 dark:text-amber-400">
                  {loading ? (
                    <div className="h-10 w-20 animate-pulse rounded-md bg-muted"></div>
                  ) : (
                    customerStats.totalShipments.toLocaleString()
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Average {Math.round(customerStats.totalShipments / customerStats.totalCustomers || 0)} per customer</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white/90 backdrop-blur-sm dark:bg-slate-900/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-100 dark:border-slate-800">
        <div className="border-b border-slate-100 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Customer List</h2>
              <p className="text-muted-foreground text-sm">View and manage all your customers</p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                className="gap-2 transition-all duration-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                onClick={fetchCustomers}
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            <Button 
                size="sm" 
                className="gap-2 transition-all duration-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                onClick={handleExportCSV}
              >
                <Download className="h-4 w-4" />
                Export
            </Button>
            </div>
          </div>
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
              onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
              className="pl-10 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
            />
          </div>
        </div>
        <div className="p-0">
          {loading ? (
            <div className="p-4 space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div>
              <div className="border-b border-slate-100 dark:border-slate-800">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow 
                        key={headerGroup.id}
                        className="bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id}>
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                          className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                          <div className="flex flex-col items-center justify-center py-8">
                            <div className="bg-slate-100 dark:bg-slate-800 rounded-full p-3 mb-4">
                              <UserX className="h-6 w-6 text-slate-400" />
                            </div>
                            <p className="text-lg font-medium">No customers found</p>
                            <p className="text-sm text-muted-foreground">
                              Try adjusting your search or filters
                            </p>
                          </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <span>Rows per page</span>
                    <Select
                      value={table.getState().pagination.pageSize.toString()}
                      onValueChange={(value) => {
                        table.setPageSize(Number(value))
                      }}
                    >
                      <SelectTrigger className="h-8 w-[70px]">
                        <SelectValue placeholder={table.getState().pagination.pageSize} />
                      </SelectTrigger>
                      <SelectContent side="top">
                        {[10, 20, 30, 40, 50].map((pageSize) => (
                          <SelectItem key={pageSize} value={pageSize.toString()}>
                            {pageSize}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    Page {table.getState().pagination.pageIndex + 1} of{" "}
                    {table.getPageCount()}
                  </div>
                  <div>
                    {table.getFilteredRowModel().rows.length} total customers
                  </div>
        </div>
                <div className="flex items-center space-x-2">
          <Button
            variant="outline"
                    className="h-8 w-8 p-0 border-slate-200 dark:border-slate-700"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
                    <span className="sr-only">Go to previous page</span>
                    <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
                    className="h-8 w-8 p-0 border-slate-200 dark:border-slate-700"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
                    <span className="sr-only">Go to next page</span>
                    <ChevronRight className="h-4 w-4" />
          </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add the AlertDialog for deactivation confirmation */}
      {selectedCustomer && (
        <AlertDialog open={isDeactivateModalOpen} onOpenChange={setIsDeactivateModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deactivate Customer Account</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to deactivate {selectedCustomer.name}&apos;s account? 
                This action can be reversed later, but the customer will lose access to their account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeactivateConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Deactivate
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
} 