import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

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

    // Check if the contact_messages table already exists
    const { data: existingTables, error: tableCheckError } = await supabase
      .from('pg_tables')
      .select('tablename')
      .eq('schemaname', 'public')
      .eq('tablename', 'contact_messages')
      .single();

    if (tableCheckError && tableCheckError.code !== 'PGRST116') {
      return NextResponse.json(
        { error: 'Error checking for existing table', details: tableCheckError },
        { status: 500 }
      );
    }

    // If the table already exists, just return success
    if (existingTables) {
      return NextResponse.json({ message: 'contact_messages table already exists' });
    }

    // Apply the table schema directly
    const { error: createTableError } = await supabase.rpc('pg_raw', { 
      query: `
        -- CONTACT MESSAGES TABLE
        CREATE TABLE IF NOT EXISTS public.contact_messages (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          subject TEXT NOT NULL,
          message TEXT NOT NULL,
          is_read BOOLEAN DEFAULT false,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
        );

        -- Enable RLS on the contact_messages table
        ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

        -- Create a trigger to update the updated_at timestamp
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $$
        BEGIN
          NEW.updated_at = now();
          RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        CREATE TRIGGER set_contact_messages_updated_at
        BEFORE UPDATE ON public.contact_messages
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();

        -- Index for faster queries
        CREATE INDEX idx_contact_messages_created_at ON public.contact_messages(created_at);
        CREATE INDEX idx_contact_messages_is_read ON public.contact_messages(is_read);

        -- Admin policy to read all contact messages
        CREATE POLICY "Admins can read all contact messages"
        ON public.contact_messages
        FOR SELECT
        USING (
          EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND user_type = 'admin'
          )
        );

        -- Admin policy to update contact messages
        CREATE POLICY "Admins can update contact messages"
        ON public.contact_messages
        FOR UPDATE
        USING (
          EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND user_type = 'admin'
          )
        );

        -- Allow anyone to insert contact messages (public form)
        CREATE POLICY "Anyone can submit contact messages"
        ON public.contact_messages
        FOR INSERT
        WITH CHECK (true);
      ` 
    });

    if (createTableError) {
      return NextResponse.json(
        { error: 'Error creating contact_messages table', details: createTableError },
        { status: 500 }
      );
    }

    // Create the notification trigger
    const { error: createTriggerError } = await supabase.rpc('pg_raw', { 
      query: `
        -- Create a function to insert a notification when a new contact message is received
        CREATE OR REPLACE FUNCTION create_contact_message_notification()
        RETURNS TRIGGER AS $$
        DECLARE
            admin_ids UUID[];
        BEGIN
            -- Get all admin user IDs
            SELECT array_agg(id) INTO admin_ids
            FROM public.user_profiles
            WHERE user_type = 'admin';
            
            -- For each admin, create a notification
            IF array_length(admin_ids, 1) > 0 THEN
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

        -- Create a trigger to execute the function when a new contact message is inserted
        DROP TRIGGER IF EXISTS contact_message_notification_trigger ON public.contact_messages;

        CREATE TRIGGER contact_message_notification_trigger
        AFTER INSERT ON public.contact_messages
        FOR EACH ROW
        EXECUTE FUNCTION create_contact_message_notification();
      ` 
    });

    if (createTriggerError) {
      return NextResponse.json(
        { error: 'Error creating notification trigger', details: createTriggerError },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Schema applied successfully'
    });
  } catch (error) {
    console.error('Error applying schema:', error);
    return NextResponse.json({ error: 'Internal server error', details: error }, { status: 500 });
  }
} 