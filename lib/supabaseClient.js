import { createClient } from '@supabase/supabase-js';

// Create a single supabase client for interacting with your database
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Debug helper to log auth requests/responses without exposing sensitive data
const debugFetch = async (url, options = {}) => {
  const urlStr = url.toString();
  
  // Only debug auth-related requests
  const isAuthRequest = urlStr.includes('/auth/');
  const isPkceRequest = urlStr.includes('/token?grant_type=pkce');
  
  if (isAuthRequest) {
    console.log(`🔄 Auth request: ${urlStr}`);
    
    if (isPkceRequest) {
      console.log('PKCE token request intercepted');
      
      // If this is a PKCE token request, verify it has the required parameters
      let bodyObj;
      
      try {
        // Get body content to inspect and possibly modify
        if (options.body && typeof options.body === 'string') {
          bodyObj = JSON.parse(options.body);
        }
      } catch (e) {
        console.error('Failed to parse request body:', e);
        bodyObj = {};
      }
      
      // Debug the body properties without exposing actual values
      console.log('PKCE request body analysis:', {
        hasCode: !!bodyObj?.code,
        hasCodeVerifier: !!bodyObj?.code_verifier,
        bodyKeys: bodyObj ? Object.keys(bodyObj) : [],
        contentType: options.headers?.['Content-Type'] || options.headers?.['content-type']
      });
      
      // Fix: If code_verifier is missing, try to add it from storage
      if (!bodyObj?.code_verifier) {
        console.warn('⚠️ Missing code_verifier in PKCE request!');
        
        // Check both localStorage and sessionStorage
        const getStoredVerifier = () => {
          if (typeof window === 'undefined') return null;
          
          const fromStorage = localStorage.getItem('supabase_code_verifier') || 
                             localStorage.getItem('pkce_code_verifier') || 
                             sessionStorage.getItem('supabase_code_verifier') || 
                             sessionStorage.getItem('pkce_code_verifier');
                             
          if (fromStorage) return fromStorage;
          
          // Last resort: check cookies
          const cookies = document.cookie.split(';');
          for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'supabase_code_verifier' || name === 'pkce_code_verifier') {
              return value;
            }
          }
          
          return null;
        };
        
        const codeVerifier = getStoredVerifier();
        
        if (codeVerifier) {
          console.log('✅ Found code_verifier in storage, adding to request');
          
          // Create or update body object
          bodyObj = bodyObj || {};
          bodyObj.code_verifier = codeVerifier;
          
          // Update request options
          options.body = JSON.stringify(bodyObj);
          
          // Ensure correct content type header
          options.headers = options.headers || {};
          options.headers['Content-Type'] = 'application/json';
          
          console.log('📝 Updated request with code_verifier');
        } else {
          console.error('❌ No code_verifier found in any storage!');
        }
      }
    }
  }
  
  // Make the actual request
  try {
    const response = await fetch(url, options);
    
    // Debug auth responses
    if (isAuthRequest) {
      console.log(`🔄 Auth response status: ${response.status}`);
      
      // For failed requests, try to extract error details
      if (!response.ok) {
        try {
          // Clone the response so we can still return it
          const cloned = response.clone();
          const text = await cloned.text();
          
          try {
            const json = JSON.parse(text);
            console.error('Auth request failed:', {
              status: response.status,
              error: json.error || json.message || 'Unknown error',
              code: json.code || json.error_code
            });
          } catch (e) {
            console.error('Auth request failed with non-JSON response:', {
              status: response.status,
              text: text.substring(0, 100) + (text.length > 100 ? '...' : '')
            });
          }
        } catch (e) {
          console.error('Failed to read error response:', e);
        }
      }
    }
    
    return response;
  } catch (err) {
    console.error('Fetch error:', err);
    throw err;
  }
};

// Configure the Supabase client with better auth options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce', // Explicitly set PKCE flow type
    storage: {
      getItem: (key) => {
        if (typeof window === 'undefined') return null;
        
        const value = localStorage.getItem(key);
        if (key.includes('code_verifier')) {
          console.log(`Getting ${key} from storage: ${value ? 'found' : 'not found'}`);
        }
        return value;
      },
      setItem: (key, value) => {
        if (typeof window === 'undefined') return;
        
        localStorage.setItem(key, value);
        if (key.includes('code_verifier')) {
          console.log(`Set ${key} in storage`);
          
          // Also store in other locations for redundancy
          if (key === 'supabase_code_verifier') {
            sessionStorage.setItem('supabase_code_verifier', value);
            sessionStorage.setItem('pkce_code_verifier', value);
            localStorage.setItem('pkce_code_verifier', value);
          }
        }
      },
      removeItem: (key) => {
        if (typeof window === 'undefined') return;
        
        localStorage.removeItem(key);
        if (key.includes('code_verifier')) {
          console.log(`Removed ${key} from storage`);
          
          // Clean up all potential storage locations
          if (key === 'supabase_code_verifier') {
            sessionStorage.removeItem('supabase_code_verifier');
            sessionStorage.removeItem('pkce_code_verifier');
            localStorage.removeItem('pkce_code_verifier');
          }
        }
      }
    }
  },
  global: {
    fetch: debugFetch
  }
});

// Add debug logging for auth events
if (typeof window !== 'undefined') {
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session ? 'Has session' : 'No session');
  });
}

