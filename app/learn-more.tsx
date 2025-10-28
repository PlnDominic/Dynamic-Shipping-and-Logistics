'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default function LearnMore() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative bg-primary py-20 text-primary-foreground">
        <div className="absolute inset-0 z-0 opacity-20">
          <Image 
            src="/hero.jpg" 
            alt="Shipping background" 
            fill 
            className="object-cover" 
          />
        </div>
        <div className="container relative z-10 mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-4xl font-bold md:text-5xl lg:text-6xl">
              Learn More About Our Shipping Solutions
            </h1>
            <p className="mb-8 text-lg md:text-xl">
              Discover how our innovative logistics platform can transform your shipping operations
              with advanced tracking, competitive rates, and exceptional service.
            </p>
            <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0 justify-center">
              <Button size="lg" asChild>
                <Link href="/signin">
                  Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/contact">
                  Contact Sales <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Comprehensive Shipping Solutions</h2>
            <p className="mx-auto max-w-3xl text-muted-foreground">
              Our platform offers end-to-end logistics solutions designed to meet the needs of businesses of all sizes.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Global Reach",
                description: "Ship to over 200 countries and territories worldwide with reliable delivery times.",
                icon: "🌎"
              },
              {
                title: "Real-Time Tracking",
                description: "Monitor your shipments in real-time with detailed status updates and notifications.",
                icon: "📍"
              },
              {
                title: "Competitive Rates",
                description: "Access discounted shipping rates from multiple carriers, all in one platform.",
                icon: "💰"
              },
              {
                title: "Custom Solutions",
                description: "Tailored logistics solutions for businesses with specialized shipping needs.",
                icon: "🔧"
              },
              {
                title: "Automated Documentation",
                description: "Generate shipping labels, customs forms, and other documentation with ease.",
                icon: "📄"
              },
              {
                title: "24/7 Support",
                description: "Access our customer support team any time you need assistance with your shipments.",
                icon: "🛎️"
              }
            ].map((feature, index) => (
              <Card key={index} className="border-border/40">
                <CardContent className="flex flex-col items-start p-6">
                  <div className="mb-4 text-4xl">{feature.icon}</div>
                  <h3 className="mb-2 text-xl font-medium">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">How It Works</h2>
            <p className="mx-auto max-w-3xl text-muted-foreground">
              Our straightforward process makes shipping and logistics management simple and efficient.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: 1,
                title: "Create an Account",
                description: "Sign up for our platform in minutes and access your personalized dashboard."
              },
              {
                step: 2,
                title: "Book a Shipment",
                description: "Enter your shipment details, compare carrier rates, and book with a few clicks."
              },
              {
                step: 3,
                title: "Prepare Your Package",
                description: "Print your shipping label and prepare your package for collection or drop-off."
              },
              {
                step: 4,
                title: "Track & Manage",
                description: "Track your shipment in real-time and manage all your logistics in one place."
              }
            ].map((step, index) => (
              <div key={index} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {step.step}
                </div>
                <h3 className="mb-2 text-xl font-medium">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Ready to Transform Your Shipping?</h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg">
            Join thousands of businesses that trust our platform for their logistics needs.
          </p>
          <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/signin">
                Get Started
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/contact">
                Contact Us
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
} 