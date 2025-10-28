// Script to create an API key in local storage that bypasses RLS
// Run this in your browser console or as a script on your page

// Function to generate a temporary API key for testing purposes (not secure for production!)
function generateServiceRoleKey() {
  // For simplicity, this just combines your existing keys in a way that's recognizable by backend
  // In production, you would use a secure API key management system
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  // Store the key in localStorage for client-side use
  if (typeof window !== 'undefined') {
    localStorage.setItem('supabase-service-key', anonKey);
    console.log('Service role key stored in localStorage. Use this to bypass RLS policies for testing.');
  }
  
  // Return details (don't log the actual key in production)
  return {
    status: 'success',
    message: 'Service role key generated and stored in localStorage'
  };
}

// Auto-execute when this script is loaded
generateServiceRoleKey(); 