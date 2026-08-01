import * as XLSX from 'xlsx';
import { JobCard } from '../types';

export interface LastWorkingDateItem {
  slNo: number;
  empCode: string;
  empName: string;
  joinDate: string;
  designation: string;
  band: string;
  department: string;
  lastWorkingDate: string;
  lastWorkingTimestamp: number;
  consecutiveAbsentDays: number;
  originalCard: JobCard;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
};

/**
 * Parse date string into Date object timestamp for accurate date comparison
 */
export function parseDateTimestamp(dateStr: string): number {
  if (!dateStr || dateStr === 'N/A') return 0;
  
  // Format: 25 Jul 2026 or 25-Jul-2026 or 25/Jul/2026
  const textDateMatch = dateStr.match(/(\d{1,2})[\s\/\.-]+([A-Za-z]{3,9})[\s\/\.-]+(\d{2,4})/);
  if (textDateMatch) {
    const day = parseInt(textDateMatch[1], 10);
    const monthKey = textDateMatch[2].substring(0, 3).toLowerCase();
    let year = parseInt(textDateMatch[3], 10);
    if (year < 100) year += 2000;
    const monthIndex = MONTH_MAP[monthKey] ?? 0;
    return new Date(year, monthIndex, day).getTime();
  }

  // Format: 25/07/2026 or 25.07.2026 or 25-07-2026
  const numDateMatch = dateStr.match(/(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{2,4})/);
  if (numDateMatch) {
    const day = parseInt(numDateMatch[1], 10);
    const month = parseInt(numDateMatch[2], 10) - 1;
    let year = parseInt(numDateMatch[3], 10);
    if (year < 100) year += 2000;
    return new Date(year, month, day).getTime();
  }

  // Format: 2026-07-25
  const isoMatch = dateStr.match(/(\d{4})[\/\.-](\d{1,2})[\/\.-](\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1;
    const day = parseInt(isoMatch[3], 10);
    return new Date(year, month, day).getTime();
  }

  const parsed = Date.parse(dateStr);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Extract period end date timestamp from card.datePeriod or raw text
 */
export function extractPeriodEndDateTimestamp(card: JobCard): number {
  const textToSearch = (card.datePeriod || '') + ' ' + (card.rawText || '');
  
  // Match period end dates after "to", "-", "until" or in header lines
  const rangeMatch = textToSearch.match(/(?:to|-|until|--)\s*(\d{1,2}[\s\/\.-]+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\/\.-]+\d{2,4}|\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4}|\d{4}[\/\.-]\d{1,2}[\/\.-]\d{1,2})/i);
  
  if (rangeMatch && rangeMatch[1]) {
    const parsed = parseDateTimestamp(rangeMatch[1]);
    if (parsed > 0) return parsed;
  }

  return 0;
}

interface DailyRecord {
  dateStr: string;
  timestamp: number;
  isPresent: boolean;
}

const cardCache = new WeakMap<JobCard, {
  lastWorkingDate: string;
  lastWorkingTimestamp: number;
  consecutiveAbsentDays: number;
}>();

/**
 * Extract the last working date (where daily status was 'P') and calculate consecutive absent days.
 * Consecutive absent days = number of days immediately following the last working date (P)
 * up to the end of the attendance period recorded on the card.
 */
