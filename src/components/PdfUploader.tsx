import React, { useRef, useState, useEffect } from 'react';
import { Upload, FileUp, Settings, FileCheck, Trash2, AlertCircle, RefreshCw, Layers, ChevronDown, ChevronUp } from 'lucide-react';
import { ParsedFile, ExtractionConfig } from '../types';

interface PdfUploaderProps {
  parsedFiles: ParsedFile[];
  selectedFileIds?: string[];
  setSelectedFileIds?: (ids: string[]) => void;
  onFileUpload: (files: FileList | File[]) => void;
  onRemoveFile: (id: string) => void;
  onClearAllFiles?: () => void;
  config: ExtractionConfig;
  onConfigChange: (config: ExtractionConfig) => void;
  isProcessing: boolean;
}

export const PdfUploader: React.FC<PdfUploaderProps> = ({
  parsedFiles,
  selectedFileIds = [],
  setSelectedFileIds,
  onFileUpload,
  onRemoveFile,
  onClearAllFiles,
  config,
  onConfigChange,
  isProcessing,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAdvancedConfig, setShowAdvancedConfig] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isAnyProcessing = isProcessing || parsedFiles.some((f) => f.isProcessing);

  // Show uploader div during file upload/processing; auto-collapse after upload finishes
  useEffect(() => {
    if (isAnyProcessing) {
      setIsCollapsed(false);
    } else if (parsedFiles.length > 0) {
      setIsCollapsed(true);
    }
  }, [isAnyProcessing, parsedFiles.length]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileUpload(e.dataTransfer.files);
    }
  };

  const totalPages = parsedFiles.reduce((sum, f) => sum + f.pageCount, 0);
  const totalCards = parsedFiles.reduce((sum, f) => sum + f.jobCards.length, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header Bar with Arrow Toggle Button when files are uploaded */}
      {parsedFiles.length > 0 && (
        <div
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="px-5 py-3.5 bg-slate-50 hover:bg-slate-100/80 transition-colors cursor-pointer flex items-center justify-between border-b border-slate-200 select-none"
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-800">PDF Upload & Source Files</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-800 rounded-full">
                  {parsedFiles.length} {parsedFiles.length === 1 ? 'File' : 'Files'} Loaded
                </span>
                <span className="hidden sm:inline-block text-xs text-slate-500">
                  ({totalPages.toLocaleString()} Pages • {totalCards.toLocaleString()} Job Cards)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isCollapsed
                  ? 'PDF section hidden. Click arrow button to expand and manage files.'
                  : 'Click arrow button to hide PDF upload section.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsCollapsed(!isCollapsed);
            }}
            className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-white rounded-xl border border-slate-200/80 transition-all cursor-pointer shadow-2xs flex items-center space-x-1 text-xs font-semibold shrink-0"
            title={isCollapsed ? 'Show PDF Upload Div' : 'Hide PDF Upload Div'}
          >
            <span className="hidden sm:inline">{isCollapsed ? 'Show' : 'Hide'}</span>
            {isCollapsed ? <ChevronDown className="w-4.5 h-4.5 text-indigo-600" /> : <ChevronUp className="w-4.5 h-4.5 text-indigo-600" />}
          </button>
        </div>
      )}

      {/* Main Upload Content (Hidden if collapsed and files are present) */}
      {(!isCollapsed || parsedFiles.length === 0) && (
        <div className="p-5 space-y-4">
          {/* Upload Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/60 scale-[1.01]'
                : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onClick={(e) => {
                (e.target as HTMLInputElement).value = ''; // Always clear value so re-selecting same file triggers onChange
              }}
              onChange={(e) => e.target.files && onFileUpload(e.target.files)}
              accept="application/pdf"
              multiple
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Click to upload or drag & drop your Job Card PDF file(s)
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports <strong>1,000 to 10,000+ page PDFs</strong> with fast background batch parsing & memory optimization
                </p>
              </div>
            </div>
          </div>

          {/* Uploaded Files Summary & Status */}
          {parsedFiles.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider flex items-center space-x-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Loaded PDF Files ({parsedFiles.length})</span>
                </h3>
                <div className="flex items-center space-x-3 text-xs">
                  <span className="text-slate-500">
                    Total Pages: <strong className="text-slate-800">{totalPages.toLocaleString()}</strong>
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">
                    Job Cards Extracted: <strong className="text-indigo-600">{totalCards.toLocaleString()}</strong>
                  </span>

                  {onClearAllFiles && (
                    <button
                      onClick={onClearAllFiles}
                      className="text-rose-600 hover:text-rose-800 font-medium text-xs ml-2 hover:underline inline-flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear All Files</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {parsedFiles.map((file) => {
                  const isSelected = selectedFileIds.length === 0 || selectedFileIds.includes(file.id);
                  return (
                    <div
                      key={file.id}
                      onClick={() => {
                        if (!setSelectedFileIds) return;
                        if (selectedFileIds.length === 0) {
                          setSelectedFileIds([file.id]);
                        } else if (selectedFileIds.includes(file.id)) {
                          const next = selectedFileIds.filter((id) => id !== file.id);
                          setSelectedFileIds(next);
                        } else {
                          setSelectedFileIds([...selectedFileIds, file.id]);
                        }
                      }}
                      className={`flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-indigo-50/70 border-indigo-300 shadow-2xs'
                          : 'bg-slate-50/50 border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // Handled by div onClick
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div className="p-2 bg-rose-100 text-rose-700 rounded-lg flex-shrink-0">
                          <FileCheck className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-semibold text-slate-800 truncate">{file.name}</p>
                            {isSelected && (
                              <span className="text-[10px] font-bold bg-indigo-600 text-white px-1.5 py-0.2 rounded-full flex-shrink-0">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 text-slate-500 text-[11px] mt-0.5">
                            <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                            <span>•</span>
                            <span>{file.pageCount} Pages</span>
                            <span>•</span>
                            <span>{file.jobCards.length} Cards</span>
                          </div>

                          {file.isProcessing && (
                            <div className="mt-1.5 w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-indigo-600 h-full transition-all duration-300"
                                style={{ width: `${file.progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 ml-3">
                        {file.isProcessing ? (
                          <span className="flex items-center text-indigo-600 font-medium space-x-1">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>{file.progress}%</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveFile(file.id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                            title="Remove file"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Advanced Extraction Config Drawer Toggle */}
          <div className="border-t border-slate-100 pt-3">
            <button
              onClick={() => setShowAdvancedConfig(!showAdvancedConfig)}
              className="inline-flex items-center text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors space-x-1"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{showAdvancedConfig ? 'Hide Extraction Settings' : 'Advanced Pattern / Custom Regex Settings'}</span>
            </button>

            {showAdvancedConfig && (
              <div className="mt-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-3 animate-fadeIn">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Custom Employee Code Regex Pattern
                  </label>
                  <input
                    type="text"
                    value={config.empCodeRegex}
                    onChange={(e) => onConfigChange({ ...config, empCodeRegex: e.target.value })}
                    placeholder="e.g. (EMP-\d{4,6}|[A-Z]{2}\d{4})"
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-md text-slate-800 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Leave empty for automatic auto-detection of standard Emp Codes (e.g. EMP-1001, E12345, Staff ID).
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
