const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY;

const supabase = createClient(supabaseUrl, serviceKey);

async function testSchema() {
  console.log('Testing database schema and RPC function...\n');

  // Test 1: Check if RPC function exists
  console.log('1. Testing update_shipment_tracking RPC function...');
  const { data: rpcData, error: rpcError } = await supabase.rpc('update_shipment_tracking', {
    p_tracking_number: 'TEST',
    p_status: 'pending',
    p_current_location: 'Test Location',
    p_estimated_delivery: null,
    p_notes: null
  });

  if (rpcError) {
    console.log('  ❌ RPC function error:', rpcError.message);
  } else {
    console.log('  ✓ RPC function exists and responded:', rpcData);
  }

  // Test 2: Check shipments table structure
  console.log('\n2. Checking shipments table structure...');
  const { data: shipments, error: shipmentsError } = await supabase
    .from('shipments')
    .select('*')
    .limit(1);

  if (shipmentsError) {
    console.log('  ❌ Error fetching shipments:', shipmentsError.message);
  } else if (shipments && shipments.length > 0) {
    console.log('  ✓ Shipments table columns:', Object.keys(shipments[0]));
    console.log('  Sample shipment data:', shipments[0]);
  } else {
    console.log('  ⚠ No shipments found in database');
  }

  // Test 3: Check if shipments have current_location
  console.log('\n3. Checking if shipments have current_location...');
  const { data: locData, error: locError } = await supabase
    .from('shipments')
    .select('tracking_number, current_location')
    .limit(5);

  if (locError) {
    console.log('  ❌ Error:', locError.message);
  } else {
    console.log('  Shipments with current_location:');
    locData.forEach(s => {
      console.log(`    ${s.tracking_number}: ${s.current_location || 'NULL'}`);
    });
  }
}

testSchema().then(() => {
  console.log('\n✓ Schema test complete');
  process.exit(0);
}).catch(err => {
  console.error('\n❌ Test failed:', err);
  process.exit(1);
});
