// Script to remove sample shipment data from Supabase
// Run with: node scripts/remove-sample-shipments.mjs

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

// List of sample tracking numbers to remove
const sampleTrackingNumbers = [
  'GH123456',
  'GH234567',
  'GH345678',
  'GH456789',
  'GH567890',
  'GH678901',
  'GH789012'
]

// List of sample sender names to identify which records to remove
const sampleSenderNames = [
  'Dynamic Shipping & Logistics',
  'AkwabaEx Cargo',
  'Ghana Post',
  'Swift Logistics',
  'FastTrack Shipping'
]

async function removeSampleShipments() {
  try {
    console.log('Checking existing shipments in Supabase...')
    
    // First, list all shipments to confirm what we're deleting
    const { data: shipments, error: fetchError } = await supabase
      .from('shipments')
      .select('id, tracking_number, sender_name, receiver_name')
    
    if (fetchError) {
      console.error('Error fetching shipments:', fetchError)
      throw fetchError
    }
    
    console.log(`Found ${shipments?.length || 0} total shipments`)
    
    // Filter the sample shipments
    const sampleShipments = shipments?.filter(
      shipment => 
        sampleTrackingNumbers.includes(shipment.tracking_number) || 
        sampleSenderNames.includes(shipment.sender_name)
    ) || []
    
    console.log(`Found ${sampleShipments.length} sample shipments to remove:`)
    sampleShipments.forEach(shipment => {
      console.log(`- ID: ${shipment.id}, Tracking: ${shipment.tracking_number}, Sender: ${shipment.sender_name}`)
    })
    
    if (sampleShipments.length === 0) {
      console.log('No sample shipments found to remove')
      return
    }
    
    // Extract the IDs of sample shipments
    const sampleShipmentIds = sampleShipments.map(shipment => shipment.id)
    
    // Delete the sample shipments
    const { data: deleteData, error: deleteError } = await supabase
      .from('shipments')
      .delete()
      .in('id', sampleShipmentIds)
    
    if (deleteError) {
      console.error('Error deleting sample shipments:', deleteError)
      throw deleteError
    }
    
    console.log(`Successfully removed ${sampleShipmentIds.length} sample shipments`)
    
  } catch (error) {
    console.error('Error in removeSampleShipments:', error)
  }
}

// Run the function
removeSampleShipments()
  .then(() => {
    console.log('Sample shipment removal completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 