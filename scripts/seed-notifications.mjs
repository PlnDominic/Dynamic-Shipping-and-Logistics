// Script to seed sample notifications in the Supabase database
// Run with: node scripts/seed-notifications.mjs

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

// Get admin user ID - replace with your actual admin user ID
const adminUserId = process.env.ADMIN_USER_ID

// Function to seed notifications
async function seedNotifications() {
  try {
    // First, check if we already have notifications to avoid duplicates
    const { count, error: countError } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
    
    if (countError) {
      throw countError
    }
    
    console.log(`Found ${count} existing notifications`)
    
    if (count > 5) {
      console.log('Database already has notifications, skipping seeding')
      return
    }
    
    // Get some user IDs to use as recipients (you might need to adjust this query)
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id')
      .limit(5)
    
    if (usersError) {
      throw usersError
    }
    
    if (!users || users.length === 0) {
      console.error('No users found in the database')
      return
    }
    
    console.log(`Found ${users.length} users to use as recipients`)
    
    // Create sample notifications
    const currentDate = new Date()
    const oneDayAgo = new Date(currentDate)
    oneDayAgo.setDate(currentDate.getDate() - 1)
    
    const twoDaysAgo = new Date(currentDate)
    twoDaysAgo.setDate(currentDate.getDate() - 2)
    
    const threeDaysAgo = new Date(currentDate)
    threeDaysAgo.setDate(currentDate.getDate() - 3)
    
    const oneWeekAgo = new Date(currentDate)
    oneWeekAgo.setDate(currentDate.getDate() - 7)
    
    const notifications = [
      {
        title: 'New Shipment Created',
        message: 'A new shipment (GH123456) has been created and is pending processing.',
        type: 'shipment',
        is_read: false,
        created_at: currentDate.toISOString(),
        recipient_id: users[0].id
      },
      {
        title: 'System Maintenance Notice',
        message: 'The system will undergo maintenance on Saturday from 2:00 AM to 4:00 AM GMT.',
        type: 'system',
        is_read: false,
        created_at: oneDayAgo.toISOString(),
        recipient_id: adminUserId || users[0].id
      },
      {
        title: 'Shipment Delayed',
        message: 'Shipment GH123089 has been delayed due to weather conditions. The new expected delivery date is in 3 days.',
        type: 'alert',
        is_read: false,
        created_at: twoDaysAgo.toISOString(),
        recipient_id: users[1]?.id || users[0].id
      },
      {
        title: 'New Customer Registration',
        message: 'A new customer has registered: James Brown from Accra, Ghana.',
        type: 'customer',
        is_read: true,
        created_at: threeDaysAgo.toISOString(),
        recipient_id: adminUserId || users[0].id
      },
      {
        title: 'Price Update',
        message: 'Shipping rates for international deliveries have been updated. Check the new pricing table.',
        type: 'update',
        is_read: true,
        created_at: oneWeekAgo.toISOString(),
        recipient_id: adminUserId || users[0].id
      },
      {
        title: 'Shipment Delivered',
        message: 'Shipment GH122950 has been successfully delivered to the recipient.',
        type: 'shipment',
        is_read: true,
        created_at: oneWeekAgo.toISOString(),
        recipient_id: users[2]?.id || users[0].id
      },
      {
        title: 'Server Alert: High CPU Usage',
        message: 'The server experienced high CPU usage (89%) for over 30 minutes. This has now been resolved.',
        type: 'alert',
        is_read: true,
        created_at: oneWeekAgo.toISOString(),
        recipient_id: adminUserId || users[0].id
      },
      {
        title: 'System Update Complete',
        message: 'The system has been updated to version 2.4.0 with new tracking features.',
        type: 'system',
        is_read: true,
        created_at: oneWeekAgo.toISOString(),
        recipient_id: adminUserId || users[0].id
      }
    ]
    
    // Insert notifications
    const { data, error } = await supabase
      .from('notifications')
      .insert(notifications)
      .select()
    
    if (error) {
      throw error
    }
    
    console.log(`Successfully inserted ${data.length} notifications`)
    console.log(data)
  } catch (error) {
    console.error('Error seeding notifications:', error)
  }
}

// Run the seed function
seedNotifications()
  .then(() => {
    console.log('Notifications seeding completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 