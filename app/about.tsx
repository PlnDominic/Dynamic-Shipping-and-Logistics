"use client"

import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Globe, Package2, ShieldCheck, Truck, Users, Menu, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { CountUp } from "@/components/ui/count-up"
import { useState } from "react"

export default function AboutPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const values = [
    {
      icon: <Users className="h-6 w-6 text-primary" />,
      title: "Customer-Centric",
      description: "We put our customers first, designing our services around their needs and expectations."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-primary" />,
      title: "Reliability",
      description: "We deliver on our promises with consistent, dependable service you can count on."
    },
    {
      icon: <Globe className="h-6 w-6 text-primary" />,
      title: "Global Perspective",
      description: "We embrace diversity and think globally while acting locally in all markets we serve."
    },
    {
      icon: <CheckCircle2 className="h-6 w-6 text-primary" />,
      title: "Excellence",
      description: "We strive for excellence in every aspect of our operations and service delivery."
    }
  ]

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/30 bg-background/70 backdrop-blur-xl px-4 md:px-6 lg:px-10">
        <div className="flex h-16 items-center justify-between mx-auto max-w-7xl">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-foreground relative group">
            <div className="absolute -inset-2 rounded-lg bg-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-300 blur-md"></div>
            <div className="relative flex items-center gap-2">
              <div className="relative">
                <div className="absolute inset-0 rounded-lg bg-primary/20 blur-sm transform group-hover:scale-110 transition-transform duration-300"></div>
                <Package2 className="relative h-7 w-7 text-primary transform group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span className="hidden sm:inline-block relative">
                <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Dynamic</span> Shipping and Logistics
              </span>
              <span className="inline-block sm:hidden relative">
                <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Dynamic Shipping and Logistics</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">Home</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></span>
            </Link>
            <Link href="/about" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">About Us</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-100 transition-transform duration-300"></span>
            </Link>
            <Link href="/services" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">Services</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></span>
            </Link>
            <Link href="/contact" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">Contact Us</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></span>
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

          {/* Mobile Navigation */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu" className="text-foreground relative group">
                  <span className="absolute inset-0 rounded-full bg-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
                  <Menu className="relative h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] sm:w-[320px] bg-background/95 border-border backdrop-blur-lg">
                <div className="flex justify-between items-center mb-8">
                  <Link href="/" className="flex items-center gap-2 text-xl font-bold text-foreground">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-lg bg-primary/20 blur-sm"></div>
                      <Package2 className="relative h-6 w-6 text-primary" />
                    </div>
                    <span>
                      <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Dynamic Shipping and Logistics</span> 
                    </span>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground relative group">
                    <span className="absolute inset-0 rounded-full bg-primary/10 opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
                    <X className="relative h-5 w-5" />
                  </Button>
                </div>
                <nav className="flex flex-col gap-1">
                  <Link
                    href="/"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    href="/about"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    About Us
                  </Link>
                  <Link
                    href="/services"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Services
                  </Link>
                  <Link
                    href="/contact"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Contact Us
                  </Link>
                  <div className="h-px bg-border/50 my-2"></div>
                  <Link href="/signin" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="mt-2 w-full bg-primary/90 text-primary-foreground hover:bg-primary relative overflow-hidden group">
                      <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                      <span className="relative z-10 flex items-center justify-center w-full">
                        Sign In
                        <ArrowRight className="ml-1 h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </span>
                    </Button>
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-background to-primary/20 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 opacity-80 mix-blend-overlay">
              <Image
                src="/Harness.jpg"
                alt="Container ship in port"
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

          <div className="container mx-auto px-4 py-16 md:py-24 lg:py-32">
            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center rounded-full border border-border bg-background/5 px-3 py-1 text-sm text-foreground backdrop-blur-sm mb-6">
                <span className="mr-2 flex h-2 w-2 rounded-full bg-green-500"></span>
                Our Story
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl mb-6">
                About <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-foreground to-primary">Dynamic Shipping and Logistics</span>
              </h1>

              <p className="max-w-2xl mx-auto text-lg text-foreground/80 mb-10">
                We're on a mission to revolutionize global logistics with cutting-edge technology, exceptional customer service, and sustainable practices.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/contact">
                  <Button className="group relative overflow-hidden rounded-lg bg-foreground px-6 py-6 text-background shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-foreground">
                    <div className="absolute inset-0 bg-background/5 opacity-0 transition-opacity group-hover:opacity-100"></div>
                    <div className="relative flex items-center justify-center gap-2">
                      <span className="font-medium">Contact Us</span>
                      <ArrowRight className="h-5 w-5 transform group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </Button>
                </Link>

                <Link href="/services">
                  <Button
                    variant="outline"
                    className="group relative overflow-hidden rounded-lg border-border bg-background/5 px-6 py-6 text-foreground backdrop-blur-sm transition-all duration-300 hover:bg-background/10"
                  >
                    <div className="relative flex items-center justify-center gap-2">
                      <span className="font-medium">Our Services</span>
                      <ArrowRight className="h-5 w-5 transform group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Our Mission */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-5"></div>
          <div className="absolute -left-32 top-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute -right-32 bottom-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>

          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 blur-xl"></div>
                <div className="relative rounded-2xl overflow-hidden">
                  <Image 
                    src="/Alpha.jpg" 
                    alt="Global logistics network" 
                    width={600} 
                    height={450}
                    className="w-full object-cover"
                  />
                </div>
              </div>

              <div>
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                  <span className="mr-2 flex h-2 w-2 rounded-full bg-primary"></span>
                  Our Mission
                </div>

                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  Connecting the World Through Reliable Logistics
                </h2>

                <p className="text-foreground/70 mb-8 text-lg">
                  At Dynamic Shipping and Logistics, we're dedicated to simplifying global trade by providing seamless, reliable, and innovative shipping solutions. We believe in breaking down barriers to international commerce and making global shipping accessible to businesses of all sizes.
                </p>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3.5 w-3.5 text-primary" />
                      </div>
                    </div>
                    <p className="text-foreground/80">Simplifying global logistics for businesses of all sizes</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3.5 w-3.5 text-primary" />
                      </div>
                    </div>
                    <p className="text-foreground/80">Providing transparent, real-time tracking for peace of mind</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3.5 w-3.5 text-primary" />
                      </div>
                    </div>
                    <p className="text-foreground/80">Committing to sustainable practices in all our operations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-20 relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                <span className="mr-2 flex h-2 w-2 rounded-full bg-primary"></span>
                Our Core Values
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">The Principles That Drive Us</h2>
              <p className="text-foreground/70 text-lg">
                Our values shape everything we do – from how we provide our services to how we interact with our customers and each other.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <div 
                  key={index}
                  className="group relative overflow-hidden rounded-xl transition-all duration-500 hover:shadow-xl hover:-translate-y-2"
                >
                  {/* Card background with gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5 opacity-80 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  {/* Animated border effect */}
                  <div className="absolute inset-0 rounded-xl border border-border/40 group-hover:border-primary/30 transition-colors duration-500"></div>
                  <div className="absolute inset-[1px] rounded-[11px] bg-background/80 backdrop-blur-sm"></div>
                  
                  {/* Content container */}
                  <div className="relative h-full p-6 flex flex-col">
                    {/* Value icon with 3D effect */}
                    <div className="relative mb-6">
                      <div className="absolute -inset-2 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 shadow-lg transform group-hover:scale-105 transition-transform duration-500">
                        <div className="text-primary transform group-hover:scale-110 transition-transform duration-500">{value.icon}</div>
                      </div>
                    </div>
                    
                    {/* Value content */}
                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 mb-2">{value.title}</h3>
                    <p className="text-foreground/70 leading-relaxed">{value.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-20 relative overflow-hidden bg-gradient-to-br from-background to-primary/20">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center rounded-3xl border border-border/40 bg-background/30 backdrop-blur-md p-12 shadow-xl">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to Ship With Us?</h2>
              <p className="text-lg text-foreground/70 mb-10 max-w-xl mx-auto">
                Join thousands of satisfied customers who trust Dynamic Shipping and Logistics for their shipping needs worldwide.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link href="/signin">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-lg rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300">
                    <div className="relative flex items-center justify-center gap-2">
                      Get Started
                      <ArrowRight className="h-5 w-5" />
                    </div>
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="border-border bg-background/40 text-foreground hover:bg-background/60 px-8 py-6 text-lg rounded-xl backdrop-blur-sm"
                  >
                    <div className="relative flex items-center justify-center gap-2">
                      Contact Sales
                    </div>
                  </Button>
                </Link>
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
    </div>
  )
} 