export function extractLastWorkingDateAndAbsents(card: JobCard): {
  lastWorkingDate: string;
  lastWorkingTimestamp: number;
  consecutiveAbsentDays: number;
} {
  if (cardCache.has(card)) {
    return cardCache.get(card)!;
  }

  if (!card.rawText) {
    const defaultAbsent = card.absentDays ? parseInt(card.absentDays, 10) : 0;
    const res = {
      lastWorkingDate: 'N/A',
      lastWorkingTimestamp: 0,
      consecutiveAbsentDays: defaultAbsent,
    };
    cardCache.set(card, res);
    return res;
  }

  const lines = card.rawText.split('\n');

  // Regex patterns for daily attendance date strings
  const dateRegexes = [
    /\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\b/i,
    /\b(\d{1,2}[\/\.-](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\/\.-]\d{2,4})\b/i,
    /\b(\d{1,2}[\/\.-]\d{1,2}[\/\.-]\d{2,4})\b/i,
    /\b(\d{4}[\/\.-]\d{1,2}[\/\.-]\d{1,2})\b/i,
  ];

  const dailyRecords: DailyRecord[] = [];

  for (let lIdx = 0; lIdx < lines.length; lIdx++) {
    const line = lines[lIdx];
    // Fast path: if line has no digits, it cannot contain a date
    if (!/\d/.test(line)) continue;

    // Skip summary / header lines that contain "Present Days", "Date Period", "Page", etc.
    if (/(?:present\s*days|date\s*period|join(?:ing)?\s*date|doj|page|printed|total)/i.test(line)) {
      continue;
    }

    let dateFoundStr = '';
    for (let r = 0; r < dateRegexes.length; r++) {
      const match = line.match(dateRegexes[r]);
      if (match) {
        dateFoundStr = match[1].trim();
        break;
      }
    }

    if (dateFoundStr) {
      const isPresent =
        /\bP\b/.test(line) ||
        /\bPRESENT\b/i.test(line) ||
        /P\s*$/i.test(line.trim()) ||
        /\b0\.00\s+P\b/i.test(line) ||
        /\b[0-9]{2}:[0-9]{2}\s+P\b/i.test(line);

      const timestamp = parseDateTimestamp(dateFoundStr);
      if (timestamp > 0) {
        dailyRecords.push({
          dateStr: dateFoundStr,
          timestamp,
          isPresent,
        });
      }
    }
  }

  // Sort daily records chronologically
  dailyRecords.sort((a, b) => a.timestamp - b.timestamp);

  let lastWorkingDate = 'N/A';
  let lastWorkingTimestamp = 0;
  let lastPresentIndex = -1;

  for (let i = 0; i < dailyRecords.length; i++) {
    if (dailyRecords[i].isPresent) {
      lastWorkingDate = dailyRecords[i].dateStr;
      lastWorkingTimestamp = dailyRecords[i].timestamp;
      lastPresentIndex = i;
    }
  }

  let consecutiveAbsentDays = 0;
  const periodEndTs = extractPeriodEndDateTimestamp(card);

  if (lastPresentIndex !== -1) {
    // Employee was present at least once.
    const lastPresentRecord = dailyRecords[lastPresentIndex];

    if (periodEndTs > lastPresentRecord.timestamp) {
      // Calculate exact calendar days from last working date up to end of attendance period
      const dayDiffMs = periodEndTs - lastPresentRecord.timestamp;
      consecutiveAbsentDays = Math.round(dayDiffMs / (24 * 60 * 60 * 1000));
    } else if (dailyRecords.length > 0) {
      const lastRecord = dailyRecords[dailyRecords.length - 1];
      if (lastRecord.timestamp > lastPresentRecord.timestamp) {
        const dayDiffMs = lastRecord.timestamp - lastPresentRecord.timestamp;
        const calendarDays = Math.round(dayDiffMs / (24 * 60 * 60 * 1000));
        const recordsAfter = dailyRecords.length - 1 - lastPresentIndex;
        consecutiveAbsentDays = Math.max(calendarDays, recordsAfter);
      } else {
        consecutiveAbsentDays = 0;
      }
    }
  } else {
    // No 'P' (Present) status found anywhere on the job card (0 present days).
    if (periodEndTs > 0 && dailyRecords.length > 0) {
      const firstRecord = dailyRecords[0];
      const daySpan = Math.round((periodEndTs - firstRecord.timestamp) / (24 * 60 * 60 * 1000)) + 1;
      consecutiveAbsentDays = Math.max(dailyRecords.length, daySpan);
    } else if (dailyRecords.length >= 2) {
      const firstRecord = dailyRecords[0];
      const lastRecord = dailyRecords[dailyRecords.length - 1];
      const daySpan = Math.round((lastRecord.timestamp - firstRecord.timestamp) / (24 * 60 * 60 * 1000)) + 1;
      consecutiveAbsentDays = Math.max(dailyRecords.length, daySpan);
    } else if (card.absentDays) {
      consecutiveAbsentDays = parseInt(card.absentDays, 10) || 0;
    } else if (dailyRecords.length === 1) {
      consecutiveAbsentDays = 1;
    } else {
      consecutiveAbsentDays = 0;
    }
  }

  const result = {
    lastWorkingDate,
    lastWorkingTimestamp,
    consecutiveAbsentDays,
  };

  cardCache.set(card, result);
  return result;
}

/**
 * Generate full report items list for all provided job cards
 */
export function generateLastWorkingDateReport(cards: JobCard[]): LastWorkingDateItem[] {
  return cards.map((card, index) => {
    const { lastWorkingDate, lastWorkingTimestamp, consecutiveAbsentDays } =
      extractLastWorkingDateAndAbsents(card);
    return {
      slNo: index + 1,
      empCode: card.empCode || 'N/A',
      empName: card.empName || 'N/A',
      joinDate: card.joinDate || 'N/A',
      designation: card.designation || 'N/A',
      band: card.band || 'N/A',
      department: card.department || 'N/A',
      lastWorkingDate,
      lastWorkingTimestamp,
      consecutiveAbsentDays,
      originalCard: card,
    };
  });
}

/**
 * Export Last Working Date Report to Excel (.xlsx) file with all content left-aligned
 */
export function exportLastWorkingDateToExcel(
  items: LastWorkingDateItem[],
  filename: string = 'Last_Working_Date_Report.xlsx'
) {
  const workbook = XLSX.utils.book_new();

  const excelRows = items.map((item, idx) => ({
    'Sl No.': idx + 1,
    'Employee Code': item.empCode,
    'Name': item.empName,
    'Joining Date': item.joinDate,
    'Designation': item.designation,
    'Band': item.band,
    'Department': item.department,
    'Last Working Date': item.lastWorkingDate,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelRows);

  // Set alignment to left for every cell in the Excel worksheet
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      if (!worksheet[cellAddress]) continue;
      if (!worksheet[cellAddress].s) worksheet[cellAddress].s = {};
      worksheet[cellAddress].s.alignment = { horizontal: 'left', vertical: 'center' };
    }
  }

  // Set column widths for clean formatting
  worksheet['!cols'] = [
    { wch: 8 },  // Sl No
    { wch: 18 }, // Employee Code
    { wch: 28 }, // Name
    { wch: 16 }, // Joining Date
    { wch: 25 }, // Designation
    { wch: 15 }, // Band
    { wch: 20 }, // Department
    { wch: 20 }, // Last Working Date
  ];

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Last Working Date Report');
  XLSX.writeFile(workbook, filename);
}
