"use client";

import { useEffect, useState } from "react";

export default function DirectAdminLogin() {
  const [status, setStatus] = useState("Logging you in...");
  
  useEffect(() => {
    try {
      // Create admin user
      const adminUser = {
        id: "direct-admin-id",
        email: "admin@dynamicshippingandlogistics.com",
        name: "Admin User",
        role: "super_admin"
      };
      
      // Save to localStorage
      localStorage.setItem("adminUser", JSON.stringify(adminUser));
      
      // Add a small delay before redirect
      setTimeout(() => {
        // Direct navigation to admin
        window.location.href = "/admin";
      }, 500);
      
    } catch (error) {
      console.error("Error during direct login:", error);
      setStatus("Error occurred. Please try again.");
    }
  }, []);
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg text-center max-w-md">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 dark:border-blue-400 border-t-transparent rounded-full mx-auto mb-6"></div>
        <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Admin Access</h1>
        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">{status}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          You will be redirected to the admin dashboard momentarily...
        </p>
      </div>
    </div>
  );
} 