import React, { useState, useMemo, useDeferredValue } from 'react';
import logoImg from '../assets/images/regenerated_image_1785514802193.jpg';
import { JobCard } from '../types';
import {
  generateLastWorkingDateReport,
  exportLastWorkingDateToExcel,
} from '../lib/lastWorkingDateReport';
import {
  X,
  FileSpreadsheet,
  Search,
  Calendar,
  UserCheck,
  User,
  Clock,
} from 'lucide-react';

interface LastWorkingDateModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: JobCard[];
}

export const LastWorkingDateModal: React.FC<LastWorkingDateModalProps> = ({
  isOpen,
  onClose,
  cards,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [displayCount, setDisplayCount] = useState(100);

  // Generate report items from current cards
  const reportItems = useMemo(() => {
    if (!isOpen) return [];
    return generateLastWorkingDateReport(cards);
  }, [cards, isOpen]);

  // Filter items by search query using deferred search term
  const filteredItems = useMemo(() => {
    let list = reportItems;

    if (deferredSearchTerm.trim()) {
      const term = deferredSearchTerm.toLowerCase();
      list = list.filter(
        (item) =>
          item.empCode.toLowerCase().includes(term) ||
          item.empName.toLowerCase().includes(term) ||
          item.designation.toLowerCase().includes(term) ||
          item.band.toLowerCase().includes(term) ||
          item.department.toLowerCase().includes(term) ||
          item.lastWorkingDate.toLowerCase().includes(term)
      );
    }

    return list;
  }, [reportItems, deferredSearchTerm]);

  // Paginated items to avoid heavy DOM rendering
  const displayedItems = useMemo(() => {
    return filteredItems.slice(0, displayCount);
  }, [filteredItems, displayCount]);

  // Summary counts
  const totalEmployees = reportItems.length;
  const withLastWorkingDate = useMemo(() => {
    return reportItems.filter((i) => i.lastWorkingDate !== 'N/A').length;
  }, [reportItems]);
  const noRecordFound = totalEmployees - withLastWorkingDate;

  if (!isOpen) return null;

  const handleExportExcel = () => {
    exportLastWorkingDateToExcel(filteredItems, 'Last_Working_Date_Report.xlsx');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 animate-modalFade">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-modalScale">
        {/* Main Theme Blue Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#294bbf] via-indigo-800 to-[#1d2a44] text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center border border-white/30 shadow-inner overflow-hidden shrink-0">
              <img
                src={logoImg}
                alt="Logo"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold tracking-tight text-white">Last Working Date Report</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/30">
                  Excel Export Ready
                </span>
              </div>
              <p className="text-xs text-indigo-100 mt-0.5">
                Employee's last working date ('P' status) from job card records.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Stats Bar */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 block">Total Employees</span>
                <span className="text-lg font-extrabold text-slate-800">{totalEmployees}</span>
              </div>
              <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                <User className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-emerald-700 block">Last Working Date Present</span>
                <span className="text-lg font-extrabold text-emerald-800">{withLastWorkingDate}</span>
              </div>
              <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-700">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-amber-700 block">No 'P' Record Found</span>
                <span className="text-lg font-extrabold text-amber-800">{noRecordFound}</span>
              </div>
              <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center text-amber-700">
                <Clock className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Search & Export Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Emp Code, Name, Designation, Band..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-[#294bbf] focus:outline-none transition-all shadow-2xs"
              />
            </div>

            {/* Export Action */}
            <button
              onClick={handleExportExcel}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 border border-emerald-500 shrink-0 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Report to Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Report Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Calendar className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
              <p className="text-sm font-semibold text-slate-600">No matching employee records found.</p>
              <p className="text-xs text-slate-400">Try adjusting your search term.</p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs bg-white flex flex-col">
              <table className="w-full text-left text-xs text-slate-700 border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 w-12 text-left">#</th>
                    <th className="py-3.5 px-4 text-left">EMPLOYEE CODE</th>
                    <th className="py-3.5 px-4 text-left">NAME</th>
                    <th className="py-3.5 px-4 text-left">JOINING DATE</th>
                    <th className="py-3.5 px-4 text-left">DESIGNATION</th>
                    <th className="py-3.5 px-4 text-left">BAND</th>
                    <th className="py-3.5 px-4 text-left">LAST WORKING DATE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedItems.map((item, index) => (
                    <tr
                      key={item.empCode + index}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-4 text-left font-medium text-slate-400">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4 text-left font-bold text-[#294bbf]">
                        {item.empCode}
                      </td>
                      <td className="py-3 px-4 text-left font-semibold text-slate-800">
                        {item.empName}
                      </td>
                      <td className="py-3 px-4 text-left text-slate-600 font-medium">
                        {item.joinDate}
                      </td>
                      <td className="py-3 px-4 text-left text-slate-600">
                        {item.designation}
                      </td>
                      <td className="py-3 px-4 text-left text-slate-600 font-medium">
                        {item.band !== 'N/A' ? (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-semibold border border-slate-200">
                            {item.band}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">N/A</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-left">
                        {item.lastWorkingDate !== 'N/A' ? (
                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-xs shadow-2xs">
                            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{item.lastWorkingDate}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-400 text-xs italic">
                            N/A
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredItems.length > displayCount && (
                <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
                  <button
                    onClick={() => setDisplayCount((prev) => prev + 100)}
                    className="px-4 py-1.5 bg-white border border-slate-300 text-slate-700 font-bold text-xs rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Load More ({filteredItems.length - displayCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {Math.min(displayCount, filteredItems.length)} of {filteredItems.length} records ({totalEmployees} total)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
