import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// Access environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export async function GET() {
  try {
    // Check if we have valid Supabase credentials
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return NextResponse.json({ 
        error: "Server configuration error - contact administrator",
        details: "Missing Supabase credentials" 
      }, { status: 500 })
    }

    // Initialize Supabase client with service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // Check notifications table structure
    const { data: tableInfo, error: tableError } = await supabaseAdmin
      .rpc('pg_raw', {
        query: "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications';"
      })

    if (tableError) {
      return NextResponse.json({ 
        error: "Failed to get table structure", 
        details: tableError.message 
      }, { status: 500 })
    }

    // Get recent notifications to understand structure
    const { data: existingNotifications, error: notifyError } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)

    // Find admins
    const { data: admins, error: adminError } = await supabaseAdmin
      .from('user_profiles')
      .select('id, email, user_type')
      .eq('user_type', 'admin')

    // Create a test notification for each admin
    let testResults = []
    if (admins && admins.length > 0) {
      for (const admin of admins) {
        // Try creating a notification similar to the existing ones
        const { data: newNotify, error: createError } = await supabaseAdmin
          .from('notifications')
          .insert({
            title: 'Test Admin Notification',
            message: 'This is a test notification sent from the debugging endpoint',
            type: 'test',
            recipient_id: admin.id,
            is_read: false
          })
          .select()

        testResults.push({
          adminId: admin.id,
          adminEmail: admin.email,
          success: !createError,
          error: createError ? createError.message : null,
          data: newNotify
        })
      }
    }

    return NextResponse.json({
      notificationColumns: tableInfo,
      existingNotifications,
      admins,
      testResults,
      success: true
    })
  } catch (error: any) {
    return NextResponse.json({ 
      error: "Failed to debug notifications",
      message: error?.message || "Unknown error" 
    }, { 
      status: 500 
    })
  }
} 