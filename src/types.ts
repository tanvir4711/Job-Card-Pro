export interface JobCard {
  id: string; // unique card ID (e.g., fileId_pageIndex)
  fileId: string;
  fileName: string;
  pageNumber: number; // 1-indexed
  empCode: string; // Extracted employee code
  empName?: string; // Extracted employee name
  department?: string; // Department
  section?: string; // Section / Sub-department
  designation?: string; // Designation / Role
  band?: string; // Employee Band / Grade
  joinDate?: string; // Date of Joining
  presentDays?: string; // Present Days
  absentDays?: string; // Total Absent Days
  leaveDays?: string; // Leave Days
  weeklyHolidays?: string; // Weekly Off / Holidays
  holidays?: string; // Festival / Public Holidays
  totalHours?: string; // Total hours
  overtimeHours?: string; // Overtime hours (OT)
  lateHours?: string; // Late hours or count
  consecutiveAbsentDays?: string; // Optional consecutive absent days (e.g. "6 Days")
  isConsecutive6DaysAbsent?: boolean; // Flag for 6 consecutive days absent
  shift?: string;
  datePeriod?: string; // Date or pay period
  rawText: string; // Full extracted text from page
}

export interface DepartmentSummary {
  departmentName: string;
  employeeCount: number;
  totalOtHours: number;
  avgOtHours: number;
  totalAbsentDays: number;
  totalLateHours: number;
}

export interface HrInsights {
  excessiveOtEmployees: JobCard[];
  frequentAbsentEmployees: JobCard[];
  bestAttendancePerformers: JobCard[];
  top10OtEmployees: JobCard[];
  highestOtEmployee?: JobCard;
  highestAbsentEmployee?: JobCard;
  zeroAbsentEmployees: JobCard[];
  totalAbsentDaysCount: number;
  totalOtHoursCount: number;
}

export interface ParsedFile {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  uploadedAt: Date;
  jobCards: JobCard[];
  isProcessing: boolean;
  progress: number; // 0 - 100
  error?: string;
}

export type FilterMode = 'all' | 'select' | 'paste';
export type SortOption = 'serial' | 'paste_serial' | 'band_serial';

export interface ExtractionConfig {
  empCodeRegex: string; // Custom or standard regex pattern
  searchPrefix: string; // e.g. "EMP CODE", "EMPLOYEE ID", "EMP NO"
  caseSensitive: boolean;
}

export interface BulkPasteAnalysis {
  totalInputCount: number;
  uniqueInputCodes: string[];
  matchedCodes: string[];
  missingCodes: string[];
  matchedJobCards: JobCard[];
}

export interface Statistics {
  totalFiles: number;
  totalPages: number;
  totalCardsFound: number;
  uniqueEmpCodes: number;
}
