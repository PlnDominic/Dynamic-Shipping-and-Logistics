"use client";

import { useState, useCallback } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import PdfLoader from "@/components/pdf-loader";

interface PdfViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentUrl: string;
  documentName?: string;
  documentType?: string;
}

export default function PdfViewerDialog({ 
  open, 
  onOpenChange, 
  documentUrl,
  documentName = "Document",
  documentType = "PDF"
}: PdfViewerDialogProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [error, setError] = useState<Error | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1.2);

  const handleLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setError(null);
  }, []);

  const handleLoadError = useCallback((error: Error) => {
    console.error("Error loading PDF:", error);
    setError(error);
  }, []);

  const handlePrevPage = useCallback(() => {
    setPageNumber(prevPageNumber => Math.max(prevPageNumber - 1, 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPageNumber(prevPageNumber => Math.min(prevPageNumber + 1, numPages));
  }, [numPages]);

  const handleZoomIn = useCallback(() => {
    setZoomLevel(prevZoom => Math.min(prevZoom + 0.2, 3.0));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel(prevZoom => Math.max(prevZoom - 0.2, 0.6));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoomLevel(1.2);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[90vw] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex flex-row items-center justify-between">
          <div>
            <DialogTitle>{documentName}</DialogTitle>
            <DialogDescription>
              {documentType} Document
            </DialogDescription>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onOpenChange(false)}
            className="absolute right-4 top-4"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </Button>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto p-4 my-4 bg-muted/30 rounded-md">
          {error ? (
            <div className="text-center p-10 text-destructive">
              <p>Failed to load document. Please try again later or download the file.</p>
              <p className="text-sm text-muted-foreground mt-2">{error.message}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <PdfLoader
                url={documentUrl}
                filename={documentName}
                pageNumber={pageNumber}
                setNumPages={setNumPages}
                onLoadSuccess={handleLoadSuccess}
                onLoadError={handleLoadError}
                scale={zoomLevel}
              />
              
              {/* Page navigation and zoom controls */}
              {numPages > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                  <div className="flex items-center space-x-2 bg-background rounded-md p-1 shadow-sm">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handlePrevPage}
                      disabled={pageNumber <= 1}
                      className="h-8 w-8"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="sr-only">Previous page</span>
                    </Button>
                    
                    <span className="text-sm mx-1">
                      {pageNumber} / {numPages}
                    </span>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleNextPage}
                      disabled={pageNumber >= numPages}
                      className="h-8 w-8"
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span className="sr-only">Next page</span>
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2 bg-background rounded-md p-1 shadow-sm">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 0.6}
                      className="h-8 w-8"
                    >
                      <ZoomOut className="h-4 w-4" />
                      <span className="sr-only">Zoom out</span>
                    </Button>
                    
                    <span className="text-sm mx-1 w-16 text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 3.0}
                      className="h-8 w-8"
                    >
                      <ZoomIn className="h-4 w-4" />
                      <span className="sr-only">Zoom in</span>
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleResetZoom}
                      className="h-8 w-8"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span className="sr-only">Reset zoom</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <DialogFooter className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {numPages > 0 ? (
              <>Document loaded successfully ({numPages} pages)</>
            ) : error ? (
              <>Error loading document</>
            ) : (
              <>Loading document...</>
            )}
          </div>
          
          <Button 
            variant="outline"
            className="gap-1"
            asChild
          >
            <a 
              href={documentUrl} 
              download={documentName} 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <Download className="h-4 w-4" />
              Download
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 