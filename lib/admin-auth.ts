import supabase from './supabase';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
}

export interface AdminAuthResult {
  success: boolean;
  user?: AdminUser | null;
  error?: string;
}

/**
 * Authenticates an admin user
 * This function only uses hardcoded credentials to avoid any issues with RPC calls
 */
export async function authenticateAdmin(email: string, password: string): Promise<AdminAuthResult> {
  try {
    console.log("Authenticating admin:", email);
    
    // Development admin authentication
    if (process.env.NODE_ENV === 'development' && 
        email === 'admin@example.com' && 
        password === 'admin123') {
      
      console.log("Using development admin authentication");
      
      // Create a development admin user
      const adminUser: AdminUser = {
        id: "dev-admin-id",
        email: "admin@example.com",
        name: "Admin User",
        role: "super_admin"
      };
      
      // Save to localStorage
      saveAdminUser(adminUser);
      
      return {
        success: true,
        user: adminUser
      };
    }
    
    // Production admin authentication
    if (email === 'admin@dynamicshippingandlogistics.com' && 
        password === 'Wisdom@123') {
      
      console.log("Using production admin authentication");
      
      // Create a production admin user
      const adminUser: AdminUser = {
        id: "prod-admin-id",
        email: "admin@dynamicshippingandlogistics.com",
        name: "Admin User",
        role: "super_admin"
      };
      
      // Save to localStorage
      saveAdminUser(adminUser);
      
      console.log("Admin authentication successful");
      
      return {
        success: true,
        user: adminUser
      };
    }
    
    // If not a known admin, return error
    console.log("Unknown admin credentials");
    return {
      success: false,
      error: "Invalid admin credentials"
    };
    
  } catch (error) {
    console.error("Error authenticating admin:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown authentication error"
    };
  }
}

/**
 * Saves admin user to localStorage
 */
export function saveAdminUser(adminUser: AdminUser): void {
  console.log("Saving admin user to localStorage:", adminUser.email);
  localStorage.setItem("adminUser", JSON.stringify(adminUser));
}

/**
 * Gets the admin user from localStorage
 */
export function getAdminUser(): AdminUser | null {
  if (typeof window === 'undefined') return null;
  
  const adminUser = localStorage.getItem("adminUser");
  
  if (!adminUser) {
    return null;
  }
  
  try {
    return JSON.parse(adminUser) as AdminUser;
  } catch {
    return null;
  }
}

/**
 * Clears the admin user from localStorage
 */
export function clearAdminUser(): void {
  localStorage.removeItem("adminUser");
}

/**
 * Checks if the current user is authenticated as an admin
 */
export function isAdminAuthenticated(): boolean {
  return getAdminUser() !== null;
}

/**
 * Logs out an admin user
 */
export function logoutAdmin(): void {
  clearAdminUser();
} 