// USERS / CUSTOMERS

export async function getUsers() {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }
  
  return data || [];
}

export async function getCustomers() {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_type', 'customer')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
  
  return data || [];
}

export async function getUserById(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }
  
  return data;
}

// SHIPMENTS

export async function getShipments() {
  const { data, error } = await supabase
    .from('shipments')
    .select(`
      *,
      user_profiles:customer_id (name, email)
    `)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching shipments:', error);
    return [];
  }
  
  return data || [];
}

export async function getShipmentById(shipmentId) {
  const { data, error } = await supabase
    .from('shipments')
    .select(`
      *,
      user_profiles:customer_id (name, email),
      shipment_history (*)
    `)
    .eq('id', shipmentId)
    .single();
  
  if (error) {
    console.error('Error fetching shipment:', error);
    return null;
  }
  
  return data;
}

export async function getShipmentsByCustomerId(customerId) {
  const { data, error } = await supabase
    .from('shipments')
    .select('*')
    .eq('customer_id', customerId)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching customer shipments:', error);
    return [];
  }
  
  return data || [];
}

export async function updateShipmentStatus(shipmentId, status, location = null) {
  // First update the shipment
  const { data, error } = await supabase
    .from('shipments')
    .update({
      status: status,
      current_location: location,
      updated_at: new Date().toISOString()
    })
    .eq('id', shipmentId)
    .select();
  
  if (error) {
    console.error('Error updating shipment status:', error);
    return null;
  }
  
  // Then add an entry to shipment history
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  
  const { error: historyError } = await supabase
    .from('shipment_history')
    .insert({
      shipment_id: shipmentId,
      status: status,
      location: location,
      notes: `Status updated to ${status}`,
      created_by: user?.id
    });
  
  if (historyError) {
    console.error('Error adding shipment history:', historyError);
  }
  
  return data[0];
}

// NOTIFICATIONS

export async function getNotifications() {
  const { data, error } = await supabase
    .from('notifications')
    .select(`
      *,
      user_profiles:recipient_id (name, email)
    `)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
  
  return data || [];
}

export async function getUnreadNotificationsCount() {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('is_read', false);
  
  if (error) {
    console.error('Error counting unread notifications:', error);
    return 0;
  }
  
  return count || 0;
}

export async function markNotificationAsRead(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  
  if (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
  
  return true;
}

export async function createNotification(title, message, type, recipientId) {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      title,
      message,
      type,
      recipient_id: recipientId,
      is_read: false
    })
    .select();
  
  if (error) {
    console.error('Error creating notification:', error);
    return null;
  }
  
  return data[0];
}

// ANALYTICS

export async function getShipmentAnalytics(period = 'week') {
  let timeFrame;
  
  switch (period) {
    case 'day':
      timeFrame = '1 day';
      break;
    case 'week':
      timeFrame = '7 days';
      break;
    case 'month':
      timeFrame = '30 days';
      break;
    case 'year':
      timeFrame = '365 days';
      break;
    default:
      timeFrame = '7 days';
  }
  
  const { data, error } = await supabase
    .from('shipment_analytics')
    .select('*')
    .gte('date', new Date(Date.now() - (24 * 60 * 60 * 1000 * parseInt(timeFrame.split(' ')[0]))).toISOString())
    .order('date', { ascending: true });
  
  if (error) {
    console.error('Error fetching analytics:', error);
    return [];
  }
  
  return data || [];
}

export async function getCustomerGrowth(period = 'month') {
  const { data, error } = await supabase
    .rpc('get_new_customers_by_period', { period_type: period });
  
  if (error) {
    console.error('Error fetching customer growth:', error);
    return [];
  }
  
  return data || [];
}

export async function getDashboardStats() {
  // Get customers count
  const { count: customersCount, error: customersError } = await supabase
    .from('user_profiles')
    .select('*', { count: 'exact', head: true })
    .eq('user_type', 'customer');
  
  // Get total shipments
  const { count: shipmentsCount, error: shipmentsError } = await supabase
    .from('shipments')
    .select('*', { count: 'exact', head: true });
  
  // Get active shipments (in transit)
  const { count: activeShipmentsCount, error: activeShipmentsError } = await supabase
    .from('shipments')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'in_transit');
  
  // Get total revenue
  const { data: revenueData, error: revenueError } = await supabase
    .from('shipments')
    .select('price')
    .not('status', 'eq', 'cancelled');
    
  let totalRevenue = 0;
  if (revenueData) {
    totalRevenue = revenueData.reduce((sum, shipment) => sum + parseFloat(shipment.price), 0);
  }
  
  return {
    customersCount: customersCount || 0,
    shipmentsCount: shipmentsCount || 0,
    activeShipmentsCount: activeShipmentsCount || 0,
    totalRevenue
  };
}

export async function getAdminSettings(adminId) {
  const { data, error } = await supabase
    .from('admin_settings')
    .select('*')
    .eq('admin_id', adminId)
    .single();
  
  if (error) {
    console.error('Error fetching admin settings:', error);
    return null;
  }
  
  return data;
}

export async function updateAdminSettings(adminId, settings) {
  const { data, error } = await supabase
    .from('admin_settings')
    .update(settings)
    .eq('admin_id', adminId)
    .select();
  
  if (error) {
    console.error('Error updating admin settings:', error);
    return null;
  }
  
  return data[0];
} 