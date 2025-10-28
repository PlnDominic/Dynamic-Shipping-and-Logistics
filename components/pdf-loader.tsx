"use client";

import { useState, useEffect } from "react";
import { Document, Page } from "react-pdf";
import { Button } from "@/components/ui/button";
import { createDownloadUrl } from "@/lib/utils";
import { initializePdfJs, getPdfOptions } from "@/lib/pdf-config";
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Initialize PDF.js
initializePdfJs();

interface PdfLoaderProps {
  url: string;
  filename: string;
  pageNumber: number;
  setNumPages: (numPages: number) => void;
  onLoadError: (error: Error) => void;
  onLoadSuccess: ({ numPages }: { numPages: number }) => void;
  scale?: number;
}

export default function PdfLoader({ 
  url, 
  filename, 
  pageNumber, 
  setNumPages,
  onLoadError,
  onLoadSuccess,
  scale = 1.2
}: PdfLoaderProps) {
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [preprocessedUrl, setPreprocessedUrl] = useState<string | null>(null);

  // Set up alternative URLs for fallback loading
  useEffect(() => {
    const setupAlternatives = async () => {
      try {
        // Use our utility function to create a proper download URL with filename
        const downloadUrl = createDownloadUrl(url, filename);
        setPreprocessedUrl(downloadUrl);
        console.log("Prepared URL for PDF loading:", downloadUrl);
      } catch (err) {
        console.error("Failed to preprocess URL:", err);
        setPreprocessedUrl(url);
      }
    };
    
    setupAlternatives();
  }, [url, filename]);

  // Reset local error and increment attempt counter when URL changes
  useEffect(() => {
    setLocalError(null);
    setLoadAttempt(0);
  }, [url]);

  // Try a different approach if first attempt fails
  useEffect(() => {
    if (loadAttempt === 1) {
      console.log("First PDF load attempt failed, trying alternate approach");
    }
  }, [loadAttempt]);

  const handleLoadError = (error: Error) => {
    console.error(`PDF load error (attempt ${loadAttempt + 1}):`, error);
    
    if (loadAttempt < 2) {
      // Try again with a different approach
      setLoadAttempt(prev => prev + 1);
    } else {
      // After multiple attempts, report the error
      setLocalError("Unable to load PDF after multiple attempts");
      onLoadError(error);
    }
  };

  // If we had local errors but want to try a different approach
  if (localError && loadAttempt < 2) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <p className="text-amber-600 mb-4">Having trouble loading the document...</p>
        <Button 
          variant="outline" 
          onClick={() => {
            setLocalError(null);
            setLoadAttempt(prev => prev + 1);
          }}
        >
          Try Again
        </Button>
      </div>
    );
  }

  // Get PDF options based on current attempt
  const options = getPdfOptions(loadAttempt);

  // Select URL based on attempt
  const fileUrl = preprocessedUrl || url;

  return (
    <Document
      file={fileUrl}
      onLoadSuccess={onLoadSuccess}
      onLoadError={handleLoadError}
      className="flex justify-center"
      loading={
        <div className="flex justify-center items-center py-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
      options={options}
    >
      {pageNumber && (
        <Page 
          key={`page_${pageNumber}_attempt_${loadAttempt}`}
          pageNumber={pageNumber} 
          scale={scale}
          renderTextLayer={loadAttempt < 2}
          renderAnnotationLayer={loadAttempt < 2}
          className="shadow-md"
        />
      )}
    </Document>
  );
} 