import * as XLSX from 'xlsx';
import { JobCard } from '../types';

export function exportCardsToExcel(cards: JobCard[], filename: string = 'Employee_Job_Cards.xlsx') {
  const workbook = XLSX.utils.book_new();

  const masterData = cards.map((card, index) => ({
    'Sl No.': index + 1,
    'Emp Code': card.empCode || 'N/A',
    'Employee Name': card.empName || 'N/A',
    'Department': card.department || 'N/A',
    'Section': card.section || card.department || 'N/A',
    'Designation': card.designation || 'N/A',
    'Band': card.band || 'N/A',
    'Join Date': card.joinDate || 'N/A',
    'Present Days': card.presentDays || '0',
    'Absent Days': card.absentDays || card.consecutiveAbsentDays || '0',
    'Leave Days': card.leaveDays || '0',
    'Weekly Holidays': card.weeklyHolidays || '4 Days',
    'Holiday': card.holidays || '1 Day',
    'Total Overtime Hours': card.overtimeHours || '0 Hr',
    'Shift': card.shift || 'N/A',
    'PDF File Name': card.fileName,
    'Page No.': card.pageNumber,
  }));

  const worksheet = XLSX.utils.json_to_sheet(masterData);
  worksheet['!cols'] = [
    { wch: 8 },  // Sl No
    { wch: 15 }, // Emp Code
    { wch: 25 }, // Employee Name
    { wch: 20 }, // Department
    { wch: 20 }, // Section
    { wch: 22 }, // Designation
    { wch: 12 }, // Band
    { wch: 14 }, // Join Date
    { wch: 14 }, // Present Days
    { wch: 14 }, // Absent Days
    { wch: 12 }, // Leave Days
    { wch: 16 }, // Weekly Holidays
    { wch: 12 }, // Holiday
    { wch: 22 }, // Total OT
    { wch: 12 }, // Shift
    { wch: 30 }, // File Name
    { wch: 10 }, // Page No
  ];
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Job Cards');

  XLSX.writeFile(workbook, filename);
}


