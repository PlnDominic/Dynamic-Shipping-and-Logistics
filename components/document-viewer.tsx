"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { toast } from "sonner";

// Local helper functions to ensure proper downloads
function getExtensionFromUrl(url: string): string {
  // Extract file extension from URL or default to .pdf
  const urlParts = url.split('?')[0].split('#')[0].split('.');
  if (urlParts.length > 1) {
    return '.' + urlParts[urlParts.length - 1].toLowerCase();
  }
  return '.pdf'; // Default to PDF if no extension found
}

function getFilenameFromUrl(url: string): string {
  // Extract base filename from URL
  const urlPath = url.split('?')[0].split('#')[0];
  const pathParts = urlPath.split('/');
  const fileName = pathParts[pathParts.length - 1];
  
  // If filename has no extension, add one based on document type
  if (!fileName.includes('.')) {
    return fileName + getExtensionFromUrl(url);
  }
  
  return fileName;
}

interface DocumentViewerProps {
  documentUrl: string;
  documentType: string;
}

export default function DocumentViewer({ documentUrl, documentType }: DocumentViewerProps) {
  const [filename, setFilename] = useState<string>("");
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    // Generate appropriate filename with extension based on document type
    try {
      let documentFilename = getFilenameFromUrl(documentUrl);
      
      // Make sure filename includes document type and extension
      const extension = getExtensionFromUrl(documentUrl);
      const baseFilename = documentFilename.replace(extension, '');
      
      // Clean up the filename and ensure it has proper extension
      documentFilename = `${documentType.replace(/\s+/g, '_')}_${baseFilename}${extension}`;
      
      setFilename(documentFilename);
      console.log("Download filename:", documentFilename);
    } catch (err) {
      console.error("Error processing filename:", err);
      // Fallback to a safe default filename with type
      setFilename(`${documentType.replace(/\s+/g, '_')}_document.pdf`);
    }
  }, [documentUrl, documentType]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!documentUrl) return;
    
    setLoading(true);
    
    try {
      // Use fetch API to get the binary data with proper response handling
      const response = await fetch(documentUrl);
      
      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.status} ${response.statusText}`);
      }
      
      // Get the blob data
      const blob = await response.blob();
      
      // Create an object URL for the blob
      const objectUrl = URL.createObjectURL(blob);
      
      // Create a temporary link element to handle the download
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename; // Set the appropriate filename
      document.body.appendChild(link);
      
      // Trigger the download
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
      
      toast.success(`Downloading ${documentType}`);
    } catch (err) {
      console.error("Download error:", err);
      toast.error(`Failed to download ${documentType}`);
      
      // Fallback: try to open in new tab as a last resort
      window.open(documentUrl, '_blank');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      variant="link" 
      className="text-blue-600 hover:text-blue-800 hover:underline flex items-center p-0"
      onClick={handleDownload}
      disabled={loading}
    >
      <FileDown className="h-4 w-4 mr-1" />
      {loading ? "Downloading..." : "Download"}
    </Button>
  );
} 