// Script to create test shipments in Supabase
// Run with: node scripts/seed-shipments.mjs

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

console.log('Connecting to Supabase:', supabaseUrl)
const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Sample shipment data
const sampleShipments = [
  {
    tracking_number: 'GH123456',
    status: 'delivered',
    sender_name: 'Dynamic Shipping & Logistics',
    receiver_name: 'James Brown',
    origin: 'Accra, Ghana',
    destination: 'Kumasi, Ghana',
    weight: 25,
    dimensions: '30x40x20',
    shipping_method: 'Standard',
    estimated_delivery: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 250,
    price: '250.00',
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH234567',
    status: 'in_transit',
    sender_name: 'AkwabaEx Cargo',
    receiver_name: 'Sarah Johnson',
    origin: 'Tema, Ghana',
    destination: 'Cape Coast, Ghana',
    weight: 15,
    dimensions: '25x35x15',
    shipping_method: 'Express',
    estimated_delivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 350,
    price: '350.00',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH345678',
    status: 'pending',
    sender_name: 'Ghana Post',
    receiver_name: 'Emmanuel Osei',
    origin: 'Takoradi, Ghana',
    destination: 'Tamale, Ghana',
    weight: 5,
    dimensions: '15x20x10',
    shipping_method: 'Standard',
    estimated_delivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 150,
    price: '150.00',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH456789',
    status: 'delivered',
    sender_name: 'Swift Logistics',
    receiver_name: 'Grace Addo',
    origin: 'Accra, Ghana',
    destination: 'Ho, Ghana',
    weight: 10,
    dimensions: '20x30x15',
    shipping_method: 'Express',
    estimated_delivery: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 200,
    price: '200.00',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH567890',
    status: 'in_transit',
    sender_name: 'FastTrack Shipping',
    receiver_name: 'Michael Nkrumah',
    origin: 'Kumasi, Ghana',
    destination: 'Accra, Ghana',
    weight: 30,
    dimensions: '40x50x30',
    shipping_method: 'Standard',
    estimated_delivery: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 300,
    price: '300.00',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH678901',
    status: 'pending',
    sender_name: 'AkwabaEx Cargo',
    receiver_name: 'David Mensa',
    origin: 'Tema, Ghana',
    destination: 'Sunyani, Ghana',
    weight: 8,
    dimensions: '18x25x12',
    shipping_method: 'Standard',
    estimated_delivery: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 180,
    price: '180.00',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    tracking_number: 'GH789012',
    status: 'delivered',
    sender_name: 'Ghana Post',
    receiver_name: 'Akosua Acheampong',
    origin: 'Accra, Ghana',
    destination: 'Koforidua, Ghana',
    weight: 12,
    dimensions: '22x32x18',
    shipping_method: 'Express',
    estimated_delivery: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    cost: 220,
    price: '220.00',
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  }
]

async function seedShipments() {
  try {
    console.log('Checking existing shipments in Supabase...')
    const { count, error: countError } = await supabase
      .from('shipments')
      .select('*', { count: 'exact', head: true })
    
    if (countError) {
      console.error('Error fetching shipment count:', countError)
      throw countError
    }
    
    console.log(`Found ${count || 0} existing shipments`)
    
    if (count && count > 10) {
      console.log('Database already has sufficient shipments, skipping seeding')
      return
    }
    
    // Get the table structure to ensure we're using correct column names
    const { data: columnInfo, error: columnError } = await supabase
      .rpc('get_table_columns', { table_name: 'shipments' })
    
    if (columnError) {
      console.error('Error fetching table structure:', columnError)
      console.log('Will try inserting with the predefined structure')
    } else {
      console.log('Column structure for shipments table:', columnInfo)
    }
    
    console.log('Inserting sample shipments...')
    
    // Try inserting shipments
    const { data: insertedData, error: insertError } = await supabase
      .from('shipments')
      .insert(sampleShipments)
      .select()
    
    if (insertError) {
      console.error('Error inserting shipments:', insertError)
      
      // Check if the error is about missing columns
      if (insertError.message && insertError.message.includes('column')) {
        console.log('Attempting to insert with simplified data structure...')
        
        // Create simplified shipments without potentially problematic fields
        const simplifiedShipments = sampleShipments.map(shipment => ({
          tracking_number: shipment.tracking_number,
          status: shipment.status,
          sender_name: shipment.sender_name,
          receiver_name: shipment.receiver_name,
          origin: shipment.origin,
          destination: shipment.destination,
          weight: shipment.weight,
          dimensions: shipment.dimensions,
          shipping_method: shipment.shipping_method,
          created_at: shipment.created_at,
          price: shipment.price
        }))
        
        const { data: simplifiedData, error: simplifiedError } = await supabase
          .from('shipments')
          .insert(simplifiedShipments)
          .select()
        
        if (simplifiedError) {
          console.error('Error inserting simplified shipments:', simplifiedError)
          throw simplifiedError
        }
        
        console.log(`Successfully inserted ${simplifiedData.length} simplified shipments`)
        return
      }
      
      throw insertError
    }
    
    console.log(`Successfully inserted ${insertedData.length} shipments`)
    
  } catch (error) {
    console.error('Error in seedShipments:', error)
  }
}

// Run the function
seedShipments()
  .then(() => {
    console.log('Shipment seeding completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 