import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const DEPARTMENTS = ['Production', 'Engineering', 'Logistics', 'Quality Assurance', 'Human Resources', 'Finance', 'Maintenance', 'Operations'];
const SHIFTS = ['Day Shift (08:00 - 17:00)', 'Night Shift (20:00 - 05:00)', 'Morning Shift (06:00 - 14:00)', 'Evening Shift (14:00 - 22:00)'];
const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Sam', 'Chris', 'Pat', 'Riley', 'Cameron', 'Dakota', 'Avery', 'Reese', 'Quinn', 'Skyler', 'Rowan', 'Casey'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas'];

export async function generateSamplePdf(count: number = 100, onProgress?: (percent: number) => void): Promise<{ file: File; arrayBuffer: ArrayBuffer }> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const startEmpCode = 1001;

  for (let i = 0; i < count; i++) {
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 Size
    const { width, height } = page.getSize();

    const empNum = startEmpCode + i;
    const empCode = `EMP-${empNum}`;
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const fullName = `${firstName} ${lastName}`;
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const shift = SHIFTS[i % SHIFTS.length];
    const totalHours = (38 + (i % 8) * 1.5).toFixed(1) + ' hrs';
    const month = 'July 2026';

    const designation = ['Senior Operator', 'Technician', 'Assembly Lead', 'Inspector', 'Logistics Specialist'][i % 5];
    const section = `${dept} - Sec ${1 + (i % 3)}`;
    const isAbsent6 = i % 4 === 0; // Every 4th employee has consecutive 6 days absent
    const consecutiveAbsentDays = isAbsent6 ? '6 Days' : '0 Days';

    const overtimeHours = (4 + (i % 6) * 2.5).toFixed(1) + ' hrs';
    const presentDays = isAbsent6 ? '16 Days' : '22 Days';

    const band = ['Band 1', 'Band 2', 'Grade A', 'Grade B', 'Executive'][i % 5];
    const joinDate = `01/0${1 + (i % 6)}/2021`;
    const absentDaysNum = isAbsent6 ? 6 : (i % 3 === 0 ? 2 : 0);
    const absentDays = `${absentDaysNum} Days`;
    const leaveDays = `${(i % 2)} Days`;
    const weeklyHolidays = '4 Days';
    const holidays = '1 Day';
    const lateHoursNum = (i % 5) * 0.5;
    const lateHours = lateHoursNum > 0 ? `${lateHoursNum} Hrs` : '0 Hrs';

    // Header box
    page.drawRectangle({
      x: 30,
      y: height - 90,
      width: width - 60,
      height: 60,
      color: rgb(0.08, 0.18, 0.36),
    });

    page.drawText('GLOBAL INDUSTRIAL SERVICES CORP.', {
      x: 45,
      y: height - 50,
      size: 16,
      font: boldFont,
      color: rgb(1, 1, 1),
    });

    page.drawText(`EMPLOYEE JOB CARD & ATTENDANCE RECORD - ${month.toUpperCase()}`, {
      x: 45,
      y: height - 72,
      size: 10,
      font,
      color: rgb(0.85, 0.9, 0.98),
    });

    // Employee Meta Info Box
    page.drawRectangle({
      x: 30,
      y: height - 265,
      width: width - 60,
      height: 160,
      borderColor: rgb(0.8, 0.85, 0.9),
      borderWidth: 1,
      color: rgb(0.97, 0.98, 1.0),
    });

    // Grid Labels and Values
    const col1 = 45;
    const col2 = 300;
    let y = height - 122;

    // Row 1
    page.drawText('Emp Code / ID:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(empCode, { x: col1 + 80, y, size: 11, font: boldFont, color: rgb(0.85, 0.1, 0.1) });

    page.drawText('Employee Name:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(fullName, { x: col2 + 95, y, size: 10, font: boldFont, color: rgb(0.1, 0.1, 0.1) });

    y -= 18;
    // Row 2
    page.drawText('Department:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(dept, { x: col1 + 75, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    page.drawText('Section:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(section, { x: col2 + 55, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    y -= 18;
    // Row 3
    page.drawText('Designation:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(designation, { x: col1 + 75, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    page.drawText('Emp Band:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(band, { x: col2 + 65, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    y -= 18;
    // Row 4
    page.drawText('Join Date:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(joinDate, { x: col1 + 65, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    page.drawText('Work Shift:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(shift, { x: col2 + 65, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    y -= 18;
    // Row 5
    page.drawText('Present Days:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(presentDays, { x: col1 + 75, y, size: 9, font: boldFont, color: rgb(0.05, 0.5, 0.2) });

    page.drawText('Absent Days:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(absentDays, { x: col2 + 75, y, size: 9, font: boldFont, color: absentDaysNum > 0 ? rgb(0.85, 0.1, 0.1) : rgb(0.1, 0.5, 0.1) });

    y -= 18;
    // Row 6
    page.drawText('Leave Days:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(leaveDays, { x: col1 + 75, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    page.drawText('Overtime Hours:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(overtimeHours, { x: col2 + 95, y, size: 9, font: boldFont, color: rgb(0.5, 0.1, 0.7) });

    y -= 18;
    // Row 7
    page.drawText('Weekly Holiday:', { x: col1, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(weeklyHolidays, { x: col1 + 90, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    page.drawText('Festival Holiday:', { x: col2, y, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(holidays, { x: col2 + 95, y, size: 9, font, color: rgb(0.1, 0.1, 0.1) });

    // Job Tasks Table
    y = height - 240;
    page.drawText('DAILY WORK LOG & JOB DETAILS', { x: 30, y, size: 11, font: boldFont, color: rgb(0.1, 0.2, 0.4) });

    y -= 15;
    // Table Header
    page.drawRectangle({ x: 30, y: y - 18, width: width - 60, height: 22, color: rgb(0.9, 0.93, 0.97) });
    page.drawText('Date', { x: 40, y: y - 12, size: 9, font: boldFont });
    page.drawText('Job / Order #', { x: 110, y: y - 12, size: 9, font: boldFont });
    page.drawText('Activity Description', { x: 220, y: y - 12, size: 9, font: boldFont });
    page.drawText('Hours', { x: 440, y: y - 12, size: 9, font: boldFont });
    page.drawText('Status', { x: 500, y: y - 12, size: 9, font: boldFont });

    y -= 25;
    // Table Rows
    const days = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19];
    for (let d = 0; d < Math.min(12, days.length); d++) {
      const dayNum = days[d];
      const jobNo = `WO-${2000 + i * 10 + d}`;
      const hours = (7.5 + (d % 2) * 0.5).toFixed(1);

      page.drawText(`07/${dayNum < 10 ? '0' + dayNum : dayNum}/2026`, { x: 40, y, size: 9, font });
      page.drawText(jobNo, { x: 110, y, size: 9, font });
      page.drawText(`Assembly & Maintenance Task #${d + 1}`, { x: 220, y, size: 9, font });
      page.drawText(hours, { x: 440, y, size: 9, font });
      page.drawText('APPROVED', { x: 500, y, size: 8, font: boldFont, color: rgb(0.05, 0.5, 0.2) });

      page.drawLine({
        start: { x: 30, y: y - 5 },
        end: { x: width - 30, y: y - 5 },
        thickness: 0.5,
        color: rgb(0.9, 0.9, 0.9),
      });

      y -= 22;
    }

    // Footer signature line
    page.drawText(`Card Page: ${i + 1} of ${count} | Generated automatically for Emp Code: ${empCode}`, {
      x: 30,
      y: 35,
      size: 8,
      font,
      color: rgb(0.5, 0.5, 0.5),
    });

    if (onProgress && (i % 25 === 0 || i === count - 1)) {
      onProgress(Math.round(((i + 1) / count) * 100));
    }
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const file = new File([blob], `Bulk_Job_Cards_${count}_Pages.pdf`, { type: 'application/pdf' });

  return {
    file,
    arrayBuffer: pdfBytes.buffer.slice(0),
  };
}
