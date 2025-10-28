// Script to create a profile for the admin user in Supabase
// Run with: node scripts/create-admin-user.mjs

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

// Setup dotenv with ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

// Get Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables: NEXT_PUBLIC_SUPABASE_URL and/or NEXT_PUBLIC_SUPABASE_SERVICE_KEY')
  process.exit(1)
}

const adminEmail = process.env.ADMIN_EMAIL || 'admin@dynamicshippingandlogistics.com'

console.log('Connecting to Supabase:', supabaseUrl)
const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createAdminProfile() {
  try {
    // First, check if the admin user exists in auth.users
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError) {
      console.error('Error fetching auth users:', authError)
      throw authError
    }
    
    console.log(`Found ${authUsers.users.length} auth users`)
    
    // Find the admin user
    const adminUser = authUsers.users.find(user => user.email === adminEmail)
    
    if (!adminUser) {
      console.error(`Admin user with email ${adminEmail} not found in auth.users`)
      console.log('Available users:', authUsers.users.map(u => u.email).join(', '))
      return
    }
    
    console.log(`Found admin user: ${adminUser.email} with ID: ${adminUser.id}`)
    
    // Check if a profile already exists for this user
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', adminUser.id)
      .single()
    
    if (profileError && profileError.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error('Error checking existing profile:', profileError)
      throw profileError
    }
    
    if (existingProfile) {
      console.log('Admin profile already exists:', existingProfile)
      
      // Update the profile with admin details if needed
      const { data: updatedProfile, error: updateError } = await supabase
        .from('profiles')
        .update({
          first_name: 'Admin',
          last_name: 'User',
          email: adminEmail,
          phone: '+233 50 123 4567',
          address: 'Company Headquarters, Accra, Ghana'
        })
        .eq('id', adminUser.id)
        .select()
      
      if (updateError) {
        console.error('Error updating admin profile:', updateError)
        throw updateError
      }
      
      console.log('Updated admin profile:', updatedProfile)
      return
    }
    
    // Create a new profile
    const { data: newProfile, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: adminUser.id,
        first_name: 'Admin',
        last_name: 'User',
        email: adminEmail,
        phone: '+233 50 123 4567',
        address: 'Company Headquarters, Accra, Ghana',
        created_at: new Date().toISOString()
      })
      .select()
    
    if (insertError) {
      console.error('Error creating admin profile:', insertError)
      throw insertError
    }
    
    console.log('Created new admin profile:', newProfile)
    
  } catch (error) {
    console.error('Error in createAdminProfile:', error)
  }
}

// Run the function
createAdminProfile()
  .then(() => {
    console.log('Admin profile creation completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 