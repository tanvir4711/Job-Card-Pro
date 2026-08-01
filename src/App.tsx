import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { PdfUploader } from './components/PdfUploader';
import { FilterControls } from './components/FilterControls';
import { JobCardGrid, cleanDesignation } from './components/JobCardGrid';
import { PdfViewerModal } from './components/PdfViewerModal';
import { ExportSummaryBar } from './components/ExportSummaryBar';
import { ParsedFile, JobCard, FilterMode, SortOption, ExtractionConfig, BulkPasteAnalysis } from './types';
import { parsePdfFile } from './lib/pdfParser';
import { generateFilteredPdf, downloadFile, printPdf } from './lib/pdfExporter';
import { exportCardsToExcel } from './lib/excelExporter';
import { generateSamplePdf } from './lib/sampleGenerator';
import { DownloadRenameModal } from './components/DownloadRenameModal';
import { PasteSerialModal } from './components/PasteSerialModal';
import { AuthModal } from './components/AuthModal';
import { AuthSettingsModal } from './components/AuthSettingsModal';
import { LastWorkingDateModal } from './components/LastWorkingDateModal';
import { FileText, Sparkles, Filter, CheckCircle2, Layers, ArrowRight } from 'lucide-react';

export default function App() {
  const [fileMap, setFileMap] = useState<Map<string, ArrayBuffer>>(new Map());
  const [parsedFiles, setParsedFiles] = useState<ParsedFile[]>([]);
  const [extractionConfig, setExtractionConfig] = useState<ExtractionConfig>({
    empCodeRegex: '',
    searchPrefix: 'EMP CODE',
    caseSensitive: false,
  });

  const FILTER_STORAGE_KEY = 'job_card_filters_v1';

  const [filterMode, setFilterMode] = useState<FilterMode>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.filterMode) return parsed.filterMode;
      }
    } catch {}
    return 'all';
  });

  const [selectedEmpCode, setSelectedEmpCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedEmpCode === 'string') return parsed.selectedEmpCode;
      }
    } catch {}
    return '';
  });

  const [selectedBand, setSelectedBand] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedBand === 'string') return parsed.selectedBand;
      }
    } catch {}
    return '';
  });

  const [selectedDesignation, setSelectedDesignation] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.selectedDesignation === 'string') return parsed.selectedDesignation;
      }
    } catch {}
    return '';
  });

  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  const [pastedText, setPastedText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.pastedText === 'string') return parsed.pastedText;
      }
    } catch {}
    return '';
  });

  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.searchQuery === 'string') return parsed.searchQuery;
      }
    } catch {}
    return '';
  });

  const [sortBy, setSortBy] = useState<SortOption>(() => {
    try {
      const saved = localStorage.getItem('job_card_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.sortBy) return parsed.sortBy;
      }
    } catch {}
    return 'serial';
  });

  const [isPasteSerialModalOpen, setIsPasteSerialModalOpen] = useState(false);

  // Security & Authentication State
  const [isAuthEnabled, setIsAuthEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('app_auth_enabled');
      return saved ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [authUserId, setAuthUserId] = useState<string>(() => {
    return localStorage.getItem('app_auth_userid') || 'admin';
  });

  const [authPassword, setAuthPassword] = useState<string>(() => {
    return localStorage.getItem('app_auth_password') || '123456';
  });

  // Always require login on page reload/refresh
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loginTime, setLoginTime] = useState<number | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>('Homepage reloaded. Please log in to access the application.');

  const [isAuthSettingsOpen, setIsAuthSettingsOpen] = useState(false);

  const handleLogin = (uId: string, pass: string): boolean => {
    if (uId.toLowerCase() === authUserId.toLowerCase() && pass === authPassword) {
      setIsAuthenticated(true);
      setLoginTime(Date.now());
      setSessionNotice(null);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoginTime(null);
    setSessionNotice('You have logged out.');
  };

  // 30-Minute Session Timeout (Auto Logout after 30 mins)
  useEffect(() => {
    if (!isAuthenticated || !loginTime) return;

    const checkSessionInterval = setInterval(() => {
      const elapsed = Date.now() - loginTime;
      const THIRTY_MINUTES_MS = 30 * 60 * 1000; // 30 minutes
      if (elapsed >= THIRTY_MINUTES_MS) {
        setIsAuthenticated(false);
        setLoginTime(null);
        setSessionNotice('Your session has expired after 30 minutes. Please log in again.');
      }
    }, 5000);

    return () => clearInterval(checkSessionInterval);
  }, [isAuthenticated, loginTime]);

  const handleChangeCredentials = (newUserId: string, newPass: string) => {
    setAuthUserId(newUserId);
    setAuthPassword(newPass);
    localStorage.setItem('app_auth_userid', newUserId);
    localStorage.setItem('app_auth_password', newPass);
  };

  const handleToggleAuthEnabled = (enabled: boolean) => {
    setIsAuthEnabled(enabled);
    localStorage.setItem('app_auth_enabled', JSON.stringify(enabled));
  };

  // Automatically persist filter criteria and sort options to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(
        'job_card_filters_v1',
        JSON.stringify({
          filterMode,
          selectedEmpCode,
          selectedBand,
          selectedDesignation,
          pastedText,
          searchQuery,
          sortBy,
        })
      );
    } catch (e) {
      console.warn('Failed to persist filter settings to localStorage:', e);
    }
  }, [filterMode, selectedEmpCode, selectedBand, selectedDesignation, pastedText, searchQuery, sortBy]);

  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set());
  const [inspectedCard, setInspectedCard] = useState<JobCard | null>(null);

  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [sampleProgress, setSampleProgress] = useState(0);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isLastWorkingDateModalOpen, setIsLastWorkingDateModalOpen] = useState(false);

  const [updateNotification, setUpdateNotification] = useState<string | null>(null);

  // All extracted job cards combined
  const allJobCards = useMemo(() => {
    return parsedFiles.flatMap((f) => f.jobCards);
  }, [parsedFiles]);

  // Handle PDF file upload (supports up to 10,000 pages & automatic file updating)
  const handleFileUpload = async (files: FileList | File[]) => {
    const pdfFiles = Array.from(files).filter((f) => f.type === 'application/pdf' || f.name.endsWith('.pdf'));
    if (pdfFiles.length === 0) return;

    setIsProcessingFiles(true);

    for (const file of pdfFiles) {
      // Check if file with same name already exists -> if so, remove previous version to update cleanly
      const existing = parsedFiles.find((f) => f.name === file.name);
      if (existing) {
        handleRemoveFile(existing.id);
      }

      const fileId = `file_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const arrayBuffer = await file.arrayBuffer();

      // Save a sliced copy of array buffer for page rendering & exporting
      setFileMap((prev) => new Map(prev).set(fileId, arrayBuffer.slice(0)));

      // Create initial processing entry
      const placeholder: ParsedFile = {
        id: fileId,
        name: file.name,
        size: file.size,
        pageCount: 0,
        uploadedAt: new Date(),
        jobCards: [],
        isProcessing: true,
        progress: 0,
      };

      setParsedFiles((prev) => {
        const filtered = prev.filter((f) => f.name !== file.name);
        return [...filtered, placeholder];
      });

      try {
        const parsedResult = await parsePdfFile(
          file,
          fileId,
          (progress, totalPages) => {
            setParsedFiles((prev) =>
              prev.map((f) => (f.id === fileId ? { ...f, progress, pageCount: totalPages } : f))
            );
          },
          extractionConfig.empCodeRegex
        );

        setParsedFiles((prev) => prev.map((f) => (f.id === fileId ? parsedResult : f)));

        // Show update notification
        setUpdateNotification(
          `Successfully processed "${file.name}" (${parsedResult.pageCount.toLocaleString()} pages, ${parsedResult.jobCards.length.toLocaleString()} job cards extracted).`
        );
        setTimeout(() => setUpdateNotification(null), 5000);
      } catch (err) {
        console.error('Failed to parse PDF file:', err);
        setParsedFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? { ...f, isProcessing: false, error: 'Failed to process PDF' }
              : f
          )
        );
      }
    }

    setIsProcessingFiles(false);
  };

  // Clear all loaded files and state
  const handleClearAllFiles = () => {
    setParsedFiles([]);
    setFileMap(new Map());
    setSelectedCardIds(new Set());
    setSelectedEmpCode('');
    setPastedText('');
    setSearchQuery('');
  };

  // Remove uploaded file
  const handleRemoveFile = (fileId: string) => {
    setParsedFiles((prev) => prev.filter((f) => f.id !== fileId));
    setFileMap((prev) => {
      const next = new Map(prev);
      next.delete(fileId);
      return next;
    });

    // Remove associated card IDs
    setSelectedCardIds((prev) => {
      const next = new Set(prev);
      allJobCards.filter((c) => c.fileId === fileId).forEach((c) => next.delete(c.id));
      return next;
    });
  };

  // Bulk Paste Analysis
  const bulkAnalysis = useMemo<BulkPasteAnalysis>(() => {
    if (!pastedText.trim()) {
      return {
        totalInputCount: 0,
        uniqueInputCodes: [],
        matchedCodes: [],
        missingCodes: [],
        matchedJobCards: [],
      };
    }

    // Split pasted string by line breaks, commas, semicolons, tabs, or spaces
    const rawCodes = pastedText
      .split(/[\n\r,;\t]+/)
      .map((c) => c.trim().toUpperCase())
      .filter((c) => c.length > 0);

    const uniqueInputCodes: string[] = Array.from(new Set(rawCodes));

    const matchedCodesSet = new Set<string>();
    const matchedJobCards: JobCard[] = [];

    allJobCards.forEach((card) => {
      if (uniqueInputCodes.includes(card.empCode)) {
        matchedCodesSet.add(card.empCode);
        matchedJobCards.push(card);
      }
    });

    const matchedCodes: string[] = Array.from(matchedCodesSet);
    const missingCodes: string[] = uniqueInputCodes.filter((code: string) => !matchedCodesSet.has(code));

    return {
      totalInputCount: rawCodes.length,
      uniqueInputCodes,
      matchedCodes,
      missingCodes,
      matchedJobCards,
    };
  }, [pastedText, allJobCards]);

  // Unique Bands / Grades list across all loaded cards
  const uniqueBands = useMemo(() => {
    const set = new Set<string>();
    allJobCards.forEach((c) => {
      if (c.band && c.band.trim()) set.add(c.band.trim());
    });
    return Array.from(set).sort();
  }, [allJobCards]);

  // Unique Designations list across all loaded cards
  const uniqueDesignations = useMemo(() => {
    const set = new Set<string>();
    allJobCards.forEach((c) => {
      const des = cleanDesignation(c.designation);
      if (des) set.add(des);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allJobCards]);

  // Filtered Job Cards based on selected mode, band, designation & search
  const filteredJobCards = useMemo(() => {
    let result = allJobCards;

    // Filter by Source PDF File if specified
    if (selectedFileIds.length > 0) {
      result = result.filter((c) => selectedFileIds.includes(c.fileId));
    }

    // Filter Mode 1: Select Dropdown
    if (filterMode === 'select' && selectedEmpCode) {
      result = result.filter((c) => c.empCode === selectedEmpCode);
    }

    // Filter Mode 2: Bulk Paste List
    if (filterMode === 'paste' && pastedText.trim()) {
      const inputSet = new Set(bulkAnalysis.uniqueInputCodes);
      result = result.filter((c) => inputSet.has(c.empCode));
    }

    // Filter by Selected Band / Grade if specified
    if (selectedBand) {
      result = result.filter(
        (c) => (c.band || '').toLowerCase().trim() === selectedBand.toLowerCase().trim()
      );
    }

    // Filter by Selected Designation if specified
    if (selectedDesignation) {
      result = result.filter(
        (c) => cleanDesignation(c.designation).toLowerCase() === selectedDesignation.toLowerCase()
      );
    }

    // Keyword Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.empCode.toLowerCase().includes(q) ||
          (c.empName && c.empName.toLowerCase().includes(q)) ||
          (c.department && c.department.toLowerCase().includes(q)) ||
          (c.designation && cleanDesignation(c.designation).toLowerCase().includes(q)) ||
          (c.band && c.band.toLowerCase().includes(q)) ||
          c.rawText.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allJobCards, filterMode, selectedEmpCode, selectedBand, selectedDesignation, selectedFileIds, pastedText, bulkAnalysis, searchQuery]);

  // Sorted Filtered Job Cards based on custom sort criteria (serial, paste_serial, band_serial)
  const sortedFilteredJobCards = useMemo(() => {
    let result = [...filteredJobCards];

    if (sortBy === 'band_serial') {
      result.sort((a, b) => {
        const bandA = (a.band || '').trim();
        const bandB = (b.band || '').trim();
        if (!bandA && bandB) return 1;
        if (bandA && !bandB) return -1;
        const bandCompare = bandA.localeCompare(bandB, undefined, { numeric: true, sensitivity: 'base' });
        if (bandCompare !== 0) return bandCompare;
        return a.empCode.localeCompare(b.empCode, undefined, { numeric: true }) || ((a.pageNumber || 0) - (b.pageNumber || 0));
      });
    } else if (sortBy === 'paste_serial') {
      const rawCodes = pastedText
        .split(/[\n\r,;\t]+/)
        .map((c) => c.trim().toUpperCase())
        .filter((c) => c.length > 0);
      const uniqueInputCodes = Array.from(new Set<string>(rawCodes));

      const orderMap = new Map<string, number>();
      uniqueInputCodes.forEach((code, index) => {
        if (!orderMap.has(code)) orderMap.set(code, index);
      });

      result.sort((a, b) => {
        const idxA = orderMap.has(a.empCode.toUpperCase()) ? orderMap.get(a.empCode.toUpperCase())! : 999999;
        const idxB = orderMap.has(b.empCode.toUpperCase()) ? orderMap.get(b.empCode.toUpperCase())! : 999999;
        if (idxA !== idxB) return idxA - idxB;
        return (a.pageNumber || 0) - (b.pageNumber || 0);
      });
    } else {
      // Default 'serial': Original PDF sequence
      result.sort((a, b) => (a.pageNumber || 0) - (b.pageNumber || 0));
    }

    return result;
  }, [filteredJobCards, sortBy, pastedText]);

  // Auto-update selected card IDs when filter changes
  const handleSelectAllFiltered = useCallback(() => {
    setSelectedCardIds((prev) => {
      const next = new Set(prev);
      sortedFilteredJobCards.forEach((c) => next.add(c.id));
      return next;
    });
  }, [sortedFilteredJobCards]);

  const handleDeselectAllFiltered = useCallback(() => {
    setSelectedCardIds((prev) => {
      const next = new Set(prev);
      sortedFilteredJobCards.forEach((c) => next.delete(c.id));
      return next;
    });
  }, [sortedFilteredJobCards]);

  const handleToggleCardSelection = useCallback((id: string) => {
    setSelectedCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleClearFilters = () => {
    setSelectedEmpCode('');
    setSelectedBand('');
    setSelectedDesignation('');
    setSelectedFileIds([]);
    setPastedText('');
    setSearchQuery('');
    setFilterMode('all');
    setSortBy('serial');
    try {
      localStorage.removeItem('job_card_filters_v1');
    } catch {}
  };

  // Generate Sample PDF function (e.g., 500 or 1,000 cards)
  const handleGenerateSample = async (count: number = 500) => {
    setIsGeneratingSample(true);
    setSampleProgress(0);

    try {
      const sample = await generateSamplePdf(count, (percent) => {
        setSampleProgress(percent);
      });

      await handleFileUpload([sample.file]);
    } catch (err) {
      console.error('Failed generating sample PDF:', err);
    } finally {
      setIsGeneratingSample(false);
    }
  };

  // Default suggested filename for download
  const defaultDownloadFilename = useMemo(() => {
    const cardsToExport = sortedFilteredJobCards.filter((c) => selectedCardIds.has(c.id));
    if (filterMode === 'select' && selectedEmpCode) {
      return `Job_Cards_${selectedEmpCode}.pdf`;
    }
    if (filterMode === 'paste') {
      return `Bulk_Job_Cards_${cardsToExport.length}_Pages.pdf`;
    }
    return `Filtered_Job_Cards_${cardsToExport.length}_Pages.pdf`;
  }, [sortedFilteredJobCards, selectedCardIds, filterMode, selectedEmpCode]);

  // Print all selected job cards
  const handlePrintAll = async () => {
    const cardsToPrint = sortedFilteredJobCards.filter((c) => selectedCardIds.has(c.id));
    if (cardsToPrint.length === 0) return;

    setIsPrinting(true);

    try {
      const pdfBytes = await generateFilteredPdf(fileMap, cardsToPrint);
      printPdf(pdfBytes);
    } catch (err) {
      console.error('Print PDF failed:', err);
      alert('An error occurred while preparing pages for printing.');
    } finally {
      setIsPrinting(false);
    }
  };

  // Confirm download with custom filename
  const handleConfirmDownloadPdf = async (customFilename: string) => {
    const cardsToExport = sortedFilteredJobCards.filter((c) => selectedCardIds.has(c.id));
    if (cardsToExport.length === 0) return;

    setIsExportingPdf(true);

    try {
      const pdfBytes = await generateFilteredPdf(fileMap, cardsToExport);
      downloadFile(pdfBytes, customFilename);
      setIsDownloadModalOpen(false);
    } catch (err) {
      console.error('Export PDF failed:', err);
      alert('An error occurred while generating the merged PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Export Excel report
  const handleExportExcelReport = () => {
    const cardsToExport = sortedFilteredJobCards.filter((c) => selectedCardIds.has(c.id));
    if (cardsToExport.length === 0) return;

    const filename =
      filterMode === 'select' && selectedEmpCode
        ? `Employee_${selectedEmpCode}_Job_Cards.xlsx`
        : `Employee_Job_Cards_Report_${cardsToExport.length}_Cards.xlsx`;

    exportCardsToExcel(cardsToExport, filename);
  };

  const selectedCardsList = useMemo(() => {
    return sortedFilteredJobCards.filter((c) => selectedCardIds.has(c.id));
  }, [sortedFilteredJobCards, selectedCardIds]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900 pb-28">
      {/* Top Navigation */}
      <Header
        onGenerateSample={handleGenerateSample}
        isGeneratingSample={isGeneratingSample}
        sampleProgress={sampleProgress}
        onOpenAuthSettings={() => setIsAuthSettingsOpen(true)}
        isAuthEnabled={isAuthEnabled}
        onLogout={handleLogout}
      />

      {/* Authentication Protection Overlay (if enabled and user is logged out) */}
      <AuthModal
        isAuthenticated={isAuthenticated}
        onLogin={handleLogin}
        currentUserId={authUserId}
        onChangeCredentials={handleChangeCredentials}
        isAuthEnabled={isAuthEnabled}
        onToggleAuthEnabled={handleToggleAuthEnabled}
        onLogout={handleLogout}
        sessionNotice={sessionNotice}
      />

      {/* Security & Password Settings Modal */}
      <AuthSettingsModal
        isOpen={isAuthSettingsOpen}
        onClose={() => setIsAuthSettingsOpen(false)}
        currentUserId={authUserId}
        currentPassword={authPassword}
        onChangeCredentials={handleChangeCredentials}
        isAuthEnabled={isAuthEnabled}
        onToggleAuthEnabled={handleToggleAuthEnabled}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6 flex-1">
        {/* Welcome / Empty State Callout if no file uploaded */}
        {parsedFiles.length === 0 && (
          <div className="bg-[#294bbf] text-white rounded-2xl p-6 sm:p-8 shadow-md border border-indigo-300/30 relative overflow-hidden">
            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-400/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Bulk Job Card Processing</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Upload Thousands of Job Cards in a Single PDF
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Filter by selecting an Employee Code from a dropdown or <strong>paste hundreds of Employee Codes</strong> at once. Filter, inspect, and download a single compiled PDF file containing only the matching employee job cards!
              </p>
            </div>
          </div>
        )}

        {/* Update Notification Banner */}
        {updateNotification && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl shadow-2xs flex items-center justify-between animate-fadeIn">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{updateNotification}</span>
            </div>
            <button
              onClick={() => setUpdateNotification(null)}
              className="text-emerald-600 hover:text-emerald-900 ml-4 font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Section 1: PDF Upload & Status Area */}
        <PdfUploader
          parsedFiles={parsedFiles}
          selectedFileIds={selectedFileIds}
          setSelectedFileIds={setSelectedFileIds}
          onFileUpload={handleFileUpload}
          onRemoveFile={handleRemoveFile}
          onClearAllFiles={handleClearAllFiles}
          config={extractionConfig}
          onConfigChange={setExtractionConfig}
          isProcessing={isProcessingFiles}
        />

        {/* Section 2: Dual Filtering & Bulk Paste Controls */}
        {allJobCards.length > 0 && (
          <FilterControls
            allJobCards={allJobCards}
            parsedFiles={parsedFiles}
            selectedFileIds={selectedFileIds}
            setSelectedFileIds={setSelectedFileIds}
            filterMode={filterMode}
            setFilterMode={setFilterMode}
            selectedEmpCode={selectedEmpCode}
            setSelectedEmpCode={setSelectedEmpCode}
            selectedBand={selectedBand}
            setSelectedBand={setSelectedBand}
            uniqueBands={uniqueBands}
            selectedDesignation={selectedDesignation}
            setSelectedDesignation={setSelectedDesignation}
            uniqueDesignations={uniqueDesignations}
            pastedText={pastedText}
            setPastedText={setPastedText}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            bulkAnalysis={bulkAnalysis}
            onClearFilters={handleClearFilters}
            onOpenLastWorkingDateReport={() => setIsLastWorkingDateModalOpen(true)}
          />
        )}

        {/* Section 3: Job Card Grid */}
        {allJobCards.length > 0 && (
          <JobCardGrid
            jobCards={sortedFilteredJobCards}
            selectedCardIds={selectedCardIds}
            filterMode={filterMode}
            onToggleCardSelection={handleToggleCardSelection}
            onSelectAll={handleSelectAllFiltered}
            onDeselectAll={handleDeselectAllFiltered}
            onInspectCard={(card) => setInspectedCard(card)}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            pastedText={pastedText}
            onOpenPasteSerialModal={() => setIsPasteSerialModalOpen(true)}
          />
        )}
      </main>

      {/* Floating Action Bar for Printing & Downloading PDF */}
      <ExportSummaryBar
        selectedCards={selectedCardsList}
        totalFilteredCardsCount={sortedFilteredJobCards.length}
        onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
        onPrintAll={handlePrintAll}
        isExportingPdf={isExportingPdf}
        isPrinting={isPrinting}
      />

      {/* Rename PDF File Name Modal before downloading */}
      <DownloadRenameModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        onConfirm={handleConfirmDownloadPdf}
        defaultFilename={defaultDownloadFilename}
        cardCount={selectedCardsList.length}
        isExporting={isExportingPdf}
      />

      {/* Paste Serial List Modal for custom sorting */}
      <PasteSerialModal
        isOpen={isPasteSerialModalOpen}
        onClose={() => setIsPasteSerialModalOpen(false)}
        pastedText={pastedText}
        onSave={(newText) => {
          setPastedText(newText);
          setSortBy('paste_serial');
        }}
        cardCount={sortedFilteredJobCards.length}
      />

      {/* Inspection Modal */}
      <PdfViewerModal
        card={inspectedCard}
        fileMap={fileMap}
        allCards={sortedFilteredJobCards}
        onSelectCard={(card) => setInspectedCard(card)}
        onClose={() => setInspectedCard(null)}
      />

      {/* Last Working Date Report & Excel Export Modal */}
      <LastWorkingDateModal
        isOpen={isLastWorkingDateModalOpen}
        onClose={() => setIsLastWorkingDateModalOpen(false)}
        cards={sortedFilteredJobCards.length > 0 ? sortedFilteredJobCards : allJobCards}
      />
    </div>
  );
}
