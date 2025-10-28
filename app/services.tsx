"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Globe,
  MapPin,
  Package2,
  Shield,
  Truck,
  Menu,
  X
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

export default function ServicesPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const services = [
    {
      icon: <Truck className="h-6 w-6 text-white" />,
      title: "Customs Clearance",
      description:
        "We provide comprehensive customs clearance services to ensure your goods are compliant with international regulations and customs requirements.",
      gradient: "from-primary to-primary/80",
      darkGradient: "dark:from-primary/90 dark:to-primary/70",
      image: "/shipping.jpg",
    },
    {
      icon: <MapPin className="h-6 w-6 text-white" />,
      title: "Transportation and Haulage",
      description:
        "We offer reliable transportation and haulage services to move your goods from one location to another with ease.",
      gradient: "from-foreground to-foreground/80",
      darkGradient: "dark:from-foreground/90 dark:to-foreground/70",
      image: "/tracking.jpg",
    },
    {
      icon: <Globe className="h-6 w-6 text-white" />,
      title: "Warehousing",
      description:
        "We offer secure and efficient warehousing solutions to store your goods safely and efficiently.",
      gradient: "from-primary to-primary/80",
      darkGradient: "dark:from-primary/90 dark:to-primary/70",
      image: "/global.jpg",
    },
    {
      icon: <Globe className="h-6 w-6 text-white" />,
      title: "Export and Import Management",
      description:
        "We offer comprehensive export and import management services to help you navigate the complexities of international trade.",
      gradient: "from-foreground to-foreground/80",
      darkGradient: "dark:from-foreground/90 dark:to-foreground/70",
      image: "/global.jpg",
    },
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
            <Link href="/services" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">Services</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-100 transition-transform duration-300"></span>
            </Link>
            <Link href="/about" className="relative px-3 py-2 text-sm font-medium text-foreground group">
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">About Us</span>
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
                    href="/services"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Services
                  </Link>
                  <Link
                    href="/about"
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-primary/10 transition-colors duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    About Us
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

          <div className="container mx-auto px-4 py-16 md:py-24 lg:py-32">
            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center rounded-full border border-border bg-background/5 px-3 py-1 text-sm text-foreground backdrop-blur-sm mb-6">
                <span className="mr-2 flex h-2 w-2 rounded-full bg-[#2ECC71]"></span>
                Our Services
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl mb-6">
                Our <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-foreground to-primary">Services</span>
              </h1>

              <p className="max-w-2xl mx-auto text-lg text-foreground/80 mb-10">
                Discover the comprehensive suite of shipping and logistics services that make Dynamic Shipping and Logistics the
                preferred choice for businesses and individuals worldwide.
              </p>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-[0.03]"></div>
          <div className="absolute -left-32 top-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute -right-32 bottom-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
          
          <div className="container mx-auto px-4 relative">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <div 
                  key={index} 
                  className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
                >
                  {/* Card background with gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} ${service.darkGradient} opacity-90 group-hover:opacity-100 transition-opacity duration-500`}></div>
                  <div className="absolute inset-0 bg-background/10 opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                  
                  <div className="relative p-8 flex flex-col h-full z-10">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transform group-hover:scale-110 transition-transform duration-500">
                      {service.icon}
                    </div>
                    <h3 className="mb-4 text-xl font-bold text-white">{service.title}</h3>
                    <p className="text-white/90 mb-6">{service.description}</p>

                    <div className="mt-auto pt-6 border-t border-white/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#2ECC71]" />
                          <span className="text-sm text-white/90">Available now</span>
                        </div>
                        <button className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors duration-300">
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Service Highlight */}
        <section className="py-24 relative bg-gradient-to-b from-background to-primary/10 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          
          <div className="container mx-auto px-4 relative">
            <div className="grid gap-16 md:grid-cols-2 items-center">
              <div>
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                  <span className="mr-2 flex h-2 w-2 rounded-full bg-primary"></span>
                  Featured Service
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-6">Advanced Tracking Technology</h2>
                <p className="text-foreground/70 mb-8 text-lg">
                  Our proprietary tracking system provides real-time updates on your shipment's location, condition, and
                  estimated delivery time. With our mobile app, you can track your packages from anywhere in the world.
                </p>
                <ul className="space-y-4 mb-8">
                  {[
                    "GPS tracking with pinpoint accuracy",
                    "Real-time status updates",
                    "Automated delivery notifications",
                    "Package condition monitoring",
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        </div>
                      </div>
                      <p className="text-foreground/80">{item}</p>
                    </li>
                  ))}
                </ul>
                <Link href="/contact">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90 relative overflow-hidden group">
                    <span className="absolute inset-0 w-full h-full bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></span>
                    <span className="relative flex items-center justify-center gap-2">
                      Learn More
                      <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                    </span>
                  </Button>
                </Link>
              </div>
              <div className="relative">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 blur-xl"></div>
                <div className="relative rounded-2xl overflow-hidden">
                  <Image
                    src="/Ocean.jpg"
                    alt="Advanced tracking dashboard"
                    width={600}
                    height={500}
                    className="w-full object-cover"
                  />
                </div>
                {/* Decorative elements */}
                <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-background blur-2xl"></div>
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary blur-2xl"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-background to-primary/5"></div>
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto rounded-3xl border border-border/40 bg-background/30 backdrop-blur-md p-12 shadow-xl">
              <div className="text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to experience our services?</h2>
                <p className="text-lg text-foreground/70 mb-10 max-w-xl mx-auto">
                  Sign up today and discover why thousands of businesses trust Dynamic Shipping and Logistics for their
                  logistics needs.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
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