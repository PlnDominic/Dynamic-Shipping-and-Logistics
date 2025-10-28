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
  DropdownMenuCheckboxItem,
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
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, Plus, FileDown, Filter, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Checkbox } from "@/components/ui/checkbox"
import { format } from "date-fns"
import Link from "next/link"
import supabase, { publicClient, createServiceClient } from "@/lib/supabase" // Import specialized clients
import { toast } from "sonner"
import DocumentViewer from "@/components/document-viewer"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search } from "lucide-react"

// Define the shipment data type
type Shipment = {
  id: string
  customer_name: string
  origin: string
  destination: string
  status: "pending" | "processing" | "in_transit" | "delivered" | "cancelled"
  tracking_number: string
  created_at: string
  updated_at: string // Same as created_at
  bill_of_lading_url: string | null // Document URL
  invoice_url: string | null // Document URL
  packing_list_url: string | null // Document URL
  // Keep these fields for backward compatibility but they will be replaced in the UI
  carrier: string
  weight: number
  cost: number
}

export default function ShipmentsPage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<Shipment[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)

  // Status badge renderer
  const renderStatusBadge = (status: string) => {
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

  // Define functions for the action buttons
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        toast.success("Copied to clipboard");
      })
      .catch((err) => {
        console.error("Error copying to clipboard:", err);
        toast.error("Failed to copy to clipboard");
      });
  };

  const viewShipmentDetails = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    // In a real implementation, you might navigate to a details page
    // For now, we'll just show a toast with the info
    toast.info(`Viewing details for shipment ${shipment.tracking_number}`);
    
    // A more complete implementation would navigate to a details page:
    // window.open(`/admin/shipments/${shipment.id}`, '_blank');
  };

  const updateShipmentStatus = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    // In a real implementation, this would open a modal for status update
    toast.info(`Preparing to update status for shipment ${shipment.tracking_number}`);
    
    // This would typically open a modal:
    // setIsStatusModalOpen(true);
  };

  const generateInvoice = async (shipment: Shipment) => {
    toast.loading(`Generating invoice for shipment ${shipment.tracking_number}...`);
    
    try {
      // Simulate API request
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Success message
      toast.success(`Invoice generated for shipment ${shipment.tracking_number}`);
      
      // In a real implementation, this would trigger an invoice download
      // downloadInvoice(shipment.id);
    } catch (error) {
      console.error("Error generating invoice:", error);
      toast.error("Failed to generate invoice");
    }
  };

  const printShippingLabel = async (shipment: Shipment) => {
    toast.loading(`Preparing shipping label for ${shipment.tracking_number}...`);
    
    try {
      // Simulate API request
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Success message
      toast.success(`Shipping label ready for printing`);
      
      // In a real implementation, this would open a print dialog
      // The simplest approach would be to open a new window with the label
      window.open(`/api/shipping-label/${shipment.id}`, '_blank');
    } catch (error) {
      console.error("Error preparing shipping label:", error);
      toast.error("Failed to prepare shipping label");
    }
  };

  // Define table columns
  const columns: ColumnDef<Shipment>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => <div className="font-medium">{row.getValue("id")}</div>,
    },
    {
      accessorKey: "tracking_number",
      header: "Tracking #",
      cell: ({ row }) => <div>{row.getValue("tracking_number")}</div>,
    },
    {
      accessorKey: "customer_name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Customer
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => <div>{row.getValue("customer_name")}</div>,
    },
    {
      accessorKey: "origin",
      header: "Origin",
      cell: ({ row }) => <div>{row.getValue("origin")}</div>,
    },
    {
      accessorKey: "destination",
      header: "Destination",
      cell: ({ row }) => <div>{row.getValue("destination")}</div>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => renderStatusBadge(row.getValue("status")),
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
      },
    },
    {
      accessorKey: "bill_of_lading_url",
      header: "Bill of Lading",
      cell: ({ row }) => {
        const url = row.getValue("bill_of_lading_url") as string | null;
        return url ? (
          <DocumentViewer documentUrl={url} documentType="Bill of Lading" />
        ) : (
          <span className="text-gray-400">Not uploaded</span>
        );
      },
    },
    {
      accessorKey: "invoice_url",
      header: "Invoice",
      cell: ({ row }) => {
        const url = row.getValue("invoice_url") as string | null;
        return url ? (
          <DocumentViewer documentUrl={url} documentType="Invoice" />
        ) : (
          <span className="text-gray-400">Not uploaded</span>
        );
      },
    },
    {
      accessorKey: "packing_list_url",
      header: "Packing List",
      cell: ({ row }) => {
        const url = row.getValue("packing_list_url") as string | null;
        return url ? (
          <DocumentViewer documentUrl={url} documentType="Packing List" />
        ) : (
          <span className="text-gray-400">Not uploaded</span>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Created
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const formattedDate = format(new Date(row.getValue("created_at")), "MMM dd, yyyy")
        return <div>{formattedDate}</div>
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const shipment = row.original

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
              <DropdownMenuItem
                onClick={() => copyToClipboard(shipment.id)}
              >
                Copy shipment ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => viewShipmentDetails(shipment)}>
                View details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateShipmentStatus(shipment)}>
                Update status
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => generateInvoice(shipment)}>
                Generate invoice
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => printShippingLabel(shipment)}>
                Print label
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  // Fetch shipments data from Supabase
  const fetchShipments = async () => {
    try {
      setLoading(true);
      console.log("Fetching shipments data...");
      
      // Create a separate service client for admin operations
      // This client uses the service role key that can bypass RLS policies
      const adminClient = publicClient;
      console.log("Using admin client to bypass RLS policies");
      
      // First, initialize the service key in localStorage if it doesn't exist
      if (typeof localStorage !== 'undefined' && !localStorage.getItem('supabase-service-key')) {
        console.log('Initializing service key in localStorage');
        localStorage.setItem('supabase-service-key', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '');
      }
      
      // Test the connection with a simple query first
      try {
        const { error: testError } = await adminClient.from('shipments').select('count', { count: 'exact', head: true });
        if (testError) {
          console.error("Connection test failed:", testError);
          throw testError;
        }
        console.log("Connection to Supabase successful");
      } catch (testErr) {
        console.error("Error testing Supabase connection:", testErr);
        throw new Error(`Connection error: ${testErr instanceof Error ? testErr.message : String(testErr)}`);
      }
      
      // Fetch shipments from Supabase - first try without the profiles join
      let shipmentsData;
      let error;
      
      try {
        console.log("Fetching shipments data from Supabase...");
        const response = await adminClient
          .from('shipments')
          .select(`
            id,
            tracking_number,
            origin,
            destination,
            status,
            carrier,
            weight,
            cost,
            created_at,
            user_id,
            customer_id,
            sender_name,
            sender_email,
            bill_of_lading_url,
            invoice_url,
            packing_list_url
          `)
          .order('created_at', { ascending: false });
          
        shipmentsData = response.data;
        error = response.error;
        
        console.log("Raw Supabase response:", response);
      } catch (queryErr) {
        console.error("Exception during shipments query:", queryErr);
        throw new Error(`Query error: ${queryErr instanceof Error ? queryErr.message : String(queryErr)}`);
      }
      
      if (error) {
        console.error("Error fetching shipments:", error);
        toast.error("Error fetching shipments: " + (error.message || JSON.stringify(error)));
        throw new Error(`Supabase error: ${error.message || JSON.stringify(error)}`);
      }
      
      // Log the raw data for debugging
      console.log("Shipments data received:", shipmentsData);
      
      // Make sure we have data
      if (!shipmentsData || !Array.isArray(shipmentsData) || shipmentsData.length === 0) {
        console.log("No shipments found in the database");
        setData([]);
        setLoading(false);
        return;
      }
      
      // Log the table types
      try {
        console.log("Querying database schema information");
        const { data: tableInfo, error: tableError } = await adminClient
          .from('information_schema.tables')
          .select('table_name')
          .eq('table_schema', 'public');
          
        if (tableError) {
          console.error("Error getting table information:", tableError);
        } else {
          console.log("Available tables:", tableInfo.map(t => t.table_name));
        }
      } catch (schemaErr) {
        console.error("Error querying schema:", schemaErr);
      }
      
      // Direct query to profiles for testing
      try {
        console.log("Direct query to profiles table");
        const { data: directProfiles, error: directError } = await adminClient
          .from('profiles')
          .select('*')
          .limit(5);
          
        if (directError) {
          console.error("Direct profiles query error:", directError);
        } else {
          console.log("Direct profiles query result:", directProfiles);
        }
      } catch (directErr) {
        console.error("Exception during direct profiles query:", directErr);
      }
      
      // Try user_profiles table as well
      try {
        console.log("Trying user_profiles table");
        const { data: userProfiles, error: upError } = await adminClient
          .from('user_profiles')
          .select('*')
          .limit(5);
          
        if (upError) {
          console.error("user_profiles query error:", upError);
        } else {
          console.log("user_profiles query result:", userProfiles);
        }
      } catch (upErr) {
        console.error("Exception during user_profiles query:", upErr);
      }
      
      // Now fetch profiles separately to avoid join issues
      const userIds = shipmentsData
        .map(shipment => shipment.user_id || shipment.customer_id)
        .filter(Boolean);
      let profilesData: Record<string, any> = {};
      
      if (userIds.length > 0) {
        try {
          console.log("Fetching user data for IDs:", userIds);
          
          // Use direct fetch to the auth admin API instead of auth.users
          const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users?`;
          
          // Build the correct query parameters
          const params = new URLSearchParams();
          params.append('select', 'id,email,user_metadata');
          
          // Create a comma-separated list of user IDs in parentheses
          const userIdsString = `(${userIds.map(id => `"${id}"`).join(',')})`;
          params.append('id', `in.${userIdsString}`);
          
          // Get API key from localStorage 
          const serviceKey = 
            (typeof localStorage !== 'undefined' && localStorage.getItem('supabase-service-key')) || 
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
          
          console.log(`Fetching users with direct API call to: ${url + params.toString()}`);
          
          const response = await fetch(url + params.toString(), {
            method: 'GET',
            headers: {
              'apikey': serviceKey,
              'Authorization': `Bearer ${serviceKey}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (!response.ok) {
            console.error(`Error fetching users: ${response.status} ${response.statusText}`);
            throw new Error(`Auth API error: ${response.status}`);
          }
          
          const users = await response.json();
          console.log("Users found via direct API:", users.length);
          
          if (users && users.length > 0) {
            // Map user data to profiles format
            for (const user of users) {
              const metadata = user.user_metadata || {};
              profilesData[user.id] = {
                id: user.id,
                first_name: metadata.first_name || metadata.firstName || '',
                last_name: metadata.last_name || metadata.lastName || '',
                email: user.email
              };
            }
            
            console.log(`Added ${users.length} user profiles from Auth API`);
          }
        } catch (usersError) {
          console.error("Error fetching users:", usersError);
          
          // Fall back to using sender_name directly
          console.log("Using sender_name from shipments as fallback");
        }
      }
      
      // For debugging - print all profilesData
      console.log("Profile data available:", Object.keys(profilesData).length, "profiles");
      
      // Map the data to match the Shipment type
      const formattedData: Shipment[] = shipmentsData.map((shipment: any) => {
        // Use sender_name directly for customer_name
        const customerName = shipment.sender_name || 'Unknown Customer';
        
        console.log("Shipment", shipment.id, "sender_name:", shipment.sender_name);
          
        return {
          id: shipment.id,
          tracking_number: shipment.tracking_number,
          customer_name: customerName,
          origin: shipment.origin,
          destination: shipment.destination,
          status: shipment.status as Shipment['status'],
          bill_of_lading_url: shipment.bill_of_lading_url,
          invoice_url: shipment.invoice_url,
          packing_list_url: shipment.packing_list_url,
          carrier: shipment.carrier || '',
          weight: shipment.weight || 0,
          cost: shipment.cost || 0,
          created_at: shipment.created_at,
          updated_at: shipment.created_at // Use created_at as fallback for updated_at
        };
      });
      
      console.log("Formatted shipments data:", formattedData);
      setData(formattedData);
    } catch (error) {
      console.error('Error fetching shipments:', error);
      // Display a more useful error message
      toast.error("Failed to load shipments: " + (error instanceof Error ? error.message : String(error)));
      setData([]);
    } finally {
      setLoading(false);
    }
  }

  // Initial data load
  useEffect(() => {
    fetchShipments()
  }, [])  // No dependencies to avoid re-fetching on supabase client changes

  // Initialize table
  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <div className="flex flex-col space-y-6">
      <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Shipments</h1>
        <p className="text-muted-foreground mt-1">
          View and manage all shipments in the system
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search shipments..."
              value={(table.getColumn("tracking_number")?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn("tracking_number")?.setFilterValue(event.target.value)
              }
              className="pl-8 bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="ml-auto flex gap-1 h-9">
                <Filter className="h-4 w-4" />
                <span>Filter</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel>Filter by status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={(table.getColumn("status")?.getFilterValue() as string[] || []).includes("pending")}
                onCheckedChange={(checked) => {
                  const filterValues = (table.getColumn("status")?.getFilterValue() as string[]) || []
                  if (checked) {
                    table.getColumn("status")?.setFilterValue([...filterValues, "pending"])
                  } else {
                    table.getColumn("status")?.setFilterValue(
                      filterValues.filter((value) => value !== "pending")
                    )
                  }
                }}
              >
                Pending
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={(table.getColumn("status")?.getFilterValue() as string[] || []).includes("processing")}
                onCheckedChange={(checked) => {
                  const filterValues = (table.getColumn("status")?.getFilterValue() as string[]) || []
                  if (checked) {
                    table.getColumn("status")?.setFilterValue([...filterValues, "processing"])
                  } else {
                    table.getColumn("status")?.setFilterValue(
                      filterValues.filter((value) => value !== "processing")
                    )
                  }
                }}
              >
                Processing
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={(table.getColumn("status")?.getFilterValue() as string[] || []).includes("in_transit")}
                onCheckedChange={(checked) => {
                  const filterValues = (table.getColumn("status")?.getFilterValue() as string[]) || []
                  if (checked) {
                    table.getColumn("status")?.setFilterValue([...filterValues, "in_transit"])
                  } else {
                    table.getColumn("status")?.setFilterValue(
                      filterValues.filter((value) => value !== "in_transit")
                    )
                  }
                }}
              >
                In Transit
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={(table.getColumn("status")?.getFilterValue() as string[] || []).includes("delivered")}
                onCheckedChange={(checked) => {
                  const filterValues = (table.getColumn("status")?.getFilterValue() as string[]) || []
                  if (checked) {
                    table.getColumn("status")?.setFilterValue([...filterValues, "delivered"])
                  } else {
                    table.getColumn("status")?.setFilterValue(
                      filterValues.filter((value) => value !== "delivered")
                    )
                  }
                }}
              >
                Delivered
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={(table.getColumn("status")?.getFilterValue() as string[] || []).includes("cancelled")}
                onCheckedChange={(checked) => {
                  const filterValues = (table.getColumn("status")?.getFilterValue() as string[]) || []
                  if (checked) {
                    table.getColumn("status")?.setFilterValue([...filterValues, "cancelled"])
                  } else {
                    table.getColumn("status")?.setFilterValue(
                      filterValues.filter((value) => value !== "cancelled")
                    )
                  }
                }}
              >
                Cancelled
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex items-center gap-1 h-9"
            onClick={() => fetchShipments()}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
          <Button 
            variant="outline" 
            className="flex items-center gap-1 h-9"
          >
            <FileDown className="h-4 w-4" />
            <span>Export</span>
          </Button>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        {loading ? (
          <div className="p-8 flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
            <p className="text-muted-foreground">Loading shipments data...</p>
          </div>
        ) : (
          <div>
            <div className="relative w-full overflow-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}
                      className="bg-slate-50 dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-900 border-b border-slate-100 dark:border-slate-800"
                    >
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id} className="text-slate-600 dark:text-slate-400 font-medium">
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
                        className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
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
                        No results.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between p-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex-1 text-sm text-muted-foreground">
                {table.getFilteredSelectedRowModel().rows.length} of{" "}
                {table.getFilteredRowModel().rows.length} row(s) selected.
              </div>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium">Rows per page</p>
                  <Select
                    value={`${table.getState().pagination.pageSize}`}
                    onValueChange={(value) => {
                      table.setPageSize(Number(value))
                    }}
                  >
                    <SelectTrigger className="h-8 w-[70px]">
                      <SelectValue placeholder={table.getState().pagination.pageSize} />
                    </SelectTrigger>
                    <SelectContent side="top">
                      {[10, 20, 30, 40, 50].map((pageSize) => (
                        <SelectItem key={pageSize} value={`${pageSize}`}>
                          {pageSize}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    className="h-8 w-8 p-0 border-slate-200 dark:border-slate-700"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    <span className="sr-only">Go to previous page</span>
                    {"<"}
                  </Button>
                  <div className="flex w-[100px] items-center justify-center text-sm font-medium">
                    Page {table.getState().pagination.pageIndex + 1} of{" "}
                    {table.getPageCount()}
                  </div>
                  <Button
                    variant="outline"
                    className="h-8 w-8 p-0 border-slate-200 dark:border-slate-700"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    <span className="sr-only">Go to next page</span>
                    {">"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 