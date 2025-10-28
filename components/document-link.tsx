"use client";

import { FileIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getDocumentFilename } from "@/lib/utils";

interface DocumentLinkProps {
  documentUrl: string;
  documentType: string;
  variant?: "link" | "button" | "icon";
}

export default function DocumentLink({ 
  documentUrl, 
  documentType, 
  variant = "link" 
}: DocumentLinkProps) {
  const filename = getDocumentFilename(documentUrl);
  
  // Handle middle-click or ctrl/cmd+click to open in new tab
  const handleClick = (e: React.MouseEvent) => {
    // Let the browser handle it for special click types
    if (e.ctrlKey || e.metaKey || e.button === 1) {
      return;
    }
    
    // For normal clicks, open in a new tab
    e.preventDefault();
    window.open(documentUrl, '_blank');
  };
  
  if (variant === "icon") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <a 
              href={documentUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-8 h-8 text-gray-600 hover:text-primary-600 rounded hover:bg-gray-100"
            >
              <FileIcon className="h-4 w-4" />
              <span className="sr-only">View {documentType}</span>
            </a>
          </TooltipTrigger>
          <TooltipContent>
            <p>View {documentType}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  
  if (variant === "button") {
    return (
      <div className="flex gap-2">
        <Button 
          size="sm" 
          variant="outline" 
          asChild
        >
          <a 
            href={documentUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={handleClick}
            className="inline-flex items-center gap-1"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            <span>View</span>
          </a>
        </Button>
        <Button 
          size="sm" 
          variant="outline" 
          asChild
        >
          <a 
            href={documentUrl} 
            download={filename}
            className="inline-flex items-center gap-1"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span>Download</span>
          </a>
        </Button>
      </div>
    );
  }
  
  // Default link variant
  return (
    <a 
      href={documentUrl} 
      target="_blank" 
      rel="noopener noreferrer"
      onClick={handleClick}
      className="inline-flex items-center text-blue-600 hover:text-blue-800 hover:underline"
    >
      <FileIcon className="h-4 w-4 mr-1" />
      {documentType}
    </a>
  );
} 