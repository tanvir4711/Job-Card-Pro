import React from 'react';
import { Download, FileCheck, Loader2, Printer } from 'lucide-react';
import { JobCard } from '../types';

interface ExportSummaryBarProps {
  selectedCards: JobCard[];
  totalFilteredCardsCount: number;
  onOpenDownloadModal: () => void;
  onPrintAll: () => void;
  isExportingPdf: boolean;
  isPrinting: boolean;
}

export const ExportSummaryBar: React.FC<ExportSummaryBarProps> = ({
  selectedCards,
  totalFilteredCardsCount,
  onOpenDownloadModal,
  onPrintAll,
  isExportingPdf,
  isPrinting,
}) => {
  if (selectedCards.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 backdrop-blur-md text-white px-6 py-3.5 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center space-x-6 animate-slideUp max-w-2xl w-11/12">
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 flex items-center justify-center flex-shrink-0">
          <FileCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-100 truncate">
            {selectedCards.length} Job Card{selectedCards.length > 1 ? 's' : ''} Selected
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            Ready to print or download as compiled PDF
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3 flex-shrink-0">
        {/* Button 1: Print All Option */}
        <button
          onClick={onPrintAll}
          disabled={isPrinting || isExportingPdf}
          className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all border border-slate-700 disabled:opacity-50 cursor-pointer"
          title="Print all selected job cards directly"
        >
          {isPrinting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Preparing...</span>
            </>
          ) : (
            <>
              <Printer className="w-4 h-4 text-indigo-400" />
              <span>Print All ({selectedCards.length})</span>
            </>
          )}
        </button>

        {/* Button 2: Download Filtered PDF (Triggers Rename Option) */}
        <button
          onClick={onOpenDownloadModal}
          disabled={isExportingPdf || isPrinting}
          className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md transition-all border border-indigo-500/40 disabled:opacity-50 cursor-pointer"
        >
          {isExportingPdf ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-indigo-200" />
              <span>Building PDF...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Download Filtered PDF ({selectedCards.length})</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
