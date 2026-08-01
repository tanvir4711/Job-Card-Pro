import * as pdfjsLib from 'pdfjs-dist';

// Configure pdfjs worker for Vite environment
if (typeof window !== 'undefined') {
  // Use cdnjs worker that matches pdfjs version or fallback
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
}

export { pdfjsLib };
