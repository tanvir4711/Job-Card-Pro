import React, { useState, useMemo } from 'react';
import { Search, Clipboard, Check, Filter, X, Sparkles, Copy, AlertTriangle, ListFilter, FileSpreadsheet, CheckCircle2, FileText, Calendar } from 'lucide-react';
import { FilterMode, JobCard, BulkPasteAnalysis, ParsedFile } from '../types';
import { cleanDesignation } from './JobCardGrid';

interface FilterControlsProps {
  allJobCards: JobCard[];
  parsedFiles?: ParsedFile[];
  selectedFileIds?: string[];
  setSelectedFileIds?: (ids: string[]) => void;
  filterMode: FilterMode;
  setFilterMode: (mode: FilterMode) => void;
  selectedEmpCode: string;
  setSelectedEmpCode: (code: string) => void;
  selectedBand: string;
  setSelectedBand: (band: string) => void;
  uniqueBands: string[];
  selectedDesignation: string;
  setSelectedDesignation: (desig: string) => void;
  uniqueDesignations: string[];
  pastedText: string;
  setPastedText: (text: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  bulkAnalysis: BulkPasteAnalysis;
  onClearFilters: () => void;
  onOpenLastWorkingDateReport?: () => void;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  allJobCards,
  parsedFiles = [],
  selectedFileIds = [],
  setSelectedFileIds,
  filterMode,
  setFilterMode,
  selectedEmpCode,
  setSelectedEmpCode,
  selectedBand,
  setSelectedBand,
  uniqueBands,
  selectedDesignation,
  setSelectedDesignation,
  uniqueDesignations,
  pastedText,
  setPastedText,
  searchQuery,
  setSearchQuery,
  bulkAnalysis,
  onClearFilters,
  onOpenLastWorkingDateReport,
}) => {
  const [copiedMissing, setCopiedMissing] = useState(false);

  const [codeSearchInput, setCodeSearchInput] = useState('');
  const [bandSearchInput, setBandSearchInput] = useState('');
  const [designationSearchInput, setDesignationSearchInput] = useState('');

  // Map of Band -> count for fast lookup
  const bandCounts = useMemo(() => {
    const map = new Map<string, number>();
    allJobCards.forEach((c) => {
      if (c.band && c.band.trim()) {
        const key = c.band.trim();
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return map;
  }, [allJobCards]);

  // Map of Designation -> count
  const designationCounts = useMemo(() => {
    const map = new Map<string, number>();
    allJobCards.forEach((c) => {
      const des = cleanDesignation(c.designation);
      if (des) {
        map.set(des, (map.get(des) || 0) + 1);
      }
    });
    return map;
  }, [allJobCards]);

  // Filtered Bands based on bandSearchInput
  const filteredBands = useMemo(() => {
    if (!bandSearchInput.trim()) return uniqueBands;
    const q = bandSearchInput.toLowerCase().trim();
    return uniqueBands.filter((b) => b.toLowerCase().includes(q));
  }, [uniqueBands, bandSearchInput]);

  // Filtered Designations based on designationSearchInput
  const filteredDesignations = useMemo(() => {
    if (!designationSearchInput.trim()) return uniqueDesignations;
    const q = designationSearchInput.toLowerCase().trim();
    return uniqueDesignations.filter((d) => d.toLowerCase().includes(q));
  }, [uniqueDesignations, designationSearchInput]);

  // Extract all unique Emp Codes from loaded job cards sorted
  const uniqueEmpCodes = useMemo(() => {
    const set = new Set<string>();
    allJobCards.forEach((c) => {
      if (c.empCode) set.add(c.empCode);
    });
    return Array.from(set).sort();
  }, [allJobCards]);

  // Map of code -> count for fast O(1) lookup
  const empCodeCounts = useMemo(() => {
    const map = new Map<string, number>();
    allJobCards.forEach((c) => {
      if (c.empCode) {
        map.set(c.empCode, (map.get(c.empCode) || 0) + 1);
      }
    });
    return map;
  }, [allJobCards]);

  // Filtered list of codes for performance (limit rendered options to top 300 matches if searching)
  const filteredEmpCodes = useMemo(() => {
    if (!codeSearchInput.trim()) return uniqueEmpCodes.slice(0, 300);
    const q = codeSearchInput.trim().toUpperCase();
    return uniqueEmpCodes.filter((c) => c.toUpperCase().includes(q)).slice(0, 300);
  }, [uniqueEmpCodes, codeSearchInput]);

  const handleCopyMissing = () => {
    if (bulkAnalysis.missingCodes.length === 0) return;
    navigator.clipboard.writeText(bulkAnalysis.missingCodes.join('\n'));
    setCopiedMissing(true);
    setTimeout(() => setCopiedMissing(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
      {/* Tab Switcher: Select Dropdown vs Paste Text */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              filterMode === 'all'
                ? 'bg-white text-slate-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Cards ({allJobCards.length})
          </button>
          <button
            onClick={() => setFilterMode('select')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              filterMode === 'select'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Select Emp Code ({uniqueEmpCodes.length})</span>
          </button>
          <button
            onClick={() => setFilterMode('paste')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              filterMode === 'paste'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clipboard className="w-3.5 h-3.5" />
            <span>Paste Multiple Emp Code</span>
            {pastedText.trim() && (
              <span className="bg-amber-400 text-slate-900 text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1">
                Active
              </span>
            )}
          </button>
        </div>

        {/* Active Filter Badges, Last Working Date Report & Reset Filters Button */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenLastWorkingDateReport && (
            <button
              onClick={onOpenLastWorkingDateReport}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all shadow-2xs border border-emerald-500/50 cursor-pointer"
              title="Open Last Working Date Report and Export to Excel"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-100" />
              <span>Last Working Date Report</span>
            </button>
          )}

          {selectedFileIds.length > 0 && setSelectedFileIds && (
            <span className="inline-flex items-center space-x-1 bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-md font-semibold border border-emerald-200">
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                PDF File: {selectedFileIds.length === 1
                  ? parsedFiles.find((f) => f.id === selectedFileIds[0])?.name || '1 File'
                  : `${selectedFileIds.length} Files Selected`}
              </span>
              <button
                onClick={() => setSelectedFileIds([])}
                className="hover:text-emerald-900 ml-1 p-0.5 rounded hover:bg-emerald-200/60"
                title="Show cards from all PDF files"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedBand && (
            <span className="inline-flex items-center space-x-1 bg-indigo-100 text-indigo-800 text-xs px-2.5 py-1 rounded-md font-semibold border border-indigo-200">
              <span>Band: {selectedBand}</span>
              <button
                onClick={() => setSelectedBand('')}
                className="hover:text-indigo-900 ml-1 p-0.5 rounded hover:bg-indigo-200/60"
                title="Clear Band filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedDesignation && (
            <span className="inline-flex items-center space-x-1 bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-md font-semibold border border-purple-200">
              <span>Desig: {selectedDesignation}</span>
              <button
                onClick={() => setSelectedDesignation('')}
                className="hover:text-purple-900 ml-1 p-0.5 rounded hover:bg-purple-200/60"
                title="Clear Designation filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {(selectedEmpCode || selectedBand || selectedDesignation || selectedFileIds.length > 0 || pastedText || searchQuery) && (
            <button
              onClick={onClearFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium inline-flex items-center space-x-1 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200/60"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* MODE 1: Select Emp Code Dropdown / Multi-Select */}
      {filterMode === 'select' && (
        <div className="space-y-3 animate-fadeIn">
          {/* Source PDF File Selector (when multiple files loaded) */}
          {parsedFiles.length > 1 && setSelectedFileIds && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-semibold text-slate-700">Filter by Uploaded PDF File:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setSelectedFileIds([])}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    selectedFileIds.length === 0
                      ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  All {parsedFiles.length} PDF Files
                </button>
                {parsedFiles.map((file) => {
                  const isSelected = selectedFileIds.includes(file.id);
                  return (
                    <button
                      key={file.id}
                      onClick={() => {
                        if (isSelected) {
                          const next = selectedFileIds.filter((id) => id !== file.id);
                          setSelectedFileIds(next);
                        } else {
                          setSelectedFileIds([...selectedFileIds, file.id]);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium max-w-[180px] truncate transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                      title={file.name}
                    >
                      {file.name} ({file.jobCards.length})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Employee Code Selector */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Select Employee Code ({uniqueEmpCodes.length} available):
                </label>
                {selectedEmpCode && (
                  <button
                    onClick={() => setSelectedEmpCode('')}
                    className="text-[11px] text-indigo-600 hover:underline font-medium"
                  >
                    Clear Code
                  </button>
                )}
              </div>

              {/* Quick filter search box for codes */}
              <div className="space-y-1.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={codeSearchInput}
                    onChange={(e) => setCodeSearchInput(e.target.value)}
                    placeholder="Search code e.g. 252929..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-mono text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                  {codeSearchInput && (
                    <button
                      onClick={() => setCodeSearchInput('')}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedEmpCode}
                  onChange={(e) => setSelectedEmpCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">
                    -- {codeSearchInput ? `Filtered Codes (${filteredEmpCodes.length} matches)` : `Select Code (${uniqueEmpCodes.length} Total)`} --
                  </option>
                  {filteredEmpCodes.map((code) => {
                    const cardCount = empCodeCounts.get(code) || 0;
                    return (
                      <option key={code} value={code}>
                        {code} — ({cardCount} {cardCount === 1 ? 'card' : 'cards'})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Band / Grade Filter Selector */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Filter by Band:
                </label>
                {selectedBand && (
                  <button
                    onClick={() => setSelectedBand('')}
                    className="text-[11px] text-indigo-600 hover:underline font-medium"
                  >
                    Clear Band
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={bandSearchInput}
                    onChange={(e) => setBandSearchInput(e.target.value)}
                    placeholder="Search band e.g. 1, Band-80..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                  {bandSearchInput && (
                    <button
                      onClick={() => setBandSearchInput('')}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedBand}
                  onChange={(e) => setSelectedBand(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">
                    -- {bandSearchInput ? `Filtered Bands (${filteredBands.length} matches)` : `Select Band (${uniqueBands.length} Total)`} --
                  </option>
                  {filteredBands.map((band) => {
                    const count = bandCounts.get(band) || 0;
                    return (
                      <option key={band} value={band}>
                        Band: {band} ({count} {count === 1 ? 'card' : 'cards'})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Designation Filter Selector */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Filter by Designation:
                </label>
                {selectedDesignation && (
                  <button
                    onClick={() => setSelectedDesignation('')}
                    className="text-[11px] text-indigo-600 hover:underline font-medium"
                  >
                    Clear Desig
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={designationSearchInput}
                    onChange={(e) => setDesignationSearchInput(e.target.value)}
                    placeholder="Search designation..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                  {designationSearchInput && (
                    <button
                      onClick={() => setDesignationSearchInput('')}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <select
                  value={selectedDesignation}
                  onChange={(e) => setSelectedDesignation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="">
                    -- {designationSearchInput ? `Filtered Desig (${filteredDesignations.length} matches)` : `Select Designation (${uniqueDesignations.length} Total)`} --
                  </option>
                  {filteredDesignations.map((desig) => {
                    const count = designationCounts.get(desig) || 0;
                    return (
                      <option key={desig} value={desig}>
                        {desig} ({count} {count === 1 ? 'card' : 'cards'})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Keyword Search Name / Dept / Desig */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Search Name / Dept / Role:
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type name, dept, desig..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Bulk Paste Employee Codes */}
      {filterMode === 'paste' && (
        <div className="space-y-3 animate-fadeIn">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Paste List of Employee Codes (separated by newline, comma, or space):
            </label>
          </div>

          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={4}
            placeholder={`Paste employee codes here, for example:\nEMP-1001\nEMP-1002\nEMP-1015\nEMP-1020`}
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder:text-slate-400"
          />

          {/* Bulk Paste Live Analysis Report */}
          {pastedText.trim() && (
            <div className="p-3.5 bg-indigo-50/60 rounded-lg border border-indigo-200 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-2">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-slate-700">
                    Pasted Codes: <strong className="text-slate-900">{bulkAnalysis.totalInputCount}</strong>
                  </span>
                  <span className="text-emerald-700 font-semibold flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Matched: {bulkAnalysis.matchedCodes.length} codes ({bulkAnalysis.matchedJobCards.length} cards)</span>
                  </span>
                  {bulkAnalysis.missingCodes.length > 0 && (
                    <span className="text-rose-600 font-semibold flex items-center space-x-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Missing in PDF: {bulkAnalysis.missingCodes.length}</span>
                    </span>
                  )}
                </div>

                {bulkAnalysis.missingCodes.length > 0 && (
                  <button
                    onClick={handleCopyMissing}
                    className="text-[11px] bg-white text-slate-700 hover:text-indigo-600 px-2.5 py-1 rounded border border-slate-300 shadow-2xs font-medium inline-flex items-center space-x-1"
                  >
                    {copiedMissing ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Unmatched Codes ({bulkAnalysis.missingCodes.length})</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Show missing codes chips if any */}
              {bulkAnalysis.missingCodes.length > 0 && (
                <div className="text-[11px]">
                  <span className="text-slate-500 font-medium">Not found in uploaded PDF: </span>
                  <div className="flex flex-wrap gap-1 mt-1 max-h-16 overflow-y-auto">
                    {bulkAnalysis.missingCodes.map((code) => (
                      <span
                        key={code}
                        className="bg-rose-100 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded font-mono text-[10px]"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Global Search Bar & Band Filter */}
      {filterMode === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quick search by Employee Code, Name, Department, Shift, Band, or Text..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Band / Grade Search & Dropdown Filter */}
          <div className="space-y-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={bandSearchInput}
                onChange={(e) => setBandSearchInput(e.target.value)}
                placeholder="Write band number e.g. 1, 2, Band A..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
              {bandSearchInput && (
                <button
                  onClick={() => setBandSearchInput('')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <select
              value={selectedBand}
              onChange={(e) => setSelectedBand(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="">
                -- {bandSearchInput ? `Filtered Bands (${filteredBands.length} matches)` : `Select Band (${uniqueBands.length} Total)`} --
              </option>
              {filteredBands.map((band) => {
                const count = bandCounts.get(band) || 0;
                return (
                  <option key={band} value={band}>
                    Band: {band} ({count} {count === 1 ? 'card' : 'cards'})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
