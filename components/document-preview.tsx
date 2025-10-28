"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Eye, FileText } from "lucide-react";
import PdfViewerDialog from "@/components/pdf-viewer-dialog";

interface DocumentPreviewProps {
  documentUrl: string;
  documentName?: string;
  documentType?: string;
  variant?: "icon" | "button" | "link";
}

export default function DocumentPreview({
  documentUrl,
  documentName = "Document",
  documentType = "PDF",
  variant = "button"
}: DocumentPreviewProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleOpenPreview = () => {
    setIsDialogOpen(true);
  };

  // Icon-only variant
  if (variant === "icon") {
    return (
      <>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleOpenPreview}
          className="h-8 w-8 rounded-full"
          title={`View ${documentType}`}
        >
          <Eye className="h-4 w-4" />
          <span className="sr-only">Preview document</span>
        </Button>

        <PdfViewerDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          documentUrl={documentUrl}
          documentName={documentName}
          documentType={documentType}
        />
      </>
    );
  }

  // Link variant
  if (variant === "link") {
    return (
      <>
        <Button
          variant="link"
          className="p-0 h-auto text-blue-600 hover:text-blue-800 hover:underline"
          onClick={handleOpenPreview}
        >
          <FileText className="h-4 w-4 mr-1" />
          View {documentType}
        </Button>

        <PdfViewerDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          documentUrl={documentUrl}
          documentName={documentName}
          documentType={documentType}
        />
      </>
    );
  }

  // Default button variant
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={handleOpenPreview}
        className="gap-1"
      >
        <Eye className="h-4 w-4" />
        View
      </Button>

      <PdfViewerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        documentUrl={documentUrl}
        documentName={documentName}
        documentType={documentType}
      />
    </>
  );
} 