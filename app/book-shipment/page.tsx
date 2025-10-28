"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  ArrowRight,
  Box,
  Calendar,
  ChevronLeft,
  Clock,
  CreditCard,
  Home,
  Info,
  MapPin,
  Package,
  Truck,
  Weight,
  Upload,
} from "lucide-react"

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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { DatePicker } from "@/components/ui/date-picker"
import { Separator } from "@/components/ui/separator"
import { DashboardNavbar } from "@/components/dashboard-navbar"
import { useToast } from "@/components/ui/use-toast"
import { useSupabaseAuth } from "@/lib/supabase-auth"
import { ShipmentService, Shipment } from "@/lib/db-service"
import { generateTrackingNumber } from "@/lib/utils"
import { useLocationData } from "@/lib/location-data"
import { ghanaCurrency, formatGhsCurrency } from "@/lib/ghana-data"
import { useRouter } from "next/navigation"
import supabase from "@/lib/supabase"

const formSchema = z.object({
  // Sender information
  senderName: z.string().min(2, "Name must be at least 2 characters"),
  senderEmail: z.string().email("Please enter a valid email"),
  senderPhone: z.string().min(10, "Please enter a valid phone number"),
  senderAddress: z.string().min(5, "Address must be at least 5 characters"),
  senderCity: z.string().min(2, "City is required"),
  senderRegion: z.string().min(2, "Region is required"),
  senderCountry: z.string().min(2, "Country is required"),
  
  // Recipient information
  recipientName: z.string().min(2, "Name must be at least 2 characters"),
  recipientEmail: z.string().email("Please enter a valid email"),
  recipientPhone: z.string().min(10, "Please enter a valid phone number"),
  recipientAddress: z.string().min(5, "Address must be at least 5 characters"),
  recipientCity: z.string().min(2, "City is required"),
  recipientRegion: z.string().min(2, "Region is required"),
  recipientCountry: z.string().min(2, "Country is required"),
  
  // Package details
  packageType: z.string().min(1, "Package type is required"),
  contents: z.string().min(2, "Please describe the package contents"),
  
  // Document uploads
  billOfLadingFile: z.any().optional(),
  invoiceFile: z.any().optional(),
  packingListFile: z.any().optional(),
  
  // Service options
  customsClearance: z.boolean().default(false),
  exportManagement: z.boolean().default(false),
  projectCargo: z.boolean().default(false),
  transportHaulage: z.boolean().default(false),
  
  // Shipping options
  serviceType: z.string().min(1, "Service type is required"),
  insurance: z.boolean().default(false),
  signatureRequired: z.boolean().default(false),
})

