import { pdfjsLib } from './pdfWorker';
import { JobCard, ParsedFile } from '../types';

/**
 * Standard regex patterns for extracting Employee Codes from text
 */
const DEFAULT_EMP_CODE_REGEXES = [
  /(?:Emp(?:loyee)?\s*(?:Code|ID|No|Num|Number|#)?|Staff\s*ID|Card\s*No)[\s:=#-]*([A-Za-z0-9\/-]{2,15})/i,
  /(?:ID|CODE|BADGE)[\s:=#-]+([A-Za-z0-9\/-]{3,12})/i,
  /\b(EMP[-_]?\d{3,8})\b/i,
  /\b(E[-_]?\d{4,8})\b/i,
];

function cleanNumberValue(val?: string): string | undefined {
  if (!val) return undefined;
  const trimmed = val.trim();
  const match = trimmed.match(/^(\d+(?:\.\d+)?)/);
  if (match) {
    return match[1];
  }
  return trimmed;
}

/**
 * Helper to extract field value by labels
 */
function extractByKeywords(text: string, keywords: string[]): string | undefined {
  for (const kw of keywords) {
    const regex = new RegExp(`${kw}[\\s:=#-]+([^\\n\\r,;]{1,40})`, 'i');
    const match = text.match(regex);
    if (match && match[1]) {
      return match[1].replace(/\s+/g, ' ').trim();
    }
  }
  return undefined;
}

/**
 * Parse single page text to JobCard object
 */
export function extractJobCardFromText(
  rawText: string,
  pageNumber: number,
  fileId: string,
  fileName: string,
  customRegex?: string
): JobCard {
  let empCode: string | undefined = undefined;

  // 1. Check custom regex if provided
  if (customRegex && customRegex.trim()) {
    try {
      const reg = new RegExp(customRegex, 'i');
      const match = rawText.match(reg);
      if (match) {
        empCode = (match[1] || match[0]).trim();
      }
    } catch {
      // invalid regex ignored
    }
  }

  // 2. Check standard regexes
  if (!empCode) {
    for (const reg of DEFAULT_EMP_CODE_REGEXES) {
      const match = rawText.match(reg);
      if (match && match[1]) {
        empCode = match[1].trim();
        break;
      }
    }
  }

  // 3. Fallback: Search line by line for keywords
  if (!empCode) {
    const lines = rawText.split('\n');
    for (const line of lines) {
      if (/emp|employee|code|staff|id/i.test(line)) {
        const parts = line.split(/[\s:=#-]+/);
        for (const p of parts) {
          const clean = p.trim();
          if (/^[A-Za-z0-9-]{3,12}$/.test(clean) && !/^(emp|employee|code|id|no|card|name|dept)$/i.test(clean)) {
            empCode = clean;
            break;
          }
        }
      }
      if (empCode) break;
    }
  }

  // 4. Final fallback if still missing
  if (!empCode) {
    empCode = `CARD-${pageNumber}`;
  }

  // Clean empCode uppercase formatting
  empCode = empCode.toUpperCase();

  // Extract other metadata
  const rawEmpName = extractByKeywords(rawText, ['Emp Name', 'Employee Name', 'Name', 'Staff Name']);
  let empName = rawEmpName
    ? rawEmpName
        .replace(/^(?:emp(?:loyee)?\s*)?name\s*[:#-]\s*/i, '')
        .replace(/^staff\s*name\s*[:#-]\s*/i, '')
        .replace(/\s+/g, ' ')
        .trim()
    : undefined;

  // Extract band
  let band = extractByKeywords(rawText, ['Band', 'Grade', 'Level', 'Emp Band', 'Job Band']);
  if (!band && rawText) {
    const bandMatch = rawText.match(/Band\s*[:#-]+\s*([A-Za-z0-9-]+)/i);
    if (bandMatch) {
      band = bandMatch[1].trim();
    }
  }
  if (band) {
    band = band.replace(/^band\s*[:#-]*\s*/i, '').trim();
    band = band.replace(/\s*(?:Section|Sec|Dept|Department|Designation|Desig)[\s:=#-].*$/i, '').trim();
  }

  // Extract section and department
  const rawDepartment = extractByKeywords(rawText, ['Department', 'Dept', 'Division']);
  const department = rawDepartment
    ? rawDepartment
        .replace(/\s*(?:Section|Sec|Designation|Desig|Join(?:ing)?\s*Date|DOJ|Band|Grade)[\s:=#-].*$/i, '')
        .trim()
    : undefined;

  const rawSection = extractByKeywords(rawText, ['Section', 'Sec', 'Sub-Dept', 'Unit', 'Sub Department']);
  let section = rawSection
    ? rawSection
        .replace(/^(?:section|sec|unit)\s*[:#-]\s*/i, '')
        .replace(/\s*(?:Designation|Desig|Join(?:ing)?\s*Date|DOJ|Band|Grade)[\s:=#-].*$/i, '')
        .trim()
    : department;

  if (!section && rawText) {
    const secMatch = rawText.match(/Section\s*[:#-]+\s*([^;\n\r]{1,35})/i);
    if (secMatch) {
      section = secMatch[1].replace(/\s*(?:Designation|Desig|Band|Grade|Dept)[\s:=#-].*$/i, '').trim();
    }
  }

  // Clean empName if Band or Section leaked into it
  if (empName) {
    empName = empName
      .replace(/\s*Band\s*[:#-].*$/i, '')
      .replace(/\s*Section\s*[:#-].*$/i, '')
      .replace(/\s*Dept(?:artment)?\s*[:#-].*$/i, '')
      .replace(/\s*Designation\s*[:#-].*$/i, '')
      .trim();
  }
  const datePeriod = extractByKeywords(rawText, ['Date', 'Period', 'Month', 'Pay Period', 'Work Date']);
  const totalHours = extractByKeywords(rawText, ['Total Hours', 'Hours Worked', 'Regular Hours', 'Work Hours', 'Total Hrs']);
  const overtimeHours =
    extractByKeywords(rawText, [
      'Over Time Hours',
      'Overtime Hours',
      'Over Time',
      'Overtime',
      'OT Hours',
      'OT Hr',
      'OT Time',
      'O.T. Hours',
      'O.T.',
      'OT',
    ]) ||
    (() => {
      const match = rawText.match(/Over\s*Time[\s:=#-]+([\d.]+(?:\s*Hr|\s*hrs|\s*hours)?)/i) || rawText.match(/\bOT[\s:=#-]+([\d.]+(?:\s*Hr|\s*hrs|\s*hours)?)/i);
      return match ? match[1].trim() : undefined;
    })();
  const presentDays = cleanNumberValue(extractByKeywords(rawText, ['Present Days', 'Present Day', 'Present', 'Total Days', 'Days Worked', 'Attn Days']));
  const shift = extractByKeywords(rawText, ['Shift', 'Timing', 'Work Shift']);
  
  const rawDesignation = extractByKeywords(rawText, ['Designation', 'Title', 'Role', 'Position', 'Desig', 'Post', 'Job Title']);
  const designation = rawDesignation
    ? rawDesignation
        .replace(/\s*(?:Join(?:ing)?\s*Date|Date\s*of\s*Joining|DOJ|Entry\s*Date|Release\s*Date|Band|Grade|Dept|Department|Section)[\s:=#-].*$/i, '')
        .trim()
    : undefined;

  const joinDate = extractByKeywords(rawText, ['Join Date', 'Joining Date', 'Date of Joining', 'DOJ', 'Entry Date']);
  
  const absentDaysRaw =
    extractByKeywords(rawText, ['Absent Days', 'Absent Day', 'Total Absent', 'Abs Days', 'Days Absent', 'Absent']) ||
    (() => {
      const match = rawText.match(/Absent[\s:=#-]+(\d+(?:\.\d+)?)/i);
      return match ? match[1] : undefined;
    })();
  const absentDays = cleanNumberValue(absentDaysRaw);

  const leaveDaysRaw =
    extractByKeywords(rawText, ['Leave Days', 'Leave Day', 'Leaves', 'Total Leave', 'Leave Taken', 'CL/SL']) ||
    (() => {
      const match = rawText.match(/Leave\s*Days?[\s:=#-]+(\d+(?:\.\d+)?)/i) || rawText.match(/Leave[\s:=#-]+(\d+(?:\.\d+)?)/i);
      return match ? match[1] : undefined;
    })();
  const leaveDays = cleanNumberValue(leaveDaysRaw);

  const weeklyHolidays = cleanNumberValue(extractByKeywords(rawText, ['Weekly Holiday', 'Weekly Off', 'Off Days', 'W/Off', 'WO', 'Weekend']));
  const holidays = cleanNumberValue(extractByKeywords(rawText, ['Festival Holiday', 'Holiday', 'Public Holiday', 'Holidays', 'PH', 'FH']));
  const lateHours = extractByKeywords(rawText, ['Late Hours', 'Late Time', 'Late Min', 'Late Count', 'Late Days', 'Late']);

  // Extract consecutive absent days specifically if explicitly noted
  const consecutiveAbsentDays = extractByKeywords(rawText, [
    'Consecutive Absent',
    '6 Days Absent',
    'Continuous Absent',
    'Uninformed Absent',
  ]);

  // Check if 6 consecutive days absent is explicitly detected
  const isConsecutive6DaysAbsent =
    Boolean(consecutiveAbsentDays && (consecutiveAbsentDays.includes('6') || /6\s*day/i.test(consecutiveAbsentDays))) ||
    /6\s*(?:consecutive|continuous)\s*days?\s*absent/i.test(rawText) ||
    /consecutive\s*absent\s*:\s*(?:6|[6-9]|\d{2,})/i.test(rawText);

  return {
    id: `${fileId}_p${pageNumber}`,
    fileId,
    fileName,
    pageNumber,
    empCode,
    empName,
    department,
    section,
    designation,
    band,
    joinDate,
    presentDays,
    absentDays,
    leaveDays,
    weeklyHolidays,
    holidays,
    totalHours,
    overtimeHours,
    lateHours,
    consecutiveAbsentDays: isConsecutive6DaysAbsent ? (consecutiveAbsentDays || '6 Days') : consecutiveAbsentDays,
    isConsecutive6DaysAbsent,
    shift,
    datePeriod,
    rawText,
  };
}

/**
 * Main function to parse a PDF file chunk-by-chunk for high performance
 */
export async function parsePdfFile(
  file: File,
  fileId: string,
  onProgress: (progress: number, totalPages: number) => void,
  customRegex?: string
): Promise<ParsedFile> {
  const arrayBuffer = await file.arrayBuffer();
  // Pass a cloned Uint8Array so pdfjs worker transfer doesn't detach arrayBuffer
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) });
  const pdfDoc = await loadingTask.promise;
  
  const pageCount = pdfDoc.numPages;
  const jobCards: JobCard[] = [];

  // Batch process pages in chunks to keep UI snappy and prevent memory bloat
  const CHUNK_SIZE = 20;
  let lastProgressUpdate = 0;

  for (let i = 1; i <= pageCount; i += CHUNK_SIZE) {
    const end = Math.min(i + CHUNK_SIZE - 1, pageCount);
    
    for (let pageNum = i; pageNum <= end; pageNum++) {
      let page: any = null;
      try {
        page = await pdfDoc.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        // Assemble text items into structured lines
        const items = textContent.items as any[];
        let fullText = '';
        let lastY: number | null = null;

        for (const item of items) {
          if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
            fullText += '\n';
          } else if (fullText.length > 0 && !fullText.endsWith('\n') && !fullText.endsWith(' ')) {
            fullText += ' ';
          }
          fullText += item.str;
          lastY = item.transform[5];
        }

        const card = extractJobCardFromText(fullText, pageNum, fileId, file.name, customRegex);
        jobCards.push(card);
      } catch (err) {
        console.error(`Error parsing page ${pageNum} in ${file.name}:`, err);
        // Fallback placeholder card
        jobCards.push({
          id: `${fileId}_p${pageNum}`,
          fileId,
          fileName: file.name,
          pageNumber: pageNum,
          empCode: `CARD-${pageNum}`,
          rawText: `Page ${pageNum} could not be read.`,
        });
      } finally {
        // Crucial memory cleanup for large PDFs (1,000 - 10,000+ pages)
        if (page && typeof page.cleanup === 'function') {
          try {
            page.cleanup();
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    }

    const currentProgress = Math.round((end / pageCount) * 100);
    const now = Date.now();
    // Throttle progress updates to avoid freezing React rendering loop
    if (now - lastProgressUpdate > 100 || currentProgress === 100 || end === pageCount) {
      onProgress(currentProgress, pageCount);
      lastProgressUpdate = now;
    }
    
    // Yield to main thread
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return {
    id: fileId,
    name: file.name,
    size: file.size,
    pageCount,
    uploadedAt: new Date(),
    jobCards,
    isProcessing: false,
    progress: 100,
  };
}

/**
 * Render single PDF page to a canvas or Data URL for previewing
 */
export async function renderPdfPageToDataUrl(
  fileArrayBuffer: ArrayBuffer,
  pageNumber: number,
  scale: number = 1.2
): Promise<string> {
  if (!fileArrayBuffer || fileArrayBuffer.byteLength === 0) {
    throw new Error('PDF file buffer is empty or detached.');
  }
  // ALWAYS create a fresh Uint8Array copy before passing to pdfjsLib.
  // PDF.js worker transfers the buffer to its Web Worker, which detaches the input ArrayBuffer.
  const dataCopy = new Uint8Array(fileArrayBuffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({ data: dataCopy });
  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(pageNumber);

  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.height = viewport.height;
  canvas.width = viewport.width;

  if (!context) {
    throw new Error('Canvas context unavailable');
  }

  await page.render({
    canvasContext: context,
    viewport,
    canvas,
  } as any).promise;

  return canvas.toDataURL('image/jpeg', 0.85);
}
