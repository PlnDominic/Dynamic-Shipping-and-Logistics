// Script to apply SQL fixes to Supabase database
require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials. Check your .env.local file.');
  process.exit(1);
}

// Create Supabase client with service role key for admin access
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function applyFixSQL() {
  try {
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, 'fix-shipments-schema.sql');
    const sqlScript = fs.readFileSync(sqlFilePath, 'utf8');

    console.log('Applying SQL fix to Supabase database...');
    
    // Execute the SQL script using the Supabase API
    const { error } = await supabase.rpc('exec_sql', { sql_query: sqlScript });
    
    if (error) {
      console.error('Error applying SQL fix:', error);
      return;
    }
    
    console.log('SQL fix applied successfully!');
  } catch (error) {
    console.error('Failed to apply SQL fix:', error);
  }
}

// Run the function
applyFixSQL(); 