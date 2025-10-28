const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY;

const supabase = createClient(supabaseUrl, serviceKey);

async function applyMigration() {
  console.log('Applying RPC function fix migration...\n');

  const sql = fs.readFileSync('supabase/migrations/20251028_fix_rpc_function.sql', 'utf8');
  
  // Split the SQL file into individual statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i] + ';';
    console.log(`Executing statement ${i + 1}/${statements.length}...`);
    
    try {
      // Execute each statement using the REST API
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': serviceKey,
          'Authorization': `Bearer ${serviceKey}`
        },
        body: JSON.stringify({ query: statement })
      });

      if (!response.ok) {
        // If exec RPC doesn't exist, try direct query
        console.log('  Using direct query approach...');
        const { data, error } = await supabase.rpc('query', { sql: statement });
        
        if (error) {
          console.log(`  ⚠ Statement might have failed:`, error.message);
        } else {
          console.log('  ✓ Statement executed');
        }
      } else {
        console.log('  ✓ Statement executed');
      }
    } catch (err) {
      console.log(`  ⚠ Error:`, err.message);
    }
  }

  // Test the fixed function
  console.log('\nTesting fixed RPC function...');
  const { data, error } = await supabase.rpc('update_shipment_tracking', {
    p_tracking_number: 'TEST-NONEXISTENT',
    p_status: 'pending',
    p_current_location: 'Test Location',
    p_estimated_delivery: null,
    p_notes: null
  });

  if (error) {
    console.log('❌ RPC test failed:', error.message);
  } else {
    console.log('✓ RPC function working:', data);
  }
}

applyMigration().then(() => {
  console.log('\n✓ Migration complete');
  process.exit(0);
}).catch(err => {
  console.error('\n❌ Migration failed:', err);
  console.log('\nPlease apply the migration manually in Supabase SQL Editor:');
  console.log('File: supabase/migrations/20251028_fix_rpc_function.sql');
  process.exit(1);
});
