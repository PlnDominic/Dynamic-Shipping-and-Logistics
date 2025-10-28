// Central configuration for PDF.js to ensure consistent versioning
import { pdfjs } from 'react-pdf';

// PDF.js version configuration
const PDF_VERSION = '4.8.69';

export const initializePdfJs = () => {
  if (typeof window !== 'undefined') {
    // Set the worker source URL
    const workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_VERSION}/pdf.worker.min.js`;
    pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
    
    // Preload the worker script to avoid CORS issues
    if (!window._pdfWorkerConfigured) {
      window._pdfWorkerConfigured = true;
      console.log(`Configuring PDF.js worker v${PDF_VERSION}`);
      
      const preloadWorker = () => {
        const script = document.createElement('script');
        script.src = workerSrc;
        script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
      };
      
      if (document.readyState === 'complete') {
        preloadWorker();
      } else {
        window.addEventListener('load', preloadWorker);
      }
    }
  }
};

// PDF Document options for optimized loading
export const getPdfOptions = (attempt: number = 0) => {
  const options = {
    0: { // Standard approach
      cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDF_VERSION}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDF_VERSION}/standard_fonts/`,
    },
    1: { // Fallback with disabled streaming
      cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDF_VERSION}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDF_VERSION}/standard_fonts/`,
      disableStream: true,
      disableAutoFetch: true,
    },
    2: { // Minimal options for maximum compatibility
      disableStream: true,
      disableAutoFetch: true,
      disableRange: true,
      isEvalSupported: false,
      disableFontFace: true,
    }
  }[attempt];
  
  return options;
};

// Type extension for Window object
declare global {
  interface Window {
    _pdfWorkerConfigured?: boolean;
  }
} 