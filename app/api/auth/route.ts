import { NextResponse } from 'next/server'

// Handle GET requests
export async function GET() {
  return NextResponse.json({
    message: 'Authentication is now handled by Supabase Auth'
  })
}

// Handle POST requests
export async function POST() {
  return NextResponse.json({
    message: 'Authentication is now handled by Supabase Auth'
  })
} 