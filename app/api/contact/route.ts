import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

// Access environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Check if we have the required environment variables
if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error("Missing required environment variables for Supabase connection")
}

export async function POST(request: Request) {
  try {
    // Parse the request body
    const formData = await request.json()
    console.log("Received form data:", formData)

    // Validate required fields
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.subject || !formData.message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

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

    // Use standard insert method with the service role key
    const { data, error } = await supabaseAdmin
      .from('contact_messages')
      .insert({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone || '',
        subject: formData.subject,
        message: formData.message
      })

    if (error) {
      console.error("Error inserting contact message:", error)
      return NextResponse.json({ 
        error: "Failed to save message", 
        details: error.message 
      }, { status: 500 })
    }

    // Now that the contact message is saved, create a notification for all admin users
    try {
      // First, find admin users
      const { data: admins, error: adminError } = await supabaseAdmin
        .from('user_profiles')
        .select('id')
        .eq('user_type', 'admin')
      
      if (adminError) {
        console.error("Error finding admin users:", adminError)
      } else if (admins && admins.length > 0) {
        // Create notifications using SQL to ensure it works
        for (const admin of admins) {
          const { error: notifyError } = await supabaseAdmin
            .rpc('pg_raw', {
              query: `
                INSERT INTO notifications 
                (title, message, type, recipient_id, is_read, created_at) 
                VALUES 
                (
                  'New Contact Message', 
                  'From: ${formData.firstName.replace(/'/g, "''")} ${formData.lastName.replace(/'/g, "''")} (${formData.email.replace(/'/g, "''")}) - Subject: ${formData.subject.replace(/'/g, "''")}',
                  'contact', 
                  '${admin.id}', 
                  false,
                  NOW()
                );
              `
            })
          
          if (notifyError) {
            console.error(`Error creating notification for admin ${admin.id}:`, notifyError)
          } else {
            console.log(`Successfully created notification for admin ${admin.id}`)
          }
        }
      } else {
        console.log("No admin users found to notify")
      }
    } catch (notifyError) {
      console.error("Failed to create notifications:", notifyError)
    }

    return NextResponse.json({ 
      success: true, 
      message: "Contact message sent successfully"
    })
  } catch (error: any) {
    console.error("Error processing contact form:", error)
    return NextResponse.json({ 
      error: "Failed to process contact form",
      message: error?.message || "Unknown error" 
    }, { 
      status: 500 
    })
  }
} 