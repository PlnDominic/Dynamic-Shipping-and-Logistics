const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Get environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

console.log('Connecting to Supabase at:', supabaseUrl);

// Create a Supabase client with the service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function executeSQL() {
  try {
    // Read the SQL file
    const sql = fs.readFileSync('./add-cost-column.sql', 'utf8');
    
    // Execute the SQL
    console.log('Executing SQL to add cost column...');
    const { error } = await supabase.rpc('pgmoon.query', { query: sql });
    
    if (error) {
      console.error('Error executing SQL:', error);
      process.exit(1);
    }
    
    console.log('Successfully added cost column to shipments table');
    
    // Verify the column was added
    const { data, error: tableError } = await supabase
      .from('shipments')
      .select('*')
      .limit(1);
    
    if (tableError) {
      console.error('Error verifying table structure:', tableError);
    } else {
      console.log('Table structure:', Object.keys(data[0] || {}));
    }
    
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

executeSQL(); 