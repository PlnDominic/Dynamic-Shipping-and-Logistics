import { NextResponse } from 'next/server'

export async function GET() {
  // Return empty session data to avoid client errors
  return NextResponse.json({
    user: null,
    expires: new Date(Date.now() + 86400000).toISOString() // 24 hours from now
  })
} 