import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/components/auth-provider'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as SonnerToaster } from 'sonner'
import Script from 'next/script'

// We'll let the page components handle their own error conditions
// instead of using a global error handler

export const metadata: Metadata = {
  title: 'Dynamic Shipping and Logistics',
  description: 'Shipping dashboard for tracking your packages',
  generator: 'v0.dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Import the NextAuth compatibility shim */}
        <Script src="/next-auth-shim.js" strategy="beforeInteractive" />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster />
            <SonnerToaster position="top-right" closeButton />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
