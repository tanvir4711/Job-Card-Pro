import React, { useEffect, useState } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Copy,
  Check,
  Building2,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Printer,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { JobCard } from '../types';
import { renderPdfPageToDataUrl } from '../lib/pdfParser';
import { generateFilteredPdf, printPdf } from '../lib/pdfExporter';
import { cleanEmpName, cleanDesignation } from './JobCardGrid';

interface PdfViewerModalProps {
  card: JobCard | null;
  fileMap: Map<string, ArrayBuffer>;
  allCards?: JobCard[];
  onSelectCard?: (card: JobCard) => void;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  card,
  fileMap,
  allCards,
  onSelectCard,
  onClose,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [fitMode, setFitMode] = useState<'contain' | 'width'>('width');
  const [isPrintingCard, setIsPrintingCard] = useState(false);
  const [copiedRawText, setCopiedRawText] = useState(false);
  const [showRawText, setShowRawText] = useState(false);

  const currentIndex = allCards && card ? allCards.findIndex((c) => c.id === card.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = allCards && currentIndex >= 0 && currentIndex < allCards.length - 1;

  const handlePrevCard = () => {
    if (hasPrev && allCards && onSelectCard) {
      onSelectCard(allCards[currentIndex - 1]);
    }
  };

  const handleNextCard = () => {
    if (hasNext && allCards && onSelectCard) {
      onSelectCard(allCards[currentIndex + 1]);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        if (hasPrev && allCards && onSelectCard && currentIndex > 0) {
          onSelectCard(allCards[currentIndex - 1]);
        }
      } else if (e.key === 'ArrowRight') {
        if (hasNext && allCards && onSelectCard && currentIndex < allCards.length - 1) {
          onSelectCard(allCards[currentIndex + 1]);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, allCards, hasPrev, hasNext, onSelectCard, onClose]);

  useEffect(() => {
    if (!card) return;

    let isMounted = true;
    setLoading(true);

    const arrayBuffer = fileMap.get(card.fileId);
    if (!arrayBuffer) {
      setLoading(false);
      return;
    }

    // Render at crisp high resolution (scale 2.2) so zoom in stays crystal clear
    renderPdfPageToDataUrl(arrayBuffer, card.pageNumber, 2.2)
      .then((dataUrl) => {
        if (isMounted) {
          setImageUrl(dataUrl);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed rendering PDF page preview:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [card, fileMap]);

  if (!card) return null;

  const handlePrintCard = async () => {
    if (!card) return;
    setIsPrintingCard(true);
    try {
      const pdfBytes = await generateFilteredPdf(fileMap, [card]);
      await printPdf(pdfBytes);
    } catch (err) {
      console.error('Failed to print card:', err);
    } finally {
      setIsPrintingCard(false);
    }
  };

  const handleCopyRawText = () => {
    if (!card.rawText) return;
    navigator.clipboard.writeText(card.rawText);
    setCopiedRawText(true);
    setTimeout(() => setCopiedRawText(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full h-[92vh] flex flex-col overflow-hidden animate-scaleUp border border-slate-200">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-[#4334b9] text-white flex flex-wrap items-center justify-between gap-2 border-b border-indigo-900/50 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <span className="bg-white text-[#4334b9] font-mono font-bold text-sm px-3 py-1 rounded-md shadow-sm">
              {card.empCode}
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-semibold text-slate-100">
                  Inspected PDF Job Card — Page {card.pageNumber}
                </h2>
              </div>
              <p className="text-xs text-indigo-200 truncate max-w-xs">{card.fileName}</p>
            </div>
          </div>

          {/* Top Center Navigation Controls */}
          {allCards && allCards.length > 1 && (
            <div className="flex items-center space-x-2 my-1 sm:my-0 mx-auto sm:mx-0">
              <button
                onClick={handlePrevCard}
                disabled={!hasPrev}
                className="p-1.5 sm:p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 text-white transition-all cursor-pointer disabled:cursor-not-allowed flex items-center justify-center border border-white/20 shadow-xs active:scale-95"
                title="Previous Job Card (Left Arrow)"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              <div className="text-xs font-mono font-semibold text-indigo-100 bg-white/10 px-2.5 py-1 rounded-md border border-white/15">
                <span>{currentIndex >= 0 ? currentIndex + 1 : 1}</span>
                <span className="text-indigo-300 mx-1">/</span>
                <span>{allCards.length}</span>
              </div>

              <button
                onClick={handleNextCard}
                disabled={!hasNext}
                className="p-1.5 sm:p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 text-white transition-all cursor-pointer disabled:cursor-not-allowed flex items-center justify-center border border-white/20 shadow-xs active:scale-95"
                title="Next Job Card (Right Arrow)"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          )}

          <div className="flex items-center space-x-2">
            {/* Fit Mode Toggle */}
            <div className="flex items-center bg-white/10 p-1 rounded-lg border border-white/20 text-xs">
              <button
                onClick={() => {
                  setFitMode('contain');
                  setZoom(1.0);
                }}
                className={`px-2 py-1 rounded transition-colors font-medium flex items-center space-x-1 ${
                  fitMode === 'contain' && zoom === 1.0
                    ? 'bg-white text-[#4334b9] shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Fit</span>
              </button>
              <button
                onClick={() => {
                  setFitMode('width');
                  setZoom(1.0);
                }}
                className={`px-2 py-1 rounded transition-colors font-medium ${
                  fitMode === 'width' && zoom === 1.0
                    ? 'bg-white text-[#4334b9] shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Fit Width
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center space-x-1 bg-white/10 p-1 rounded-lg border border-white/20">
              <button
                onClick={() => {
                  setZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100));
                  setFitMode('width');
                }}
                className="p-1 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
                title="Zoom Out (-25%)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setZoom(1.0);
                  setFitMode('contain');
                }}
                className="text-xs text-white px-2 py-0.5 hover:bg-white/20 rounded font-mono font-bold transition-colors cursor-pointer"
                title="Reset Zoom to 100%"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={() => {
                  setZoom((z) => Math.min(3.5, Math.round((z + 0.25) * 100) / 100));
                  setFitMode('width');
                }}
                className="p-1 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
                title="Zoom In (+25%)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Print Card Button */}
            <button
              onClick={handlePrintCard}
              disabled={isPrintingCard}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1.5 border border-indigo-400 shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isPrintingCard ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Preparing...</span>
                </>
              ) : (
                <>
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </>
              )}
            </button>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors ml-1 cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-slate-100">
          {/* Left: Rendered PDF Canvas Image (Full Fit & Zoomable) */}
          <div className="lg:col-span-7 bg-slate-950 p-4 flex items-start justify-center overflow-auto min-h-[350px]">
            {loading ? (
              <div className="flex flex-col items-center justify-center my-auto space-y-3 text-slate-300 text-xs">
                <div className="w-9 h-9 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                <span>Rendering High-Resolution PDF...</span>
              </div>
            ) : imageUrl ? (
              <div className="flex items-center justify-center min-w-full min-h-full my-auto p-2">
                <img
                  src={imageUrl}
                  alt={`Job Card Page ${card.pageNumber}`}
                  className="shadow-2xl rounded-lg border border-slate-700 bg-white transition-all duration-150 object-contain"
                  style={{
                    width: fitMode === 'contain' && zoom === 1.0 ? 'auto' : `${zoom * 100}%`,
                    maxHeight: fitMode === 'contain' && zoom === 1.0 ? 'calc(90vh - 100px)' : 'none',
                    maxWidth: fitMode === 'contain' && zoom === 1.0 ? '100%' : 'none',
                  }}
                />
              </div>
            ) : (
              <div className="text-xs text-slate-400 my-auto">PDF preview unavailable</div>
            )}
          </div>

          {/* Right: Complete PDF Information Panel */}
          <div className="lg:col-span-5 bg-white border-l border-slate-200 p-5 overflow-y-auto space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Full Extracted Job Card Information</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Page {card.pageNumber}</span>
            </div>

            {/* Consecutive 6 Days Absent Warning Banner if active */}
            {card.isConsecutive6DaysAbsent && (
              <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-rose-900 flex items-center space-x-2 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-xs text-rose-800">⚠️ Attendance Alert: 6 Consecutive Days Absent</h4>
                  <p className="text-[11px] text-rose-700 mt-0.5">
                    This employee card has been flagged for 6 continuous absent days in the pay period.
                  </p>
                </div>
              </div>
            )}

            {/* Employee Profile Header Card */}
            <div className="p-3.5 bg-gradient-to-r from-indigo-50 to-slate-50 rounded-xl border border-indigo-100 space-y-2">
              <div>
                <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider block">
                  Employee Code
                </span>
                <p className="font-mono font-extrabold text-indigo-900 text-base">{card.empCode}</p>
              </div>

              {card.empName && (
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Employee Name</span>
                  <p className="font-bold text-slate-900 text-sm">{cleanEmpName(card.empName)}</p>
                </div>
              )}
            </div>

            {/* Organization & Role Grid */}
            <div>
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center space-x-1">
                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Department & Role Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 text-[10px] font-semibold block">Band / Grade</span>
                  <p className="font-bold text-slate-800 text-xs mt-0.5 flex items-center space-x-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{card.band ? (card.band.startsWith('Band') ? card.band : `Band-${card.band}`) : 'N/A'}</span>
                  </p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 text-[10px] font-semibold block">Section / Unit</span>
                  <p className="font-medium text-slate-800 text-xs mt-0.5">{card.section || 'N/A'}</p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 text-[10px] font-semibold block">Department</span>
                  <p className="font-medium text-slate-800 text-xs mt-0.5">{card.department || 'N/A'}</p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 text-[10px] font-semibold block">Designation / Role</span>
                  <p className="font-medium text-slate-800 text-xs mt-0.5">{cleanDesignation(card.designation) || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Raw PDF Extracted Text View (Hidden by default, expandable) */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <div className="flex items-center justify-between p-3 bg-slate-100/90 border-b border-slate-200">
                <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-600" />
                  <span>Full PDF Raw Extracted Text</span>
                </h4>
                <div className="flex items-center space-x-2">
                  {showRawText && (
                    <button
                      onClick={handleCopyRawText}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center space-x-1 cursor-pointer bg-white px-2 py-1 rounded border border-slate-200"
                    >
                      {copiedRawText ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedRawText ? 'Copied' : 'Copy Text'}</span>
                    </button>
                  )}
                  <button
                    onClick={() => setShowRawText(!showRawText)}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200 transition-colors cursor-pointer flex items-center space-x-1"
                  >
                    <span>{showRawText ? 'Hide Text' : 'Show More'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showRawText ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {showRawText && (
                <div className="p-3 bg-slate-900 border-t border-slate-800 animate-fadeIn">
                  <pre className="text-slate-200 font-mono text-[10px] leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap">
                    {card.rawText || 'No raw text found for this page'}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
