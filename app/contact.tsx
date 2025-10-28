"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Mail, MapPin, Package2, Phone } from "lucide-react"
import { useState, ChangeEvent, FormEvent } from "react"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { toast } from "@/components/ui/use-toast"
import { Toaster } from "@/components/ui/toaster"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export default function ContactPage() {
  const contactMethods = [
    {
      icon: <Phone className="h-6 w-6 text-primary" />,
      title: "Phone Support",
      description: "24/7 customer service",
      contact: "+233(0)248634650",
      action: "Call now",
    },
    {
      icon: <Mail className="h-6 w-6 text-primary" />,
      title: "Email Support",
      description: "Get a response within 24 hours",
      contact: "dynamicshippingandlogistics.gh@gmail.com",
      action: "Send email",
    },
    {
      icon: <MapPin className="h-6 w-6 text-primary" />,
      title: "Office Location",
      description: "Visit our headquarters",
      contact: "Kotoka International Airport, Cargo Village, Giff Block, Room No. 5, Accra-Ghana",
      action: "Get directions",
    },
  ]

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClientComponentClient()

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData({
      ...formData,
      [id === "first-name" ? "firstName" : 
       id === "last-name" ? "lastName" : id]: value
    })
  }

  const handleSelectChange = (value: string) => {
    setFormData({
      ...formData,
      subject: value
    })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    console.log("Form submitted", formData)
    
    // Validate form
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.subject || !formData.message) {
      console.log("Validation failed: Missing required fields")
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    try {
      setIsSubmitting(true)
      console.log("Submitting to server-side API endpoint")
      
      // Submit to server-side API endpoint instead of directly to Supabase
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })
      
      const result = await response.json()
      console.log("API response:", result)
      
      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit form')
      }
      
      // Clear form on success
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      })
      
      console.log("Form submission successful")
      toast({
        title: "Message Sent",
        description: "Thank you for your message. We'll get back to you soon!",
        variant: "default"
      })
      
    } catch (error) {
      console.error("Error submitting form:", error)
      toast({
        title: "Error",
        description: "There was a problem sending your message. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border/30 bg-background/70 backdrop-blur-xl px-4 md:px-6 lg:px-10">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-foreground">
          <Package2 className="h-6 w-6 text-primary" />
          <span className="hidden sm:inline-block">Dynamic Shipping and Logistics</span>
          <span className="inline-block sm:hidden">Dynamic Shipping and Logistics</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="relative px-3 py-2 text-sm font-medium text-foreground group">
            <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
            <span className="relative z-10">Home</span>
          </Link>
          <Link href="/services" className="relative px-3 py-2 text-sm font-medium text-foreground group">
            <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
            <span className="relative z-10">Services</span>
          </Link>
          <Link href="/about" className="relative px-3 py-2 text-sm font-medium text-foreground group">
            <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
            <span className="relative z-10">About Us</span>
          </Link>
          <Link href="/contact" className="relative px-3 py-2 text-sm font-medium text-foreground group">
            <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-100 transition-all duration-300"></span>
            <span className="relative z-10">Contact Us</span>
            <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-100 transition-transform duration-300"></span>
          </Link>
          <div className="ml-2 h-6 w-px bg-border/50"></div>
          <Link href="/signin" className="ml-2">
            <Button className="bg-primary/90 text-primary-foreground hover:bg-primary relative overflow-hidden group">
              <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
              <span className="relative z-10 flex items-center">
                Sign In
                <ArrowRight className="ml-1 h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </Button>
          </Link>
          <div className="ml-1">
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Link href="/signin">
            <Button className="bg-primary/90 text-primary-foreground hover:bg-primary relative overflow-hidden group">
              <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
              <span className="relative z-10">Sign In</span>
            </Button>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-background to-primary/20 py-20 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 opacity-10">
              <Image
                src="/Free.jpg"
                alt="Shipping and logistics"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>

            {/* Abstract shapes */}
            <div className="absolute -right-20 top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl"></div>
            <div className="absolute -left-20 bottom-20 h-64 w-64 rounded-full bg-background/30 blur-3xl"></div>
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col items-center text-center">
              <Link href="/" className="mb-8 inline-flex items-center text-sm text-foreground/60 hover:text-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Link>
              <h1 className="mb-6 text-4xl font-bold text-foreground md:text-5xl lg:text-6xl">Contact Us</h1>
              <p className="mb-8 max-w-2xl text-lg text-foreground/70">
                Have questions or need assistance? Our team is here to help you with all your shipping needs.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Methods */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-3">
              {contactMethods.map((method, index) => (
                <Card key={index} className="border-border shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      {method.icon}
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-foreground">{method.title}</h3>
                    <p className="mb-4 text-foreground/60">{method.description}</p>
                    <p className="mb-6 text-lg font-medium text-foreground">{method.contact}</p>
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 relative overflow-hidden group">
                      <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                      <span className="relative flex items-center justify-center gap-2 w-full">
                      {method.action}
                        <ArrowRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className="py-16 bg-gradient-to-b from-background to-primary/10">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 md:grid-cols-2 items-center">
              <div>
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                  <span className="mr-2 flex h-2 w-2 rounded-full bg-primary"></span>
                  Get in Touch
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-6">Send Us a Message</h2>
                <p className="text-foreground/70 mb-6">
                  Fill out the form and our team will get back to you within 24 hours. We're here to answer any
                  questions you may have about our shipping services.
                </p>

                <div className="relative rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 p-1 shadow-lg mb-8">
                  <div className="overflow-hidden rounded-xl">
                    <Image
                      src="/unity.jpg"
                      alt="Customer support team"
                      width={500}
                      height={300}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground/60">Call us directly</p>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-foreground" />
                        <p className="text-foreground">+233(0)248634650</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-foreground/60">Email us</p>
                      <p className="text-foreground">dynamicshippingandlogistics.gh@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 p-1 shadow-xl">
                <div className="rounded-2xl bg-background/60 backdrop-blur-sm p-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="first-name" className="text-sm font-medium text-foreground">
                          First Name
                        </label>
                        <Input
                          id="first-name"
                          placeholder="John"
                          className="border-border bg-background/50"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="last-name" className="text-sm font-medium text-foreground">
                          Last Name
                        </label>
                        <Input
                          id="last-name"
                          placeholder="Doe"
                          className="border-border bg-background/50"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium text-foreground">
                        Email
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john.doe@example.com"
                        className="border-border bg-background/50"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="phone" className="text-sm font-medium text-foreground">
                        Phone Number
                      </label>
                      <Input
                        id="phone"
                        placeholder="+1 (555) 123-4567"
                        className="border-border bg-background/50"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="subject" className="text-sm font-medium text-foreground">
                        Subject
                      </label>
                      <Select value={formData.subject} onValueChange={handleSelectChange}>
                        <SelectTrigger className="border-border bg-background/50">
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="General Inquiry">General Inquiry</SelectItem>
                          <SelectItem value="Shipping Question">Shipping Question</SelectItem>
                          <SelectItem value="Tracking Issue">Tracking Issue</SelectItem>
                          <SelectItem value="Billing Support">Billing Support</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="text-sm font-medium text-foreground">
                        Message
                      </label>
                      <Textarea
                        id="message"
                        placeholder="How can we help you?"
                        className="min-h-[120px] border-border bg-background/50"
                        value={formData.message}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 relative overflow-hidden group"
                      disabled={isSubmitting}
                    >
                      <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                      <span className="relative flex items-center justify-center gap-2 w-full">
                        {isSubmitting ? "Sending..." : "Send Message"}
                        <ArrowRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </span>
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative bg-background border-t border-border/10 pt-10 pb-5 overflow-hidden">
        {/* Modern gradient blur effects */}
        <div className="absolute left-1/4 top-0 h-[250px] w-[250px] rounded-full bg-primary/10 blur-[100px] opacity-60"></div>
        <div className="absolute right-1/4 bottom-0 h-[250px] w-[250px] rounded-full bg-primary/10 blur-[100px] opacity-60"></div>
        
        <div className="container mx-auto px-4 relative">
          <div className="pt-4 border-t border-border/10 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-foreground/40 text-sm">
              &copy; {new Date().getFullYear()} Dynamic Shipping and Logistics. All rights reserved.
            </div>
            
            <div className="text-foreground/40 text-sm">
              Developed by <a href="https://wa.me/233542855399" className="text-foreground/40 hover:text-primary transition-colors duration-200 font-bold">Ecstasy Geospatial Services</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Add Toaster component at the end of the page */}
      <Toaster />
    </div>
  )
}

