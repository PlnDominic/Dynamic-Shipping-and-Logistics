// Script to seed customer profiles in the Supabase database
// Run with: node scripts/seed-profiles.mjs

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import { randomUUID } from 'crypto'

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

console.log('Connecting to Supabase:', supabaseUrl)
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Function to seed customer profiles
async function seedProfiles() {
  try {
    // First, check if we already have profiles to avoid duplicates
    const { count, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
    
    if (countError) {
      throw countError
    }
    
    console.log(`Found ${count} existing profiles`)
    
    if (count > 5) {
      console.log('Database already has profiles, checking if we need to add more')
      
      // Check if any profiles have first_name and last_name
      const { data: existingProfilesWithNames, error: namesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .not('first_name', 'is', null)
      
      if (namesError) throw namesError
      
      if (existingProfilesWithNames && existingProfilesWithNames.length > 3) {
        console.log('Several profiles with names already exist, skipping seeding')
        return
      }
      
      console.log('Some profiles exist but may be missing data, adding sample data')
    }
    
    // Sample customer data with UUIDs
    const sampleCustomers = [
      {
        id: randomUUID(),
        first_name: 'James',
        last_name: 'Brown',
        email: 'james.brown@example.com',
        phone: '+233 50 123 4567',
        address: '15 Independence Ave, Accra, Ghana',
        created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString() // 60 days ago
      },
      {
        id: randomUUID(),
        first_name: 'Sarah',
        last_name: 'Johnson',
        email: 'sarah.j@example.com',
        phone: '+233 55 987 6543',
        address: '27 Liberation Road, Kumasi, Ghana',
        created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString() // 45 days ago
      },
      {
        id: randomUUID(),
        first_name: 'Emmanuel',
        last_name: 'Osei',
        email: 'emmanuel.osei@example.com',
        phone: '+233 24 555 7890',
        address: '8 Market Street, Takoradi, Ghana',
        created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days ago
      },
      {
        id: randomUUID(),
        first_name: 'Grace',
        last_name: 'Addo',
        email: 'grace.addo@example.com',
        phone: '+233 50 222 3333',
        address: '42 Beach Road, Cape Coast, Ghana',
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() // 20 days ago
      },
      {
        id: randomUUID(),
        first_name: 'Michael',
        last_name: 'Nkrumah',
        email: 'michael.n@example.com',
        phone: '+233 27 888 9999',
        address: '11 University Avenue, Legon, Ghana',
        created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() // 10 days ago
      }
    ]
    
    // Strategy 1: Update existing profiles if they exist but are missing data
    if (count > 0) {
      const { data: existingProfiles, error: existingError } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name')
        .limit(5)
      
      if (existingError) throw existingError
      
      if (existingProfiles && existingProfiles.length > 0) {
        console.log('Attempting to update existing profiles with sample data')
        
        for (let i = 0; i < Math.min(existingProfiles.length, sampleCustomers.length); i++) {
          const profile = existingProfiles[i]
          const sampleData = sampleCustomers[i]
          
          // Skip if profile already has first and last name
          if (profile.first_name && profile.last_name) {
            console.log(`Profile ${profile.id} already has name data, skipping`)
            continue
          }
          
          console.log(`Updating profile ${profile.id} with sample data`)
          
          const { error: updateError } = await supabase
            .from('profiles')
            .update({
              first_name: sampleData.first_name,
              last_name: sampleData.last_name,
              phone: sampleData.phone,
              address: sampleData.address
            })
            .eq('id', profile.id)
          
          if (updateError) {
            console.error(`Error updating profile ${profile.id}:`, updateError)
          }
        }
      }
    }
    
    // Strategy 2: Insert new profiles if we have fewer than needed
    if (count < 5) {
      console.log('Inserting new sample profiles')
      
      // Create some new customers
      const customersToAdd = sampleCustomers.slice(0, 5 - count)
      console.log(`Adding ${customersToAdd.length} new customer profiles with UUIDs`)
      
      const { data: insertedData, error: insertError } = await supabase
        .from('profiles')
        .insert(customersToAdd)
        .select()
      
      if (insertError) {
        throw insertError
      }
      
      console.log(`Successfully inserted ${insertedData.length} new profiles`)
    }
    
    // Create sample shipments for the profiles
    const { data: allProfiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id')
      .limit(5)
    
    if (profilesError) throw profilesError
    
    if (allProfiles && allProfiles.length > 0) {
      // Check if we already have shipments
      const { count: shipmentCount, error: shipmentCountError } = await supabase
        .from('shipments')
        .select('*', { count: 'exact', head: true })
      
      if (shipmentCountError) throw shipmentCountError
      
      if (shipmentCount > 5) {
        console.log('Database already has shipments, skipping shipment creation')
      } else {
        console.log('Creating sample shipments for profiles')
        
        const sampleShipments = allProfiles.flatMap(profile => [
          {
            id: randomUUID(),
            user_id: profile.id,
            tracking_number: `GH${Math.floor(100000 + Math.random() * 900000)}`,
            status: 'delivered',
            origin: 'Accra, Ghana',
            destination: 'Kumasi, Ghana',
            weight: Math.floor(10 + Math.random() * 90),
            dimensions: '30x40x20',
            shipping_method: 'Standard',
            estimated_delivery: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            actual_delivery: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
            cost: Math.floor(100 + Math.random() * 900),
            created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
            sender_name: 'Dynamic Shipping & Logistics',
            receiver_name: 'Customer',
            price: (Math.floor(100 + Math.random() * 900)).toString()
          },
          {
            id: randomUUID(),
            user_id: profile.id,
            tracking_number: `GH${Math.floor(100000 + Math.random() * 900000)}`,
            status: 'in_transit',
            origin: 'Tema, Ghana',
            destination: 'Cape Coast, Ghana',
            weight: Math.floor(10 + Math.random() * 90),
            dimensions: '25x35x15',
            shipping_method: 'Express',
            estimated_delivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
            cost: Math.floor(150 + Math.random() * 900),
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            sender_name: 'Dynamic Shipping & Logistics',
            receiver_name: 'Customer',
            price: (Math.floor(150 + Math.random() * 900)).toString()
          }
        ])
        
        const { data: insertedShipments, error: shipmentsError } = await supabase
          .from('shipments')
          .insert(sampleShipments)
          .select()
        
        if (shipmentsError) {
          throw shipmentsError
        }
        
        console.log(`Successfully inserted ${insertedShipments.length} shipments`)
      }
    }
  } catch (error) {
    console.error('Error seeding profiles:', error)
  }
}

// Run the seed function
seedProfiles()
  .then(() => {
    console.log('Customer profiles seeding completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 