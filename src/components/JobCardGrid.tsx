import React, { useState, useEffect, useMemo } from 'react';
import { Eye, FileText, Calendar, Clock, User, Building2, CheckSquare, Square, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertTriangle, LayoutGrid, Table as TableIcon, Briefcase, Layers, ArrowUpDown, ListOrdered } from 'lucide-react';
import { JobCard, FilterMode, SortOption } from '../types';

interface JobCardGridProps {
  jobCards: JobCard[];
  selectedCardIds: Set<string>;
  filterMode?: FilterMode;
  onToggleCardSelection: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onInspectCard: (card: JobCard) => void;
  sortBy?: SortOption;
  onSortByChange?: (mode: SortOption) => void;
  pastedText?: string;
  onOpenPasteSerialModal?: () => void;
}

function cleanOtValue(val?: string): string {
  if (!val) return '0';
  const match = val.match(/[\d.]+/);
  return match ? match[0] : val.trim();
}

export function cleanEmpName(name?: string): string {
  if (!name) return '';
  let cleaned = name.trim();
  cleaned = cleaned.replace(/^(?:emp(?:loyee)?\s*)?name\s*[:#-]\s*/i, '');
  cleaned = cleaned.replace(/^staff\s*name\s*[:#-]\s*/i, '');
  cleaned = cleaned.replace(/\s*Band\s*[:#-].*$/i, '');
  cleaned = cleaned.replace(/\s*Section\s*[:#-].*$/i, '');
  cleaned = cleaned.replace(/\s*Dept(?:artment)?\s*[:#-].*$/i, '');
  cleaned = cleaned.replace(/\s*Designation\s*[:#-].*$/i, '');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  return cleaned;
}

export function cleanDesignation(desig?: string): string {
  if (!desig) return '';
  let cleaned = desig.trim();
  cleaned = cleaned.replace(/\s*(?:Join(?:ing)?\s*Date|Date\s*of\s*Joining|DOJ|Entry\s*Date|Release\s*Date|Band|Grade|Dept|Department|Section)[\s:=#-].*$/i, '');
  return cleaned.trim();
}

export const JobCardGrid: React.FC<JobCardGridProps> = ({
  jobCards,
  selectedCardIds,
  filterMode = 'all',
  onToggleCardSelection,
  onSelectAll,
  onDeselectAll,
  onInspectCard,
  sortBy = 'serial',
  onSortByChange,
  pastedText = '',
  onOpenPasteSerialModal,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(48);
  const [viewType, setViewType] = useState<'grid' | 'table'>(filterMode === 'absent6' ? 'table' : 'grid');

  const pastedSerialCount = useMemo(() => {
    if (!pastedText || !pastedText.trim()) return 0;
    return pastedText
      .split(/[\n\r,;\t]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0).length;
  }, [pastedText]);

  // Auto-switch to table view if user selects absent6 mode
  useEffect(() => {
    if (filterMode === 'absent6') {
      setViewType('table');
    }
  }, [filterMode]);

  // Reset to page 1 whenever search/filter changes the length or list of cards
  useEffect(() => {
    setCurrentPage(1);
  }, [jobCards.length]);

  const totalPages = useMemo(() => {
    if (pageSize <= 0) return 1;
    return Math.max(1, Math.ceil(jobCards.length / pageSize));
  }, [jobCards.length, pageSize]);

  const displayedCards = useMemo(() => {
    if (pageSize <= 0) return jobCards; // show all if page size is 0 or all
    const start = (currentPage - 1) * pageSize;
    return jobCards.slice(start, start + pageSize);
  }, [jobCards, currentPage, pageSize]);

  const isAllSelected = jobCards.length > 0 && jobCards.every((c) => selectedCardIds.has(c.id));

  if (jobCards.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <FileText className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-700">
          {filterMode === 'absent6' ? 'No Consecutive 6 Days Absent Employees Found' : 'No Job Cards Found'}
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          {filterMode === 'absent6'
            ? 'None of the parsed employee job cards meet the 6 consecutive days absent criteria.'
            : 'Upload a PDF file or adjust your filter / pasted employee codes list to display matching job cards.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Selection Control, Custom Sort, View Toggle & Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200 text-xs text-slate-600 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={isAllSelected ? onDeselectAll : onSelectAll}
            className="flex items-center space-x-2 font-medium hover:text-indigo-600 transition-colors bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
          >
            {isAllSelected ? (
              <CheckSquare className="w-4 h-4 text-indigo-600" />
            ) : (
              <Square className="w-4 h-4 text-slate-400" />
            )}
            <span>
              Select All Matched ({selectedCardIds.size} / {jobCards.length} selected)
            </span>
          </button>

          {/* Custom Sort Options */}
          {onSortByChange && (
            <div className="flex items-center space-x-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 flex items-center space-x-1 pl-1">
                <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Sort:</span>
              </span>
              <select
                value={sortBy}
                onChange={(e) => onSortByChange(e.target.value as SortOption)}
                className="bg-white border border-slate-200 rounded-md px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-2xs"
              >
                <option value="serial">Sort by Serial</option>
                <option value="paste_serial">Paste Serial List</option>
                <option value="band_serial">Serial by Band</option>
              </select>

              {sortBy === 'paste_serial' && onOpenPasteSerialModal && (
                <button
                  onClick={onOpenPasteSerialModal}
                  className="inline-flex items-center space-x-1 px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md text-[11px] font-semibold border border-indigo-200 transition-colors cursor-pointer"
                  title="Click to paste or edit custom serial list for sorting"
                >
                  <ListOrdered className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{pastedSerialCount > 0 ? `${pastedSerialCount} Serials` : 'Paste Serials'}</span>
                </button>
              )}
            </div>
          )}

          {/* View Toggle Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewType('grid')}
              className={`p-1.5 rounded-md transition-colors flex items-center space-x-1 ${
                viewType === 'grid' ? 'bg-white text-indigo-600 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>

            <button
              onClick={() => setViewType('table')}
              className={`p-1.5 rounded-md transition-colors flex items-center space-x-1 ${
                viewType === 'table' ? 'bg-white text-indigo-600 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View (Detailed Report)"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table List</span>
            </button>
          </div>
        </div>

        {/* Page Size & Navigation Controls */}
        <div className="flex flex-wrap items-center gap-3 ml-auto">
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-500">Cards per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={96}>96</option>
              <option value={200}>200</option>
              <option value={500}>500</option>
            </select>
          </div>

          <div className="flex items-center space-x-1">
            <span className="text-slate-500 font-medium mr-1">
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({jobCards.length.toLocaleString()} total)
            </span>

            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: Table View Mode (Detailed Report view for Consecutive Absent, Overtime, Section, Designation) */}
      {viewType === 'table' ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-200 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="p-3.5 w-10 text-center">Select</th>
                  <th className="p-3.5">Emp Code</th>
                  <th className="p-3.5">Employee Name</th>
                  <th className="p-3.5">Band</th>
                  <th className="p-3.5">Overtime (OT)</th>
                  <th className="p-3.5">Section / Dept</th>
                  <th className="p-3.5">Designation</th>
                  <th className="p-3.5">Leave Days</th>
                  <th className="p-3.5">Absent Days</th>
                  <th className="p-3.5 text-right">PDF File / Page</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-white">
                {displayedCards.map((card) => {
                  const isSelected = selectedCardIds.has(card.id);
                  const isAbsent6 = card.isConsecutive6DaysAbsent;

                  return (
                    <tr
                      key={card.id}
                      onClick={() => onToggleCardSelection(card.id)}
                      className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                        isSelected ? 'bg-indigo-50/40' : ''
                      } ${isAbsent6 ? 'bg-rose-50/30' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="p-3.5 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleCardSelection(card.id);
                          }}
                          className="text-slate-400 hover:text-indigo-600"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300" />
                          )}
                        </button>
                      </td>

                      {/* Emp Code */}
                      <td className="p-3.5 font-mono font-bold text-indigo-700">
                        {card.empCode}
                      </td>

                      {/* Employee Name */}
                      <td className="p-3.5 font-semibold text-slate-800">
                        {cleanEmpName(card.empName) || <span className="text-slate-400 font-normal">N/A</span>}
                      </td>

                      {/* Band */}
                      <td className="p-3.5 font-semibold text-slate-800">
                        {card.band ? (
                          <span className="inline-flex items-center space-x-1">
                            <Layers className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                            <span>{card.band.startsWith('Band') ? card.band : `Band-${card.band}`}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">N/A</span>
                        )}
                      </td>

                      {/* Overtime (OT) */}
                      <td className="p-3.5 font-semibold text-slate-800">
                        {card.overtimeHours ? (
                          <span>
                            Over Time  :  {cleanOtValue(card.overtimeHours)}  Hr
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">None</span>
                        )}
                      </td>

                      {/* Section / Dept */}
                      <td className="p-3.5 text-slate-700">
                        {card.section || card.department || <span className="text-slate-400">N/A</span>}
                      </td>

                      {/* Designation */}
                      <td className="p-3.5 text-slate-700">
                        {cleanDesignation(card.designation) || <span className="text-slate-400">N/A</span>}
                      </td>

                      {/* Leave Days */}
                      <td className="p-3.5">
                        {card.leaveDays && card.leaveDays !== '0' ? (
                          <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-900 px-2.5 py-1 rounded-md font-bold text-[11px] border border-amber-200 shadow-2xs">
                            <span>{card.leaveDays} {card.leaveDays === '1' ? 'Day' : 'Days'}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal text-xs">0 Days</span>
                        )}
                      </td>

                  {/* Absent Days */}
                  <td className="p-3.5">
                    {card.absentDays && card.absentDays !== '0' ? (
                      <span
                        className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md font-bold text-[11px] border shadow-2xs ${
                          Number(card.absentDays) >= 6 || isAbsent6
                            ? 'bg-rose-100 text-rose-900 border-rose-300'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {(isAbsent6 || Number(card.absentDays) >= 6) && (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                        )}
                        <span>{card.absentDays} {card.absentDays === '1' ? 'Day' : 'Days'}</span>
                      </span>
                    ) : isAbsent6 || card.consecutiveAbsentDays ? (
                      <span className="inline-flex items-center space-x-1.5 bg-rose-100 text-rose-800 px-2.5 py-1 rounded-md font-bold text-[11px] border border-rose-300 shadow-2xs">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                        <span>{card.consecutiveAbsentDays || '6 Days Absent'}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 font-normal text-xs">0 Days</span>
                    )}
                  </td>

                      {/* Inspect / PDF Page */}
                      <td className="p-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectCard(card);
                          }}
                          className="text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center space-x-1 hover:underline text-xs bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* VIEW 2: Grid View Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedCards.map((card) => {
            const isSelected = selectedCardIds.has(card.id);
            const isAbsent6 = card.isConsecutive6DaysAbsent;

            return (
              <div
                key={card.id}
                onClick={() => onToggleCardSelection(card.id)}
                className={`bg-white rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-sm'
                    : isAbsent6
                    ? 'border-rose-300 bg-rose-50/10 hover:border-rose-400'
                    : 'border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                }`}
              >
                {/* Card Header */}
                <div className="p-4 space-y-3 border-b border-slate-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="bg-indigo-600 text-white font-mono font-bold text-xs px-2.5 py-1 rounded-md shadow-2xs">
                        {card.empCode}
                      </span>
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-mono">
                        Page {card.pageNumber}
                      </span>
                    </div>

                    {/* Selection Checkbox */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCardSelection(card.id);
                      }}
                      className="text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-indigo-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300" />
                      )}
                    </button>
                  </div>

                  {/* 6 Consecutive Days Absent Warning Header Badge */}
                  {isAbsent6 && (
                    <div className="flex items-center space-x-1.5 bg-rose-100 text-rose-800 border border-rose-300 px-2.5 py-1 rounded-md text-[11px] font-bold">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                      <span>Consecutive 6 Days Absent</span>
                    </div>
                  )}

                  {/* Employee Details */}
                  <div className="space-y-1.5 pt-1">
                    {/* Name and Band */}
                    {(card.empName || card.band) && (
                      <div className="flex flex-wrap items-center text-xs text-slate-800 gap-x-2 gap-y-0.5">
                        {card.empName && (
                          <div className="flex items-center space-x-1.5 font-semibold min-w-0">
                            <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{cleanEmpName(card.empName)}</span>
                          </div>
                        )}

                        {card.band && (
                          <div className="flex items-center space-x-1 text-slate-700">
                            <Layers className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                            <span className="font-semibold text-slate-800">
                              Band : <span className="font-bold text-slate-900">{card.band.startsWith('Band') ? card.band : `Band-${card.band}`}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Section */}
                    {card.section && (
                      <div className="flex items-center text-[11px] text-slate-600 truncate space-x-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate font-medium">{card.section}</span>
                      </div>
                    )}

                    {/* Department (if different from section) */}
                    {card.department && card.department !== card.section && !card.section && (
                      <div className="flex items-center text-[11px] text-slate-600 truncate space-x-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate font-medium">{card.department}</span>
                      </div>
                    )}

                    {/* Designation */}
                    {card.designation && cleanDesignation(card.designation) !== '' && (
                      <div className="flex items-center text-[11px] text-slate-600 truncate space-x-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate font-medium">{cleanDesignation(card.designation)}</span>
                      </div>
                    )}

                    {/* Date / Join Date / Date Period */}
                    {(card.joinDate || card.datePeriod) && (
                      <div className="flex items-center text-[11px] text-slate-500 truncate space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate font-medium">{card.joinDate || card.datePeriod}</span>
                      </div>
                    )}

                    {/* Total Hours */}
                    {card.totalHours && (
                      <div className="flex items-center text-[11px] text-emerald-700 font-medium space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>Total: {card.totalHours}</span>
                      </div>
                    )}

                    {/* Overtime Hours Display */}
                    {card.overtimeHours && (
                      <div className="flex items-center space-x-1.5 text-xs text-slate-800 pt-0.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                        <span className="font-semibold text-slate-700">Over Time : </span>
                        <span className="font-bold text-purple-900">
                          {cleanOtValue(card.overtimeHours)} Hr
                        </span>
                      </div>
                    )}

                    {/* Leave & Absent Badges in Grid View */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {card.leaveDays && card.leaveDays !== '0' && (
                        <span className="inline-flex items-center space-x-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded font-semibold text-[10px] border border-amber-200">
                          <span>Leave: {card.leaveDays} {card.leaveDays === '1' ? 'Day' : 'Days'}</span>
                        </span>
                      )}
                      {card.absentDays && card.absentDays !== '0' && (
                        <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded font-semibold text-[10px] border ${
                          Number(card.absentDays) >= 6 || isAbsent6 ? 'bg-rose-100 text-rose-900 border-rose-300 font-bold' : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}>
                          <span>Absent: {card.absentDays} {card.absentDays === '1' ? 'Day' : 'Days'}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-4 py-2.5 bg-slate-50 flex items-center justify-between text-xs border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 truncate max-w-[140px]" title={card.fileName}>
                    {card.fileName}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectCard(card);
                    }}
                    className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center space-x-1 hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination Bar if page count > 1 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 text-xs text-slate-600">
          <span className="text-slate-500">
            Showing <strong>{(currentPage - 1) * pageSize + 1}</strong> -{' '}
            <strong>{Math.min(currentPage * pageSize, jobCards.length)}</strong> of{' '}
            <strong>{jobCards.length.toLocaleString()}</strong> cards
          </span>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 font-semibold text-slate-800">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