export default function BookShipmentPage() {
  const { toast } = useToast()
  const { user } = useSupabaseAuth()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [shippingRate, setShippingRate] = useState(0)
  const [servicesRate, setServicesRate] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Debug authentication state for troubleshooting
  useEffect(() => {
    console.log('Authentication state in book-shipment:', { user, isAuthenticated: !!user, userId: user?.id })
  }, [user])
  
  // Create storage bucket if it doesn't exist
  useEffect(() => {
    const createBucketIfNotExists = async () => {
      try {
        // Check if bucket exists
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        
        if (listError) {
          console.error("Error checking storage buckets:", listError);
          return;
        }
        
        const bucketExists = buckets.some(bucket => bucket.name === 'shipping-documents');
        
        if (!bucketExists) {
          const { data, error } = await supabase.storage.createBucket('shipping-documents', {
            public: true,
            fileSizeLimit: 10485760,
            allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png']
          });
          
          if (error) {
            console.error("Error creating storage bucket:", error);
          } else {
            console.log("Storage bucket created successfully with public access");
          }
        } else {
          // If bucket exists, update it to ensure public access is enabled
          try {
            const { data: updatedBucket, error: updateError } = await supabase.storage.updateBucket('shipping-documents', {
              public: true
            });
            
            if (updateError) {
              console.error("Error updating bucket settings:", updateError);
            } else {
              console.log("Updated bucket settings to ensure public access");
            }
          } catch (updateError) {
            console.error("Error updating bucket:", updateError);
          }
        }
      } catch (error) {
        console.error("Unexpected error creating bucket:", error);
      }
    };
    
    createBucketIfNotExists();
  }, []);
  
  // Sender location data
  const {
    countries: senderCountries,
    regions: senderRegions,
    cities: senderCities,
    selectedCountry: senderSelectedCountry,
    selectedRegion: senderSelectedRegion,
    selectedCity: senderSelectedCity,
    setSelectedCountry: setSenderSelectedCountry,
    setSelectedRegion: setSenderSelectedRegion,
    setSelectedCity: setSenderSelectedCity
  } = useLocationData('GH')

  // Recipient location data  
  const {
    countries: recipientCountries,
    regions: recipientRegions,
    cities: recipientCities,
    selectedCountry: recipientSelectedCountry,
    selectedRegion: recipientSelectedRegion,
    selectedCity: recipientSelectedCity,
    setSelectedCountry: setRecipientSelectedCountry,
    setSelectedRegion: setRecipientSelectedRegion,
    setSelectedCity: setRecipientSelectedCity
  } = useLocationData('GH')
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      senderName: "",
      senderEmail: "",
      senderPhone: "",
      senderAddress: "",
      senderCity: "",
      senderRegion: "",
      senderCountry: "Ghana",
      
      recipientName: "",
      recipientEmail: "",
      recipientPhone: "",
      recipientAddress: "",
      recipientCity: "",
      recipientRegion: "",
      recipientCountry: "Ghana",
      
      packageType: "",
      contents: "",
      
      customsClearance: false,
      exportManagement: false,
      projectCargo: false,
      transportHaulage: false,
      
      serviceType: "",
      insurance: false,
      signatureRequired: false,
    }
  })

  // Update form values when location selections change
  useEffect(() => {
    form.setValue('senderCountry', senderCountries.find(c => c.code === senderSelectedCountry)?.name || "Ghana");
  }, [senderSelectedCountry, form, senderCountries]);

  useEffect(() => {
    form.setValue('senderRegion', senderSelectedRegion);
  }, [senderSelectedRegion, form]);

  useEffect(() => {
    form.setValue('senderCity', senderSelectedCity);
  }, [senderSelectedCity, form]);

  useEffect(() => {
    form.setValue('recipientCountry', recipientCountries.find(c => c.code === recipientSelectedCountry)?.name || "Ghana");
  }, [recipientSelectedCountry, form, recipientCountries]);

  useEffect(() => {
    form.setValue('recipientRegion', recipientSelectedRegion);
  }, [recipientSelectedRegion, form]);

  useEffect(() => {
    form.setValue('recipientCity', recipientSelectedCity);
  }, [recipientSelectedCity, form]);
  
  const nextStep = () => {
    if (currentStep === 1) {
      form.trigger(['senderName', 'senderEmail', 'senderPhone', 'senderAddress', 'senderCity', 'senderRegion', 'senderCountry'])
      
      const senderErrors = [
        'senderName', 'senderEmail', 'senderPhone', 'senderAddress', 'senderCity', 'senderRegion', 'senderCountry'
      ].some(field => !!form.formState.errors[field as keyof z.infer<typeof formSchema>])
      
      if (!senderErrors) {
        setCurrentStep(2)
      }
    } else if (currentStep === 2) {
      form.trigger(['recipientName', 'recipientEmail', 'recipientPhone', 'recipientAddress', 'recipientCity', 'recipientRegion', 'recipientCountry'])
      
      const recipientErrors = [
        'recipientName', 'recipientEmail', 'recipientPhone', 'recipientAddress', 'recipientCity', 'recipientRegion', 'recipientCountry'
      ].some(field => !!form.formState.errors[field as keyof z.infer<typeof formSchema>])
      
      if (!recipientErrors) {
        setCurrentStep(3)
      }
    } else if (currentStep === 3) {
      form.trigger(['packageType', 'contents'])
      
      const packageErrors = [
        'packageType', 'contents'
      ].some(field => !!form.formState.errors[field as keyof z.infer<typeof formSchema>])
      
      if (!packageErrors) {
        setCurrentStep(4)
      }
    } else if (currentStep === 4) {
      calculateServicesRate()
      setCurrentStep(5)
    }
  }
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }
  
  const calculateServicesRate = () => {
    const formValues = form.getValues();
    let totalServiceCost = 0;
    
    if (formValues.customsClearance) totalServiceCost += 150; // GHS 150 for Customs Clearance
    if (formValues.exportManagement) totalServiceCost += 200; // GHS 200 for Export Management
    if (formValues.projectCargo) totalServiceCost += 300; // GHS 300 for Project Cargo
    if (formValues.transportHaulage) totalServiceCost += 250; // GHS 250 for Transport & Haulage
    
    setServicesRate(totalServiceCost);
    return totalServiceCost;
  }
  
  const calculateShippingRate = () => {
    try {
      // Get form values
      const values = form.getValues();
      
      // Base rate based on service type
      let baseRate = 0;
      switch (values.serviceType) {
        case 'standard':
          baseRate = 50;
          break;
        case 'express':
          baseRate = 100;
          break;
        case 'nextDay':
          baseRate = 150;
          break;
        default:
          baseRate = 50;
      }
      
      // Base rate + services rate
      const totalRate = baseRate + servicesRate;
      
      // Set the shipping rate
      setShippingRate(totalRate);
      return totalRate;
    } catch (error) {
      console.error("Error calculating shipping rate:", error);
      const fallbackRate = 50; // Fallback to a default rate if calculation fails
      setShippingRate(fallbackRate);
      return fallbackRate;
    }
  }
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    console.log("Form submission started", { values, user });
    setIsSubmitting(true);
    
    try {
      // Ensure we have an authenticated user
      if (!user || !user.id) {
        console.error("Authentication error: No user found");
        toast({
          title: "Authentication Error",
          description: "You must be logged in to book a shipment. Please sign in and try again.",
          variant: "destructive"
        });
        return;
      }
      
      console.log("User authenticated, proceeding with submission");
      
      // Calculate rates one more time to ensure accuracy
      calculateServicesRate();
      calculateShippingRate();
      
      // Generate a tracking number
      const trackingNumber = `GHE${Math.floor(100000 + Math.random() * 900000)}`;
      console.log("Generated tracking number:", trackingNumber);
      
      // Format addresses
      const originAddress = `${values.senderAddress}, ${values.senderCity}, ${values.senderRegion}, ${values.senderCountry}`;
      const destinationAddress = `${values.recipientAddress}, ${values.recipientCity}, ${values.recipientRegion}, ${values.recipientCountry}`;
      
      // Get selected service types
      const selectedServices = [];
      if (values.customsClearance) selectedServices.push("Customs Clearance");
      if (values.exportManagement) selectedServices.push("Export Management");
      if (values.projectCargo) selectedServices.push("Project Cargo");
      if (values.transportHaulage) selectedServices.push("Transport & Haulage");
      
      // Handle file uploads
      console.log("Starting file uploads", { 
        hasBillOfLading: !!values.billOfLadingFile,
        hasInvoice: !!values.invoiceFile,
        hasPackingList: !!values.packingListFile
      });
      
      const documentUrls: Record<string, string> = {};
      
      // Upload function for files
      const uploadFile = async (file: File, folderName: string) => {
        if (!file) return null;
        
        console.log(`Uploading ${folderName} file:`, { fileName: file.name, fileSize: file.size });
        
        try {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
          const filePath = `private/${user.id}/${folderName}/${fileName}`;
          
          console.log(`Generated file path: ${filePath}`);
          
          const { data, error } = await supabase.storage
            .from('shipping-documents')
            .upload(filePath, file);
          
          if (error) {
            console.error(`Storage upload error for ${folderName}:`, error);
            toast({
              title: `${folderName} Upload Error`,
              description: error.message || "Failed to upload file. Please try again.",
              variant: "destructive"
            });
            return null;
          }
          
          console.log(`${folderName} file uploaded successfully:`, data);
          
          const { data: urlData } = supabase.storage
            .from('shipping-documents')
            .getPublicUrl(filePath);
          
          console.log(`Generated public URL for ${folderName}:`, urlData?.publicUrl);
          return urlData.publicUrl;
        } catch (error) {
          console.error(`Unexpected error uploading ${folderName}:`, error);
          toast({
            title: "Upload Error",
            description: error instanceof Error ? error.message : "An unexpected error occurred during file upload",
            variant: "destructive"
          });
          return null;
        }
      };
      
      // Upload each file if provided
      if (values.billOfLadingFile) {
        const url = await uploadFile(values.billOfLadingFile, 'bill-of-lading');
        if (url) documentUrls.billOfLadingUrl = url;
      }
      
      if (values.invoiceFile) {
        const url = await uploadFile(values.invoiceFile, 'invoice');
        if (url) documentUrls.invoiceUrl = url;
      }
      
      if (values.packingListFile) {
        const url = await uploadFile(values.packingListFile, 'packing-list');
        if (url) documentUrls.packingListUrl = url;
      }
      
      // Log the document URLs
      console.log("Document URLs:", documentUrls);
      
      try {
        const shipmentData: Omit<Shipment, 'id' | 'created_at'> = {
          user_id: user.id,
          tracking_number: trackingNumber,
          status: 'pending' as const,
          origin: originAddress,
          destination: destinationAddress,
          weight: 0, // Default value since weight field has been removed
          dimensions: "0x0x0", // Default value since dimension fields have been removed
          shipping_method: values.serviceType,
          estimated_delivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Estimate delivery date as 7 days from now
          cost: shippingRate, // Direct Ghana Cedis price without conversion
          sender_name: values.senderName, // Store the sender's name
          sender_email: values.senderEmail, // Store the sender's email
          receiver_name: values.recipientName, // Store the recipient's name
          receiver_email: values.recipientEmail, // Store the recipient's email,
          // Add document URLs to the shipment data
          bill_of_lading_url: documentUrls.billOfLadingUrl || null,
          invoice_url: documentUrls.invoiceUrl || null,
          packing_list_url: documentUrls.packingListUrl || null,
        };
        
        console.log("Creating shipment with data:", JSON.stringify(shipmentData, null, 2));
        
        // Create the shipment in Supabase
        const result = await ShipmentService.create(shipmentData);
        
        console.log("Shipment created successfully:", result);
        
        toast({
          title: "Shipment Created",
          description: `Your shipment has been successfully booked. Tracking ID: ${trackingNumber}`,
        });
        
        // Reset form and redirect to dashboard
        form.reset();
        router.push('/dashboard');
      } catch (dbError) {
        console.error("Database error creating shipment:", dbError);
        
        toast({
          title: "Database Error",
          description: dbError instanceof Error ? dbError.message : "Failed to create shipment record in database",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error creating shipment:", error);
      
      // More detailed error handling
      const errorInfo = {
        message: error instanceof Error ? error.message : String(error),
        object: error
      };
      console.log("Detailed error info:", errorInfo);
      
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create shipment. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      {/* Script to initialize service key */}
      <script dangerouslySetInnerHTML={{
        __html: `
          // Store the anon key in localStorage for use by publicClient
          localStorage.setItem('supabase-service-key', '${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}');
          console.log('Initialized service key for anonymous operations');
        `
      }} />
      
      <DashboardNavbar />
      <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
        <div className="mb-8">
          <Link href="/dashboard" className="flex items-center text-muted-foreground hover:text-primary">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Book a Shipment</h1>
          <p className="mt-2 text-muted-foreground">
            Fill out the form below to book a new shipment. All fields marked with an asterisk (*) are required.
          </p>
        </div>
        
        <div className="mb-8">
          <div className="flex items-center justify-between space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                currentStep >= 1 ? "bg-primary text-primary-foreground" : "border-border"
              }`}>
                1
              </div>
              <span className={currentStep >= 1 ? "font-medium" : "text-muted-foreground"}>Sender</span>
            </div>
            <Separator className="flex-1" />
            <div className="flex items-center space-x-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                currentStep >= 2 ? "bg-primary text-primary-foreground" : "border-border"
              }`}>
                2
              </div>
              <span className={currentStep >= 2 ? "font-medium" : "text-muted-foreground"}>Recipient</span>
            </div>
            <Separator className="flex-1" />
            <div className="flex items-center space-x-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                currentStep >= 3 ? "bg-primary text-primary-foreground" : "border-border"
              }`}>
                3
              </div>
              <span className={currentStep >= 3 ? "font-medium" : "text-muted-foreground"}>Package</span>
            </div>
            <Separator className="flex-1" />
            <div className="flex items-center space-x-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                currentStep >= 4 ? "bg-primary text-primary-foreground" : "border-border"
              }`}>
                4
              </div>
              <span className={currentStep >= 4 ? "font-medium" : "text-muted-foreground"}>Services</span>
            </div>
            <Separator className="flex-1" />
            <div className="flex items-center space-x-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                currentStep >= 5 ? "bg-primary text-primary-foreground" : "border-border"
              }`}>
                5
              </div>
              <span className={currentStep >= 5 ? "font-medium" : "text-muted-foreground"}>Shipping Options</span>
            </div>
          </div>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Step 1: Sender Information */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Home className="mr-2 h-5 w-5" />
                    Sender Information
                  </CardTitle>
                  <CardDescription>
                    Enter the details of the person sending the package
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="senderName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name*</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="senderEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email*</FormLabel>
                          <FormControl>
                            <Input placeholder="john.doe@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="senderPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number*</FormLabel>
                        <FormControl>
                          <Input placeholder="0244123456" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="senderAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address*</FormLabel>
                        <FormControl>
                          <Input placeholder="123 High Street" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="senderCountry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country*</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              const countryCode = senderCountries.find(c => c.name === value)?.code || 'GH';
                              setSenderSelectedCountry(countryCode);
                              field.onChange(value);
                            }} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a country" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {senderCountries.map((country) => (
                                <SelectItem key={country.code} value={country.name}>
                                  {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="senderRegion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region/State*</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter region or state" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="senderCity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City*</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="button" onClick={nextStep} className="ml-auto">
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}
            
            {/* Step 2: Recipient Information */}
            {currentStep === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="mr-2 h-5 w-5" />
                    Recipient Information
                  </CardTitle>
                  <CardDescription>
                    Enter the details of the person receiving the package
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="recipientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name*</FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Smith" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="recipientEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email*</FormLabel>
                          <FormControl>
                            <Input placeholder="jane.smith@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="recipientPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number*</FormLabel>
                        <FormControl>
                          <Input placeholder="0207654321" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="recipientAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address*</FormLabel>
                        <FormControl>
                          <Input placeholder="456 Liberation Road" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="recipientCountry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country*</FormLabel>
                          <Select 
                            onValueChange={(value) => {
                              const countryCode = recipientCountries.find(c => c.name === value)?.code || 'GH';
                              setRecipientSelectedCountry(countryCode);
                              field.onChange(value);
                            }} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a country" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {recipientCountries.map((country) => (
                                <SelectItem key={country.code} value={country.name}>
                                  {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="recipientRegion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region/State*</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter region or state" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="recipientCity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City*</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}
            
            {/* Step 3: Package Details */}
            {currentStep === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Package className="mr-2 h-5 w-5" />
                    Package Details
                  </CardTitle>
                  <CardDescription>
                    Provide information about your package
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="packageType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Package Type*</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select package type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="box">Box</SelectItem>
                            <SelectItem value="envelope">Envelope</SelectItem>
                            <SelectItem value="tube">Tube</SelectItem>
                            <SelectItem value="pallet">Pallet</SelectItem>
                            <SelectItem value="customPackage">Custom Package</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contents"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Package Contents*</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the contents of your package" 
                            className="min-h-24"
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Please provide an accurate description of the items in your package.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-4">
                    <h4 className="text-md font-medium">Required Documents</h4>
                    <FormDescription>
                      Please upload the following documents for your shipment
                    </FormDescription>
                    
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                      <FormField
                        control={form.control}
                        name="billOfLadingFile"
                        render={({ field: { value, onChange, ...field } }) => (
                          <FormItem>
                            <FormLabel>Bill of Lading / Air Waybill</FormLabel>
                            <FormControl>
                              <div className="flex flex-col items-center space-y-2">
                                <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-muted-foreground/50 p-4 text-center hover:bg-muted/30">
                                  <Upload className="h-6 w-6 text-muted-foreground" />
                                  <span className="mt-2 text-sm text-muted-foreground">Upload document</span>
                                  <span className="text-xs text-muted-foreground/70">PDF, JPG, or PNG up to 5MB</span>
                                  <input
                                    {...field}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      onChange(file || undefined);
                                    }}
                                  />
                                </label>
                                {value && <p className="text-sm text-muted-foreground">{value.name}</p>}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="invoiceFile"
                        render={({ field: { value, onChange, ...field } }) => (
                          <FormItem>
                            <FormLabel>Invoice</FormLabel>
                            <FormControl>
                              <div className="flex flex-col items-center space-y-2">
                                <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-muted-foreground/50 p-4 text-center hover:bg-muted/30">
                                  <Upload className="h-6 w-6 text-muted-foreground" />
                                  <span className="mt-2 text-sm text-muted-foreground">Upload document</span>
                                  <span className="text-xs text-muted-foreground/70">PDF, JPG, or PNG up to 5MB</span>
                                  <input
                                    {...field}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      onChange(file || undefined);
                                    }}
                                  />
                                </label>
                                {value && <p className="text-sm text-muted-foreground">{value.name}</p>}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="packingListFile"
                        render={({ field: { value, onChange, ...field } }) => (
                          <FormItem>
                            <FormLabel>Packing List</FormLabel>
                            <FormControl>
                              <div className="flex flex-col items-center space-y-2">
                                <label className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-muted-foreground/50 p-4 text-center hover:bg-muted/30">
                                  <Upload className="h-6 w-6 text-muted-foreground" />
                                  <span className="mt-2 text-sm text-muted-foreground">Upload document</span>
                                  <span className="text-xs text-muted-foreground/70">PDF, JPG, or PNG up to 5MB</span>
                                  <input
                                    {...field}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      onChange(file || undefined);
                                    }}
                                  />
                                </label>
                                {value && <p className="text-sm text-muted-foreground">{value.name}</p>}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}
            
            {/* Step 4: Services Selection */}
            {currentStep === 4 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Truck className="mr-2 h-5 w-5" />
                    Additional Services
                  </CardTitle>
                  <CardDescription>
                    Select the additional services you require for your shipment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="customsClearance"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <div className="flex items-center">
                              <FormLabel className="font-medium">
                                <div className="flex items-center space-x-2">
                                  <Box className="h-4 w-4 text-primary" />
                                  <span>CUSTOMS CLEARANCE</span>
                                </div>
                              </FormLabel>
                            </div>
                            <FormDescription>
                              Handling of customs documentation and clearance processes
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="exportManagement"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <div className="flex items-center">
                              <FormLabel className="font-medium">
                                <div className="flex items-center space-x-2">
                                  <ArrowRight className="h-4 w-4 text-primary" />
                                  <span>EXPORT MANAGEMENT</span>
                                </div>
                              </FormLabel>
                            </div>
                            <FormDescription>
                              Complete management of export documents and compliance
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="projectCargo"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <div className="flex items-center">
                              <FormLabel className="font-medium">
                                <div className="flex items-center space-x-2">
                                  <Package className="h-4 w-4 text-primary" />
                                  <span>PROJECT CARGO</span>
                                </div>
                              </FormLabel>
                            </div>
                            <FormDescription>
                              Specialized handling for oversized or complex cargo
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="transportHaulage"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <div className="flex items-center">
                              <FormLabel className="font-medium">
                                <div className="flex items-center space-x-2">
                                  <Truck className="h-4 w-4 text-primary" />
                                  <span>TRANSPORT & HAULAGE</span>
                                </div>
                              </FormLabel>
                            </div>
                            <FormDescription>
                              Door-to-door transport and haulage services
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep}>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )}
            
            {/* Step 5: Shipping Options */}
            {currentStep === 5 && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-1">
                <div className="md:col-span-1">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Truck className="mr-2 h-5 w-5" />
                        Shipping Options
                      </CardTitle>
                      <CardDescription>
                        Select your shipping service and options
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <FormField
                        control={form.control}
                        name="serviceType"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Service Type*</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  calculateShippingRate(); // Recalculate when service type changes
                                }}
                                defaultValue={field.value}
                                className="flex flex-col space-y-3"
                              >
                                <div className="flex items-center space-x-3 rounded-md border p-4">
                                  <RadioGroupItem value="air-freight" id="air-freight" />
                                  <Label htmlFor="air-freight" className="flex flex-col">
                                    <span className="font-medium">Air Freight</span>
                                    <span className="text-sm text-muted-foreground">
                                      Fast international shipping via air freight
                                    </span>
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-3 rounded-md border p-4">
                                  <RadioGroupItem value="sea-freight" id="sea-freight" />
                                  <Label htmlFor="sea-freight" className="flex flex-col">
                                    <span className="font-medium">Sea Freight (Container)</span>
                                    <span className="text-sm text-muted-foreground">
                                      International shipping via sea container
                                    </span>
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-3 rounded-md border p-4">
                                  <RadioGroupItem value="land-freight" id="land-freight" />
                                  <Label htmlFor="land-freight" className="flex flex-col">
                                    <span className="font-medium">Land Transport</span>
                                    <span className="text-sm text-muted-foreground">
                                      Cross-border land transportation service
                                    </span>
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-3 rounded-md border p-4">
                                  <RadioGroupItem value="express-delivery" id="express-delivery" />
                                  <Label htmlFor="express-delivery" className="flex flex-col">
                                    <span className="font-medium">Express Courier Service</span>
                                    <span className="text-sm text-muted-foreground">
                                      Premium express international courier service
                                    </span>
                                  </Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Additional Services</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <FormField
                            control={form.control}
                            name="insurance"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-base">
                                    Shipping Insurance
                                  </FormLabel>
                                  <FormDescription>
                                    Covers loss or damage during transit
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="signatureRequired"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-base">
                                    Signature Required
                                  </FormLabel>
                                  <FormDescription>
                                    Recipient must sign for delivery
                                  </FormDescription>
                                </div>
                                <FormControl>
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <Button type="button" variant="outline" onClick={prevStep}>
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Previous
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Processing..." : "Book Shipment"}
                        {!isSubmitting && <ArrowRight className="ml-2 h-4 w-4" />}
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              </div>
            )}
          </form>
        </Form>
      </div>
    </div>
  )
} 