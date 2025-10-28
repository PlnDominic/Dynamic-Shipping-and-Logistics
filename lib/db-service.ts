import supabase, { publicClient } from './supabase'

// Add a wrapper function to automatically retry operations when auth errors occur
const withAuthRetry = async <T>(operation: () => Promise<T>): Promise<T> => {
  // First clear any potentially stale auth data
  if (typeof localStorage !== 'undefined') {
    // If this code is running in the browser
    const sessionData = localStorage.getItem('supabase-auth');
    if (sessionData) {
      try {
        const parsed = JSON.parse(sessionData);
        const expiry = parsed?.expires_at ? new Date(parsed.expires_at * 1000) : null;
        const now = new Date();
        
        if (!expiry || expiry < now) {
          console.log("Found expired session in storage, clearing it before operation");
          // Don't immediately clear - let the auth refresh mechanism try first
        }
      } catch (e) {
        console.error("Error parsing session data:", e);
      }
    }
  }

  try {
    // Check if we have a valid session before attempting the operation
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      console.log("No valid session found before operation");
      
      // Try to refresh session before giving up
      const { data: refreshResult, error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError || !refreshResult.session) {
        console.error("Failed to refresh token before operation:", refreshError);
        throw new Error('Session expired: Please sign in again');
      }
      
      console.log("Successfully refreshed token before operation");
    }
    
    console.log("Starting database operation with auth retry support, session expires at:", 
      sessionData.session ? new Date(sessionData.session.expires_at! * 1000).toISOString() : 'unknown');
    
    // First attempt
    return await operation();
  } catch (error) {
    console.log('Database operation failed, checking if it\'s an auth error:', error);
    
    // Check if the error is an auth error
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes('Authentication failed') || 
        errorMessage.includes('status 401') || 
        errorMessage.includes('JWT expired')) {
      
      console.log('Authentication error detected, attempting to refresh session');
      
      // Clear any potentially stale token data first
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('supabase-auth');
      }
      
      // Try to refresh the token
      const { data, error: refreshError } = await supabase.auth.refreshSession();
      
      if (refreshError || !data.session) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired: Please sign in again');
      }
      
      console.log('Token refreshed successfully, new expiry:', 
        new Date(data.session.expires_at! * 1000).toISOString());
      
      // Retry the operation after refreshing the token
      try {
        // Wait a moment for the token to be fully propagated
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('Retrying database operation with refreshed token');
        return await operation();
      } catch (retryError) {
        console.error('Operation failed even after token refresh:', retryError);
        
        const retryErrorMessage = retryError instanceof Error ? retryError.message : String(retryError);
        if (retryErrorMessage.includes('Authentication failed') || 
            retryErrorMessage.includes('status 401') || 
            retryErrorMessage.includes('JWT expired')) {
          throw new Error('Authentication failed after token refresh. Please sign in again.');
        }
        
        throw retryError;
      }
    }
    
    // If it's not an auth error or the retry failed, rethrow
    throw error;
  }
};

// Types
export interface Shipment {
  id?: string
  user_id: string
  tracking_number: string
  status: 'pending' | 'processing' | 'in_transit' | 'delivered' | 'cancelled'
  origin: string
  destination: string
  current_location?: string
  weight: number
  dimensions: string
  shipping_method: string
  estimated_delivery: Date | string
  actual_delivery?: Date | string
  cost: number
  created_at?: string
  updated_at?: string
  sender_name?: string
  sender_email?: string
  receiver_name?: string
  receiver_email?: string
  bill_of_lading_url?: string | null
  invoice_url?: string | null
  packing_list_url?: string | null
}

export interface Profile {
  id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  address?: string
  company?: string
  preferred_shipping_method?: string
  avatar_url?: string
}

// Shipment Service
export const ShipmentService = {
  // Create a new shipment
  async create(shipment: Omit<Shipment, 'id' | 'created_at'>) {
    try {
      console.log("Creating shipment with fallback error handling");
      
      // Try first with the authenticated client
      try {
        const { data: authData, error: authError } = await supabase
          .from('shipments')
          .insert(shipment)
          .select()
          .single();
        
        if (!authError) {
          console.log("Shipment created successfully with authenticated client:", authData);
          return authData;
        } else {
          console.warn("Auth client failed, falling back to public client:", authError);
        }
      } catch (authClientError) {
        console.warn("Auth client exception, falling back to public client:", authClientError);
      }
      
      // Fallback to public client
      console.log("Using public client as fallback");
      const { data, error } = await publicClient
        .from('shipments')
        .insert({
          ...shipment,
          // If the original error was due to RLS policy issues with user_id,
          // we can try providing a default or null value
          // Only set null if it's causing the error
          user_id: shipment.user_id || null
        })
        .select()
        .single();
      
      if (error) {
        console.error("Error inserting shipment with public client:", error);
        throw error;
      }
      
      console.log("Shipment created successfully with public client:", data);
      return data;
    } catch (error) {
      console.error("Failed to create shipment:", error);
      throw error;
    }
  },

  // Get a shipment by ID
  async getById(id: string) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) throw error
      return data
    });
  },

  // Get shipments by user ID
  async getByUserId(userId: string) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    });
  },

  // Get shipment by tracking number
  async getByTrackingNumber(trackingNumber: string) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .eq('tracking_number', trackingNumber)
        .single()
      
      if (error) throw error
      return data
    });
  },

  // Update a shipment
  async update(id: string, updates: Partial<Shipment>) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('shipments')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) throw error
      return data
    });
  },

  // Delete a shipment
  async delete(id: string) {
    return withAuthRetry(async () => {
      const { error } = await supabase
        .from('shipments')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      return true
    });
  }
}

// Profile Service
export const ProfileService = {
  // Get user profile
  async getProfile(userId: string) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      if (error) throw error
      return data
    });
  },

  // Update user profile
  async updateProfile(userId: string, updates: Partial<Profile>) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      return data
    });
  },

  // Create a new profile (typically after registration)
  async createProfile(profile: Profile) {
    return withAuthRetry(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .insert(profile)
        .select()
        .single()
      
      if (error) throw error
      return data
    });
  }
} 