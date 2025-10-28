const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

// Ensure we have the required environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Missing Supabase credentials in .env.local');
  process.exit(1);
}

// Initialize Supabase client with the service key (has admin privileges)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function applySqlChanges() {
  try {
    console.log('Connecting to Supabase database...');
    
    // Read the SQL file
    const schemaFilePath = path.join(__dirname, 'contact-form-schema.sql');
    const triggerFilePath = path.join(__dirname, 'contact-message-notification-trigger.sql');
    
    console.log('Reading SQL schema file...');
    const schemaSql = fs.readFileSync(schemaFilePath, 'utf8');
    
    console.log('Reading trigger SQL file...');
    const triggerSql = fs.readFileSync(triggerFilePath, 'utf8');
    
    // Execute the schema SQL
    console.log('Applying contact form schema...');
    const { error: schemaError } = await supabase.rpc('exec_sql', { query: schemaSql });
    
    if (schemaError) {
      console.error('Error applying schema:', schemaError);
      return;
    }
    
    console.log('Contact form schema applied successfully!');
    
    // Execute the trigger SQL
    console.log('Applying contact message notification trigger...');
    const { error: triggerError } = await supabase.rpc('exec_sql', { query: triggerSql });
    
    if (triggerError) {
      console.error('Error applying trigger:', triggerError);
      return;
    }
    
    console.log('Contact message notification trigger applied successfully!');
    
    // Verify the contact_messages table exists
    console.log('Verifying contact_messages table...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'contact_messages');
    
    if (tablesError) {
      console.error('Error verifying table:', tablesError);
      return;
    }
    
    if (tables && tables.length > 0) {
      console.log('✅ contact_messages table exists');
    } else {
      console.error('❌ contact_messages table not found');
    }
    
    // Check if RLS is enabled
    console.log('Checking Row Level Security...');
    const { data: rls, error: rlsError } = await supabase
      .from('pg_tables')
      .select('rowsecurity')
      .eq('schemaname', 'public')
      .eq('tablename', 'contact_messages');
    
    if (rlsError) {
      console.error('Error checking RLS:', rlsError);
      return;
    }
    
    if (rls && rls.length > 0 && rls[0].rowsecurity) {
      console.log('✅ Row Level Security is enabled on contact_messages table');
    } else {
      console.error('❌ Row Level Security is not enabled');
    }
    
    console.log('Database setup complete!');
    
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

applySqlChanges(); 