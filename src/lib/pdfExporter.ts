import { PDFDocument } from 'pdf-lib';
import { JobCard } from '../types';

/**
 * Creates a merged PDF containing only the pages corresponding to the target job cards.
 */
export async function generateFilteredPdf(
  fileMap: Map<string, ArrayBuffer>, // fileId -> ArrayBuffer
  cardsToExport: JobCard[],
  outputFilename: string = 'Filtered_Job_Cards.pdf'
): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  // Cache loaded PDFDocument instances to avoid re-parsing same PDF multiple times
  const pdfDocCache = new Map<string, PDFDocument>();

  for (const card of cardsToExport) {
    const arrayBuffer = fileMap.get(card.fileId);
    if (!arrayBuffer || arrayBuffer.byteLength === 0) continue;

    let sourcePdf = pdfDocCache.get(card.fileId);
    if (!sourcePdf) {
      // Pass a fresh copy to pdf-lib so it doesn't mutate or detach arrayBuffer
      sourcePdf = await PDFDocument.load(arrayBuffer.slice(0));
      pdfDocCache.set(card.fileId, sourcePdf);
    }

    // PDFDocument pages are 0-indexed in pdf-lib
    const pageIndex = card.pageNumber - 1;
    if (pageIndex >= 0 && pageIndex < sourcePdf.getPageCount()) {
      const [copiedPage] = await mergedPdf.copyPages(sourcePdf, [pageIndex]);
      mergedPdf.addPage(copiedPage);
    }
  }

  const mergedPdfBytes = await mergedPdf.save();
  return mergedPdfBytes;
}

/**
 * Utility to trigger browser file download for Uint8Array or Blob
 */
export function downloadFile(data: Uint8Array | Blob, filename: string, mimeType: string = 'application/pdf') {
  const blob = data instanceof Blob ? data : new Blob([data as any], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Utility to print merged PDF directly using browser print dialog
 */
export function printPdf(data: Uint8Array | Blob) {
  const blob = data instanceof Blob ? data : new Blob([data as any], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  // Create a hidden iframe for clean silent print dialog
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.src = url;

  document.body.appendChild(iframe);

  iframe.onload = () => {
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        console.warn('Iframe print failed, fallback to new tab:', e);
        window.open(url, '_blank');
      }
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
        URL.revokeObjectURL(url);
      }, 3000);
    }, 400);
  };
}
