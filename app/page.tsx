"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Facebook,
  Instagram,
  Linkedin,
  MapPin,
  Menu,
  Package2,
  Truck,
  ArrowRight,
  Star,
  Shield,
  Clock,
  Globe,
  X,
} from "lucide-react"
import TikTok from "./components/TikTokIcon"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { AnimatedNumber } from "@/components/ui/animated-number"
import { CountUp } from "@/components/ui/count-up"
import { useRouter } from "next/navigation"
import { useSupabaseAuth } from "@/lib/supabase-auth"

export default function HomePage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { isAuthenticated } = useSupabaseAuth();
  const [slideIndex, setSlideIndex] = useState(0);
  const sliderImages = ["/Alpha.jpg", "/hero1.jpg", "/Ocean.jpg", "/Harness.jpg"];

  const testimonials = [
    {
      quote:
        "Dynamic Shipping and Logistics made my business deliveries seamless! Their tracking system gives me peace of mind knowing exactly where my packages are.",
      name: "John Mintah",
      title: "Business Owner",
      image: "/man.jpg",
      rating: 5,
    },
    {
      quote:
        "I love the real-time tracking feature! It's incredibly accurate and the interface is so easy to use. Best shipping service I've tried.",
      name: "Elsie Gerado",
      title: "Individual Customer",
      image: "/woman.jpg",
      rating: 5,
    },
    {
      quote:
        "Fast and reliable service every time. Their customer support team is responsive and always goes above and beyond to help.",
      name: "Michael Effum",
      title: "Business Owner",
      image: "/Kente.jpg",
      rating: 4,
    },
  ]


  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))
  }

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))
  }

  // Auto-advance testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      nextTestimonial()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const intervalImg = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % sliderImages.length);
    }, 5000);
    return () => clearInterval(intervalImg);
  }, []);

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
              <span className="absolute inset-0 w-full h-full bg-primary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
              <span className="relative z-10">Services</span>
              <span className="absolute bottom-1 left-1/2 w-5 h-0.5 bg-primary transform -translate-x-1/2 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></span>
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
                    className="relative px-3 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-primary/10 transition-colors duration-300"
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
        <section
          className="relative bg-gradient-to-br from-background to-primary/20 overflow-hidden"
          aria-label="Hero section"
        >
          {/* Background elements */}
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 opacity-20 mix-blend-overlay">
              <Image
                src="/hero.jpg"
                alt="Cargo ship at sea"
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
            <div className="relative z-10 grid gap-8 md:grid-cols-2 items-center">
              <div className="flex flex-col space-y-6">
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm">
                  <span className="mr-2 flex h-2 w-2 rounded-full bg-[#2ECC71]"></span>
                  Trusted by 1,000+ Customers Worldwide
                </div>

                <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
                  Reliable Shipping,{" "}
                  <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-foreground to-primary">
                    Worldwide
                  </span>
                </h1>

                <p className="max-w-md text-lg text-foreground/80">
                  Book, track, and manage your shipments with ease. Experience logistics reimagined for the modern
                  business.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/signin">
                    <Button className="group relative overflow-hidden rounded-lg bg-foreground px-6 py-6 text-background shadow-lg transition-all duration-300 hover:shadow-xl hover:bg-foreground">
                      <div className="absolute inset-0 bg-background/5 opacity-0 transition-opacity group-hover:opacity-100"></div>
                      <div className="relative flex items-center justify-center gap-2">
                        <svg
                          className="h-5 w-5"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M12 15.5H7.5C6.10444 15.5 5.40665 15.5 4.83886 15.6722C3.56045 16.06 2.56004 17.0605 2.17224 18.3389C2 18.9067 2 19.6044 2 21M19 21V15M16 18H22M14.5 7.5C14.5 9.98528 12.4853 12 10 12C7.51472 12 5.5 9.98528 5.5 7.5C5.5 5.01472 7.51472 3 10 3C12.4853 3 14.5 5.01472 14.5 7.5Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span className="font-medium">Sign In</span>
                      </div>
                    </Button>
                  </Link>

                  <Link href="/learn-more">
                    <Button
                      variant="outline"
                      className="group relative overflow-hidden rounded-lg border-border bg-background/5 px-6 py-6 text-foreground backdrop-blur-sm transition-all duration-300 hover:bg-background/10"
                    >
                      <div className="relative flex items-center justify-center gap-2">
                        <span className="font-medium">Learn More</span>
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                          <path
                            d="M6.5 12.5L11 8L6.5 3.5"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="relative">
                <div className="relative z-10 rounded-2xl bg-gradient-to-br from-background/80 to-primary/80 p-1 shadow-2xl backdrop-blur-sm">
                  <div className="overflow-hidden rounded-xl bg-gradient-to-br from-background to-primary">
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={sliderImages[slideIndex]}
                        alt="Shipping logistics visualization"
                        fill
                        className="object-cover transition-opacity duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent"></div>
                    </div>
                  </div>
                </div>

                {/* Decorative elements */}
                <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-background blur-2xl"></div>
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary blur-2xl"></div>
              </div>
            </div>
          </div>
        </section>


        {/* Testimonials Section */}
        <section id="testimonials" className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-white/10"></div>
          
          {/* Decorative elements */}
          <div className="absolute left-1/4 top-0 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-primary/5 blur-3xl"></div>
          
          <div className="container relative mx-auto px-4">
            <div className="text-center mb-16">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                <span className="mr-2 flex h-2 w-2 rounded-full bg-[#2ECC71]"></span>
                Customer Stories
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">What Our Customers Say</h2>
              <p className="mt-4 text-foreground/60 max-w-2xl mx-auto">
                Don't just take our word for it. Here's what our customers have to say about their experience with
                Dynamic Shipping and Logistics.
              </p>
            </div>

            {/* Desktop Testimonials */}
            <div className="hidden md:block relative">
              <div className="relative mx-auto max-w-4xl overflow-hidden px-12">
                <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${activeTestimonial * 100}%)` }}>
                  {testimonials.map((testimonial, index) => (
                    <div key={index} className="w-full flex-shrink-0 px-4">
                      <div className="relative rounded-2xl border border-border/40 bg-background/50 backdrop-blur-sm p-8 shadow-lg">
                        <div className="absolute -right-2 -top-2 h-20 w-20 text-primary/10">
                          <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
                            <path
                              d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                          </svg>
                        </div>
                        <div className="flex items-center mb-6">
                          <div className="mr-4 h-16 w-16 overflow-hidden rounded-full border-2 border-primary/20 bg-primary/5">
                            <Image
                              src={testimonial.image}
                              alt={`${testimonial.name} profile picture`}
                              width={64}
                              height={64}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-foreground">{testimonial.name}</div>
                            <div className="text-sm text-foreground/60">{testimonial.title}</div>
                            <div className="mt-1 flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < testimonial.rating ? "fill-primary text-primary" : "text-foreground/20"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-lg text-foreground/80 italic">"{testimonial.quote}"</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -left-4 top-1/2 -translate-y-1/2 text-foreground border border-border bg-background/80 backdrop-blur-sm hover:bg-background/10 rounded-full h-10 w-10 shadow-lg"
                  onClick={prevTestimonial}
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -right-4 top-1/2 -translate-y-1/2 text-foreground border border-border bg-background/80 backdrop-blur-sm hover:bg-background/10 rounded-full h-10 w-10 shadow-lg"
                  onClick={nextTestimonial}
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              
              {/* Testimonial indicators */}
              <div className="mt-8 flex justify-center gap-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === activeTestimonial ? "bg-primary w-8" : "bg-foreground/20 w-2 hover:bg-foreground/40"
                    }`}
                    onClick={() => setActiveTestimonial(index)}
                    aria-label={`Go to testimonial ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Mobile Testimonials */}
            <div className="md:hidden">
              <div className="relative rounded-2xl border border-border/40 bg-background/50 backdrop-blur-sm p-6 shadow-lg">
                <div className="absolute -right-2 -top-2 h-16 w-16 text-primary/10">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
                    <path
                      d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                </div>
                <div className="flex items-center mb-6">
                  <div className="mr-4 h-14 w-14 overflow-hidden rounded-full border-2 border-primary/20 bg-primary/5">
                    <Image
                      src={testimonials[activeTestimonial].image}
                      alt={`${testimonials[activeTestimonial].name} profile picture`}
                      width={56}
                      height={56}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="text-base font-bold text-foreground">{testimonials[activeTestimonial].name}</div>
                    <div className="text-xs text-foreground/60">{testimonials[activeTestimonial].title}</div>
                    <div className="mt-1 flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < testimonials[activeTestimonial].rating
                              ? "fill-primary text-primary"
                              : "text-foreground/20"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-base text-foreground/80 italic">"{testimonials[activeTestimonial].quote}"</p>
              </div>
              <div className="mt-6 flex justify-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  className="text-foreground border border-border bg-background/50 backdrop-blur-sm hover:bg-background/10 rounded-full h-8 w-8 shadow-md"
                  onClick={prevTestimonial}
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === activeTestimonial ? "bg-primary w-6" : "bg-foreground/20 w-2 hover:bg-foreground/40"
                      }`}
                      onClick={() => setActiveTestimonial(index)}
                      aria-label={`Go to testimonial ${index + 1}`}
                    />
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-foreground border border-border bg-background/50 backdrop-blur-sm hover:bg-background/10 rounded-full h-8 w-8 shadow-md"
                  onClick={nextTestimonial}
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-background to-primary/20"></div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-background/40 rounded-full blur-3xl"></div>

          <div className="container relative mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center mb-16">
              <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                <span className="mr-2 flex h-2 w-2 rounded-full bg-[#2ECC71]"></span>
                Our Portfolio
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">Our Gallery</h2>
              <p className="text-lg text-foreground/70 mb-10 max-w-xl mx-auto">
                Explore our shipping operations and logistics solutions through our image gallery.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Row 1 */}
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/1.jpg" 
                  alt="Shipping containers at port" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Container Shipping</h3>
                  <p className="text-sm text-white/80">International freight services</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/2.jpg" 
                  alt="Warehouse operations" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Warehouse Operations</h3>
                  <p className="text-sm text-white/80">Efficient storage solutions</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/3.jpg" 
                  alt="Delivery truck" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Ground Transport</h3>
                  <p className="text-sm text-white/80">Last-mile delivery services</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/4.jpg" 
                  alt="Air freight" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Air Freight</h3>
                  <p className="text-sm text-white/80">Express international shipping</p>
                </div>
              </div>
              
              {/* Row 2 */}
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/5.jpg" 
                  alt="Ship loading operation" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Port Operations</h3>
                  <p className="text-sm text-white/80">Efficient loading and unloading</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/6.jpg" 
                  alt="Logistics planning" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Logistics Planning</h3>
                  <p className="text-sm text-white/80">Strategic route optimization</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/7.jpg" 
                  alt="Package sorting" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Package Sorting</h3>
                  <p className="text-sm text-white/80">Automated distribution systems</p>
                </div>
              </div>
              <div className="relative aspect-square overflow-hidden rounded-xl border border-border/40 shadow-md group">
                <Image 
                  src="/images/8.jpg" 
                  alt="Customer receiving package" 
                  fill 
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <h3 className="text-lg font-semibold">Delivery Completion</h3>
                  <p className="text-sm text-white/80">Customer satisfaction guaranteed</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="relative py-24 overflow-hidden bg-cta-bg">
          <div className="absolute inset-0 bg-gradient-to-br from-cta-bg/50 to-primary/20"></div>
          
          {/* Decorative elements */}
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
          
          <div className="relative container mx-auto px-4">
            <div className="mx-auto max-w-3xl">
              <div className="rounded-3xl border border-border/40 bg-background/30 backdrop-blur-md p-8 md:p-12 shadow-xl">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary backdrop-blur-sm mb-4">
                    <span className="mr-2 flex h-2 w-2 rounded-full bg-[#2ECC71]"></span>
                    Get Started Today
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-cta-text mb-6">Ready to Ship with Us?</h2>
                  <p className="text-lg text-cta-text/70 mb-10 max-w-xl mx-auto">
                    Join thousands of satisfied customers who trust Dynamic Shipping and Logistics for their logistics needs.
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
            </div>
          </div>
        </section>
      </main>

        {/* Footer */}
      <footer className="relative bg-background border-t border-border/10 pt-20 pb-10 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-[0.03] pointer-events-none"></div>
        
        {/* Modern gradient blur effects */}
        <div className="absolute left-1/4 top-0 h-[250px] w-[250px] rounded-full bg-primary/10 blur-[100px] opacity-60"></div>
        <div className="absolute right-1/4 bottom-0 h-[250px] w-[250px] rounded-full bg-primary/10 blur-[100px] opacity-60"></div>
        
        <div className="container mx-auto px-4 relative">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-6">
              <Link href="/" className="inline-flex items-center gap-3 group">
                <div className="relative">
                  <div className="absolute -inset-1 bg-primary/20 rounded-full blur-md opacity-70 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative bg-background border border-primary/20 rounded-full p-2">
                    <Package2 className="h-6 w-6 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>
                </div>
                <div className="text-xl font-bold">
                  <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">Dynamic Shipping and Logistics</span>
                </div>
              </Link>
              
              <p className="text-foreground/60 leading-relaxed max-w-md">
                Delivering Excellence Worldwide. Fast, reliable shipping solutions for businesses and individuals with real-time tracking and exceptional service.
              </p>
              
              <div className="flex gap-4 mt-6">
                <Link
                  href="https://www.facebook.com/share/15MjELPYGt/"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/80 border border-border/40 hover:border-primary/30 text-foreground/60 hover:text-primary hover:shadow-md hover:shadow-primary/5 transition-all duration-300"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </Link>
                <Link
                  href="https://www.tiktok.com/@dynamic.shipping?_r=1&_d=e2idhab3g2d1j3&sec_uid=MS4wLjABAAAAO8Eot5PUYyPFJDFHSoSzXVal6CQzs99rF3su6bJZhNnqFbUmNeNCOfce4Iyam-FL&share_author_id=7460540350802412550&sharer_language=en&source=h5_m&u_code=eia0m4265df4eb&timestamp=1746282234&user_id=7460540350802412550&sec_user_id=MS4wLjABAAAAO8Eot5PUYyPFJDFHSoSzXVal6CQzs99rF3su6bJZhNnqFbUmNeNCOfce4Iyam-FL&utm_source=whatsapp&utm_campaign=client_share&utm_medium=android&share_iid=7499155098213697286&share_link_id=f3771b9e-a142-4653-91c5-84d4336f6844&share_app_id=1233&ugbiz_name=ACCOUNT&ug_btm=b8727%2Cb0229&social_share_type=5&enable_checksum=1"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/80 border border-border/40 hover:border-primary/30 text-foreground/60 hover:text-primary hover:shadow-md hover:shadow-primary/5 transition-all duration-300"
                  aria-label="TikTok"
                >
                  <TikTok className="h-4 w-4" />
                </Link>
                <Link
                  href="https://www.instagram.com/dynamicshippingandlogistics.gh?igsh=aThzYXc3M3JiaHA0"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/80 border border-border/40 hover:border-primary/30 text-foreground/60 hover:text-primary hover:shadow-md hover:shadow-primary/5 transition-all duration-300"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4" />
                </Link>
                <Link
                  href="https://www.linkedin.com/in/dynamic-shipping-a86022364?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background/80 border border-border/40 hover:border-primary/30 text-foreground/60 hover:text-primary hover:shadow-md hover:shadow-primary/5 transition-all duration-300"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </Link>
              </div>
            </div>
            
            {/* Links Sections */}
            <div className="md:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
                {/* Company Links */}
                <div>
                  <h3 className="text-foreground font-medium mb-5 text-sm uppercase tracking-wider">
                    Company
                  </h3>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/about" className="text-foreground/60 hover:text-primary text-sm transition-colors duration-200 inline-flex items-center gap-1.5 group">
                        <span>About Us</span>
                        <ArrowRight className="h-3 w-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </Link>
                    </li>
                  </ul>
                </div>
                
                {/* Support */}
                <div>
                  <h3 className="text-foreground font-medium mb-5 text-sm uppercase tracking-wider">
                    Support
                  </h3>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/contact" className="text-foreground/60 hover:text-primary text-sm transition-colors duration-200 inline-flex items-center gap-1.5 group">
                        <span>Contact Us</span>
                        <ArrowRight className="h-3 w-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </Link>
                    </li>
                  </ul>
                </div>
                
                {/* Newsletter */}
                <div>
                  <h3 className="text-foreground font-medium mb-5 text-sm uppercase tracking-wider">
                    Stay Updated
                  </h3>
                  <p className="text-foreground/60 text-sm mb-4">Subscribe for the latest updates and offers.</p>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      className="w-full px-4 py-2.5 rounded-lg bg-background/50 backdrop-blur-sm border border-border/40 focus:border-primary/50 focus:ring-1 focus:ring-primary/30 text-foreground/80 text-sm transition-all duration-200"
                    />
                    <button className="absolute right-1.5 top-1.5 bg-primary text-primary-foreground rounded-md px-3 py-1 text-xs font-medium transition-colors duration-200 hover:bg-primary/90">
                      Subscribe
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Bottom Section */}
          <div className="mt-16 pt-6 border-t border-border/10 flex flex-col md:flex-row justify-between items-center gap-6">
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
