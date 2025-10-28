// Script to apply SQL changes to Supabase using the Supabase client
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
require('dotenv').config({ path: path.resolve(__dirname, '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase URL or Service Key. Make sure your environment variables are set correctly.');
  process.exit(1);
}

// Create Supabase client with service key (has admin privileges)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Read the SQL file
const sqlFilePath = path.resolve(__dirname, 'update-rls-policies.sql');
const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

async function applyChanges() {
  console.log('Applying SQL changes to Supabase...');
  
  try {
    // Execute SQL
    const { data, error } = await supabase.rpc('exec_sql', { query: sqlContent });
    
    if (error) throw error;
    
    console.log('SQL changes applied successfully');
    console.log(data);
  } catch (error) {
    console.error('Error applying SQL changes:', error);
    
    // Alternative method if rpc fails
    console.log('Trying alternative method...');
    try {
      // Split the SQL into separate statements and execute them one by one
      const statements = sqlContent.split(';').filter(stmt => stmt.trim().length > 0);
      
      for (const [index, statement] of statements.entries()) {
        console.log(`Executing statement ${index + 1}/${statements.length}`);
        const { error } = await supabase.from('_exec_sql').select('*').eq('query', statement);
        
        if (error) {
          console.error(`Error executing statement ${index + 1}:`, error);
          console.error('Statement:', statement);
        }
      }
      
      console.log('Completed execution of SQL statements');
    } catch (alternativeError) {
      console.error('Alternative method also failed:', alternativeError);
    }
  }
}

applyChanges(); 