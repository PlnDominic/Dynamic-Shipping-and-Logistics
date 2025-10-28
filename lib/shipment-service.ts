import supabase from './supabase';

// Define types for shipment data
export type ShipmentStats = {
  activeShipments: number;
  deliveredShipments: number;
};

// Helper function to refresh the auth token when needed
async function refreshAuthToken(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) {
      console.error('Error refreshing auth token:', error);
      return false;
    }
    return !!data.session;
  } catch (error) {
    console.error('Exception refreshing auth token:', error);
    return false;
  }
}

/**
 * Get shipment statistics for the current user
 * @param userId The ID of the current user
 * @returns Statistics about active shipments and delivered shipments
 */
export async function getShipmentStats(userId: string): Promise<ShipmentStats> {
  try {
    console.log('Getting shipment stats for user:', userId);
    
    // Try to get the current session first
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      console.log('No active session found, attempting to refresh');
      const { data } = await supabase.auth.refreshSession();
      
      if (!data.session) {
        console.log('Failed to refresh session, falling back to manual stats');
        return getShipmentStatsManual(userId);
      }
    }
    
    // With a confirmed session, try the RPC call
    console.log('Session confirmed, making RPC call');
    const { data, error } = await supabase
      .rpc('get_shipment_stats', { user_uuid: userId });

    if (error) {
      console.error('Error fetching shipment stats:', error);
      
      // If it's an authentication error, try one refresh
      if (error.message && error.message.includes('Authentication')) {
        console.log('Authentication error, attempting final refresh');
        
        const { data: refreshData } = await supabase.auth.refreshSession();
        
        if (refreshData.session) {
          // One more attempt with fresh session
          console.log('Final session refresh successful, retrying RPC');
          const { data: retryData, error: retryError } = await supabase
            .rpc('get_shipment_stats', { user_uuid: userId });
            
          if (retryError) {
            console.error('Error after final refresh:', retryError);
            return getShipmentStatsManual(userId);
          }
          
          if (!retryData || retryData.length === 0) {
            return {
              activeShipments: 0,
              deliveredShipments: 0
            };
          }
          
          return {
            activeShipments: retryData[0].active_shipments,
            deliveredShipments: retryData[0].delivered_shipments
          };
        }
      }
      
      // Fall back to manual calculation
      console.log('Falling back to manual shipment stats calculation');
      return getShipmentStatsManual(userId);
    }

    // If no data or data is empty array, return default values
    if (!data || data.length === 0) {
      return {
        activeShipments: 0,
        deliveredShipments: 0
      };
    }

    return {
      activeShipments: data[0].active_shipments,
      deliveredShipments: data[0].delivered_shipments
    };
  } catch (error) {
    console.error('Exception fetching shipment stats:', error);
    
    // Return default values on error
    return {
      activeShipments: 0,
      deliveredShipments: 0
    };
  }
}

/**
 * Manual alternative when RPC function isn't available
 */
export async function getShipmentStatsManual(userId: string): Promise<ShipmentStats> {
  try {
    // Get active shipments count (in transit or processing)
    const { data: activeData, error: activeError } = await supabase
      .from('shipments')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .in('status', ['Processing', 'In Transit']);

    if (activeError) {
      console.error('Error fetching active shipments:', activeError);
      throw activeError;
    }

    // Get delivered shipments in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Ensure we're using the current date, not a future date
    const currentDate = new Date();
    
    console.log('Date range for delivered shipments query:', {
      thirtyDaysAgo: thirtyDaysAgo.toISOString(),
      currentDate: currentDate.toISOString()
    });

    // Use lte (less than or equal) with current date to ensure we don't query future dates
    const { data: deliveredData, error: deliveredError } = await supabase
      .from('shipments')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .eq('status', 'Delivered')
      .gte('actual_delivery', thirtyDaysAgo.toISOString())
      .lte('actual_delivery', currentDate.toISOString());

    if (deliveredError) {
      console.error('Error fetching delivered shipments:', deliveredError);
      throw deliveredError;
    }

    return {
      activeShipments: activeData.length,
      deliveredShipments: deliveredData.length
    };
  } catch (error) {
    console.error('Exception in manual shipment stats calculation:', error);
    
    // Return default values on error
    return {
      activeShipments: 0,
      deliveredShipments: 0
    };
  }
}
