import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

// Function to get all admin user IDs
export async function getAdminUserIds() {
  const supabase = createClientComponentClient();
  
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('user_type', 'admin');
    
    if (error) throw error;
    return data.map(admin => admin.id);
  } catch (error) {
    console.error('Error fetching admin users:', error);
    return [];
  }
}

// Create a notification for all admin users
export async function createAdminNotification(title: string, message: string, type: string = 'system') {
  const supabase = createClientComponentClient();
  const adminIds = await getAdminUserIds();
  
  if (adminIds.length === 0) {
    console.warn('No admin users found to send notifications to');
    return [];
  }
  
  try {
    // Create notifications for each admin user
    const notifications = adminIds.map(adminId => ({
      title,
      message,
      type,
      recipient_id: adminId,
      is_read: false
    }));
    
    const { data, error } = await supabase
      .from('notifications')
      .insert(notifications)
      .select();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating admin notifications:', error);
    return [];
  }
}

// Utility to create an "admin copy" of a user notification
export async function mirrorNotificationToAdmins(
  title: string, 
  message: string, 
  type: string, 
  originalRecipientId: string
) {
  const adminTitle = `[ADMIN COPY] ${title}`;
  const adminMessage = `${message} (Originally sent to user ${originalRecipientId})`;
  
  return createAdminNotification(adminTitle, adminMessage, type);
} 