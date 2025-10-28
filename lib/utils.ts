import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates a unique tracking number for shipments
 * Format: DSL-YYYYMMDD-XXXXX (where XXXXX is a random 5-digit number)
 */
export function generateTrackingNumber(): string {
  const prefix = 'DSL'
  const date = new Date()
  const dateString = date.getFullYear().toString() +
    (date.getMonth() + 1).toString().padStart(2, '0') +
    date.getDate().toString().padStart(2, '0')
  const randomDigits = Math.floor(10000 + Math.random() * 90000).toString()
  
  return `${prefix}-${dateString}-${randomDigits}`
}

/**
 * Converts a Supabase storage URL to a proxied blob URL for better browser compatibility
 * This helps prevent CORS issues and improves PDF rendering
 */
export async function getProxiedDocumentUrl(url: string): Promise<string> {
  try {
    // First try direct fetching with CORS mode
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/pdf,application/octet-stream',
      },
      mode: 'cors', // Explicit CORS mode
      credentials: 'same-origin',
      cache: 'force-cache', // Cache the response to avoid multiple fetches
    });
    
    if (!response.ok) {
      // If direct fetch fails, try adding download parameter to URL
      const downloadUrl = new URL(url);
      downloadUrl.searchParams.append('download', 'true');
      
      const downloadResponse = await fetch(downloadUrl.toString(), {
        method: 'GET',
        mode: 'cors',
        credentials: 'same-origin',
        cache: 'force-cache',
      });
      
      if (!downloadResponse.ok) {
        throw new Error(`Failed to fetch document: ${response.status}`);
      }
      
      const blob = await downloadResponse.blob();
      return URL.createObjectURL(blob);
    }
    
    // Create a blob from the response
    const blob = await response.blob();
    
    // Create a blob URL that can be used locally
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error proxying document:', error);
    // If proxying fails, return the original URL as fallback
    
    // Try adding download parameter to original URL
    try {
      const downloadUrl = new URL(url);
      downloadUrl.searchParams.append('download', 'true');
      return downloadUrl.toString();
    } catch (err) {
      // If URL parsing fails, return original
      return url;
    }
  }
}

/**
 * Extracts the filename from a Supabase storage URL
 */
export function getDocumentFilename(url: string): string {
  try {
    // First check if there's a filename parameter in the URL
    const urlObj = new URL(url);
    if (urlObj.searchParams.has('filename')) {
      const filenameParam = urlObj.searchParams.get('filename');
      if (filenameParam && filenameParam.length > 0) {
        return filenameParam;
      }
    }
    
    // Extract the filename from the URL path
    const pathParts = urlObj.pathname.split('/');
    let filename = pathParts[pathParts.length - 1];
    
    // Remove query parameters if present in the filename
    filename = filename.split('?')[0];
    
    // Decode any URL-encoded characters
    filename = decodeURIComponent(filename);
    
    // Sanitize filename - ensure it's not empty and has an extension
    if (!filename || filename === '' || filename === '/') {
      return 'document.pdf';
    }
    
    // Add .pdf extension if no extension exists
    if (!filename.includes('.')) {
      filename += '.pdf';
    }
    
    return filename;
  } catch (error) {
    console.error('Error extracting filename:', error);
    // Return a generic name if extraction fails
    return 'document.pdf';
  }
}

/**
 * Creates a properly formatted download URL with the correct filename
 */
export function createDownloadUrl(url: string, filename: string): string {
  try {
    const downloadUrl = new URL(url);
    
    // Clear any existing parameters first
    Array.from(downloadUrl.searchParams.keys()).forEach(key => {
      downloadUrl.searchParams.delete(key);
    });
    
    // Add a timestamp to avoid caching issues
    downloadUrl.searchParams.set('t', Date.now().toString());
    
    // Make sure we have a valid filename
    const sanitizedFilename = filename || getDocumentFilename(url);
    
    // Add the download parameter (true for actual download)
    downloadUrl.searchParams.set('download', 'true');
    
    // Add the filename parameter (for proper naming)
    downloadUrl.searchParams.set('filename', sanitizedFilename);

    // Log the final URL for debugging
    console.log(`Created download URL for ${sanitizedFilename}:`, downloadUrl.toString());
    
    return downloadUrl.toString();
  } catch (err) {
    console.error('Error creating download URL:', err);
    
    // As fallback, try to at least add download=true
    try {
      if (url.includes('?')) {
        return `${url}&download=true&filename=${encodeURIComponent(filename || 'document.pdf')}`;
      } else {
        return `${url}?download=true&filename=${encodeURIComponent(filename || 'document.pdf')}`;
      }
    } catch (fallbackErr) {
      return url;
    }
  }
}

/**
 * Creates a properly formatted view URL
 */
export function createViewUrl(url: string): string {
  try {
    const viewUrl = new URL(url);
    
    // Clear any existing parameters first
    Array.from(viewUrl.searchParams.keys()).forEach(key => {
      viewUrl.searchParams.delete(key);
    });
    
    // Add a timestamp to avoid caching issues
    viewUrl.searchParams.set('t', Date.now().toString());
    
    // Add view parameter
    viewUrl.searchParams.set('view', 'true');
    
    return viewUrl.toString();
  } catch (err) {
    console.error('Error creating view URL:', err);
    return url;
  }
}
