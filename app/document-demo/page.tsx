"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DocumentPreview from "@/components/document-preview";
import AuthGuard from "@/components/auth-guard";
import { DashboardNavbar } from "@/components/dashboard-navbar";

const sampleDocuments = [
  {
    name: "Sample Invoice",
    type: "Invoice",
    url: "https://www.africau.edu/images/default/sample.pdf",
    description: "A sample invoice document for demonstration purposes"
  },
  {
    name: "Document Example",
    type: "Contract",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    description: "Sample contract document for demonstration"
  },
  {
    name: "Shipping Document",
    type: "Shipping",
    url: "https://documentcloud.adobe.com/view-sdk-demo/PDFs/Bodea Brochure.pdf",
    description: "Example of a shipping document with multiple pages"
  }
];

export default function DocumentDemoPage() {
  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
        <DashboardNavbar />
        <div className="container mx-auto py-10">
          <h1 className="text-3xl font-bold mb-8">Document Viewer Demo</h1>
          <p className="text-lg mb-8">
            This page demonstrates the document preview component with zoom functionality.
            Click on any of the "View" buttons to open the document viewer dialog.
          </p>
          
          <Tabs defaultValue="cards" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="cards">Card View</TabsTrigger>
              <TabsTrigger value="list">List View</TabsTrigger>
            </TabsList>
            
            <TabsContent value="cards" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sampleDocuments.map((doc, index) => (
                  <Card key={index} className="overflow-hidden">
                    <CardHeader className="bg-muted/30">
                      <CardTitle>{doc.name}</CardTitle>
                      <CardDescription>{doc.type}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <p className="text-sm text-muted-foreground mb-4">{doc.description}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <DocumentPreview 
                        documentUrl={doc.url}
                        documentName={doc.name}
                        documentType={doc.type}
                        variant="button"
                      />
                      
                      <DocumentPreview 
                        documentUrl={doc.url}
                        documentName={doc.name}
                        documentType={doc.type}
                        variant="icon"
                      />
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="list">
              <div className="rounded-md border overflow-hidden">
                <div className="bg-muted/50 p-4 grid grid-cols-3 gap-4 font-medium">
                  <div>Document</div>
                  <div>Type</div>
                  <div className="text-right">Actions</div>
                </div>
                
                {sampleDocuments.map((doc, index) => (
                  <div 
                    key={index} 
                    className={`p-4 grid grid-cols-3 gap-4 items-center ${
                      index !== sampleDocuments.length - 1 ? "border-b" : ""
                    }`}
                  >
                    <div>
                      <p className="font-medium">{doc.name}</p>
                      <p className="text-sm text-muted-foreground">{doc.description}</p>
                    </div>
                    <div>{doc.type}</div>
                    <div className="flex justify-end gap-2">
                      <DocumentPreview 
                        documentUrl={doc.url}
                        documentName={doc.name}
                        documentType={doc.type}
                        variant="button"
                      />
                      
                      <DocumentPreview 
                        documentUrl={doc.url}
                        documentName={doc.name}
                        documentType={doc.type}
                        variant="link"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="mt-16 p-6 border rounded-lg bg-muted/20">
            <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
            <p className="mb-4">
              Import the DocumentPreview component and use it in your components:
            </p>
            <pre className="bg-muted p-4 rounded-md overflow-x-auto">
              {`import DocumentPreview from "@/components/document-preview";

// In your component:
<DocumentPreview 
  documentUrl="https://example.com/document.pdf"
  documentName="Example Document"
  documentType="PDF"
  variant="button" // Options: "button", "icon", or "link"
/>`}
            </pre>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
} 