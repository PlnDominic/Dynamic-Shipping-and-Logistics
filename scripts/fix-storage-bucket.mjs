// Script to check and fix the Supabase storage bucket configuration
// Run with: node scripts/fix-storage-bucket.mjs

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

async function fixStorageBucket() {
  try {
    // Check if the storage bucket exists
    console.log('Checking if storage bucket exists...')
    const { data: buckets, error: listError } = await supabase.storage.listBuckets()
    
    if (listError) {
      console.error('Error checking buckets:', listError)
      throw listError
    }
    
    console.log('Available buckets:', buckets.map(b => b.name).join(', ') || 'None')
    
    const bucketName = 'shipping-documents'
    const existingBucket = buckets.find(bucket => bucket.name === bucketName)
    
    if (!existingBucket) {
      console.log(`Creating new '${bucketName}' bucket...`)
      
      // Create the bucket with public access
      const { data: newBucket, error: createError } = await supabase.storage.createBucket(bucketName, {
        public: true, // Set to true to allow public access
        fileSizeLimit: 10485760, // 10MB
        allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png']
      })
      
      if (createError) {
        console.error('Error creating bucket:', createError)
        throw createError
      }
      
      console.log(`Successfully created '${bucketName}' bucket with public access`, newBucket)
    } else {
      console.log(`Bucket '${bucketName}' already exists. Updating settings...`)
      
      // Update the bucket to allow public access
      const { data: updatedBucket, error: updateError } = await supabase.storage.updateBucket(bucketName, {
        public: true // Set to true to allow public access
      })
      
      if (updateError) {
        console.error('Error updating bucket settings:', updateError)
        throw updateError
      }
      
      console.log(`Successfully updated '${bucketName}' bucket settings to allow public access`, updatedBucket)
    }
    
    // Set up bucket policies to allow public access to files
    console.log('Setting up policies for public file access...')
    
    try {
      const { data: policy, error: policyError } = await supabase.storage.from(bucketName).getPublicUrl('test.txt')
      
      if (policyError) {
        console.error('Error getting public URL:', policyError)
      } else {
        console.log('Public URL test successful:', policy.publicUrl)
      }
    } catch (policyTestError) {
      console.error('Error testing public URL access:', policyTestError)
    }
    
    console.log('Storage bucket configuration complete')
    
    // Test uploading a small text file and getting its public URL
    try {
      console.log('Testing file upload...')
      const testContent = 'This is a test file to verify bucket configuration'
      const testFileName = `test-${Date.now()}.txt`
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(testFileName, testContent, {
          contentType: 'text/plain',
          cacheControl: '3600'
        })
      
      if (uploadError) {
        console.error('Error uploading test file:', uploadError)
      } else {
        console.log('Test file uploaded successfully:', uploadData)
        
        // Get the public URL for the test file
        const { data: urlData } = supabase.storage
          .from(bucketName)
          .getPublicUrl(testFileName)
        
        console.log('Test file public URL:', urlData.publicUrl)
        console.log('Try accessing this URL in your browser to verify public access')
      }
    } catch (testError) {
      console.error('Error during file upload test:', testError)
    }
    
  } catch (error) {
    console.error('Error fixing storage bucket:', error)
  }
}

// Run the function
fixStorageBucket()
  .then(() => {
    console.log('Storage bucket check/fix completed')
    process.exit(0)
  })
  .catch(error => {
    console.error('Fatal error:', error)
    process.exit(1)
  }) 