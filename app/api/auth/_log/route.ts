import { NextResponse } from 'next/server'

export async function POST() {
  // Silently accept logging requests but don't do anything with them
  return NextResponse.json({ success: true })
} 