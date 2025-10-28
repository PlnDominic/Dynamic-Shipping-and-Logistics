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

    // First, query to see what notifications exist
    const { data: existingNotifications, error: existingError } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)

    // Get test user to use for notifications (first admin user)
    const { data: adminUsers, error: adminError } = await supabaseAdmin
      .from('user_profiles')
      .select('id, email')
      .eq('user_type', 'admin')
      .limit(1)

    if (adminError || !adminUsers || adminUsers.length === 0) {
      return NextResponse.json({
        error: "Could not find admin user for test",
        adminError,
        existingNotifications
      }, { status: 500 })
    }

    const adminId = adminUsers[0].id

    // Try to directly insert a notification using raw SQL
    const { data: sqlResult, error: sqlError } = await supabaseAdmin
      .rpc('pg_raw', {
        query: `
          INSERT INTO notifications (title, message, type, recipient_id, is_read) 
          VALUES ('SQL Test Notification', 'This is a test from SQL', 'test', '${adminId}', false)
          RETURNING *;
        `
      })

    // Try to fix any issues with the notifications table
    const { data: fixResult, error: fixError } = await supabaseAdmin
      .rpc('pg_raw', {
        query: `
          -- Make sure RLS is enabled
          ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;
          
          -- Drop any existing policies
          DROP POLICY IF EXISTS "Users can see their own notifications" ON notifications;
          
          -- Create a simple policy allowing users to see their own notifications
          CREATE POLICY "Users can see their own notifications" 
          ON notifications
          FOR ALL
          USING (auth.uid() = recipient_id OR recipient_id IS NULL);
          
          -- Ensure the notifications table has the correct schema
          ALTER TABLE IF EXISTS notifications 
          ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;
          
          -- Return success message
          SELECT 'Notification policies updated' as result;
        `
      })

    // Now try the regular method
    const { data: insertResult, error: insertError } = await supabaseAdmin
      .from('notifications')
      .insert({
        title: 'API Test Notification',
        message: 'This is a test notification from the fix endpoint',
        type: 'test',
        recipient_id: adminId,
        is_read: false
      })
      .select()

    // Finally, query again to see if our notifications appear
    const { data: finalNotifications, error: finalError } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('recipient_id', adminId)
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json({
      success: true,
      adminUser: adminUsers[0],
      existingNotifications,
      sqlResult,
      sqlError: sqlError?.message,
      fixResult,
      fixError: fixError?.message,
      insertResult,
      insertError: insertError?.message,
      finalNotifications,
      finalError: finalError?.message
    })
  } catch (error: any) {
    return NextResponse.json({ 
      error: "Failed to fix notifications",
      message: error?.message || "Unknown error" 
    }, { 
      status: 500 
    })
  }
} 