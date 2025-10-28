import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Initialize Supabase client with the service key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: 'Missing Supabase credentials' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Simplify the contact messages policy to avoid recursion
    const { error: policyError } = await supabase.rpc('pg_raw', { 
      query: `
        -- Remove the existing policy first
        DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;
        
        -- Create a simpler policy that doesn't depend on user_profiles
        CREATE POLICY "Anyone can submit contact messages"
        ON public.contact_messages
        FOR INSERT
        TO public
        WITH CHECK (true);
        
        -- Create a separate policy for the notification function
        DROP POLICY IF EXISTS "Allow notification function to access user_profiles" ON public.user_profiles;
        
        CREATE POLICY "Allow notification function to access user_profiles"
        ON public.user_profiles
        FOR SELECT
        USING (current_setting('role') = 'rls_bypass' OR user_type = 'admin');
        
        -- Modify the notification trigger to use a bypassing role
        CREATE OR REPLACE FUNCTION create_contact_message_notification()
        RETURNS TRIGGER AS $$
        DECLARE
            admin_ids UUID[];
        BEGIN
            -- Get all admin user IDs directly from the table
            EXECUTE 'SET LOCAL ROLE rls_bypass';
            
            SELECT array_agg(id) INTO admin_ids
            FROM public.user_profiles
            WHERE user_type = 'admin';
            
            -- Reset role
            RESET ROLE;
            
            -- For each admin, create a notification
            IF admin_ids IS NOT NULL AND array_length(admin_ids, 1) > 0 THEN
                FOR i IN 1..array_length(admin_ids, 1) LOOP
                    INSERT INTO public.notifications (
                        title,
                        message,
                        type,
                        recipient_id,
                        is_read
                    ) VALUES (
                        'New Contact Form Message',
                        'From: ' || NEW.first_name || ' ' || NEW.last_name || ' (' || NEW.email || ') - Subject: ' || NEW.subject,
                        'customer',
                        admin_ids[i],
                        false
                    );
                END LOOP;
            END IF;
            
            RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
      ` 
    });

    if (policyError) {
      return NextResponse.json(
        { error: 'Error updating policy', details: policyError },
        { status: 500 }
      );
    }

    // Create a simpler version of the contact form
    const { error: schemaError } = await supabase.rpc('pg_raw', { 
      query: `
        -- Modify the contact form to allow direct anonymous inserts
        ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
      ` 
    });

    if (schemaError) {
      return NextResponse.json(
        { error: 'Error updating schema', details: schemaError },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'RLS policy fixed successfully'
    });
  } catch (error) {
    console.error('Error fixing policy:', error);
    return NextResponse.json({ error: 'Internal server error', details: error }, { status: 500 });
  }
} 