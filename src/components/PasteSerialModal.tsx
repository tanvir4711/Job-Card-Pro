import React, { useState, useEffect } from 'react';
import { X, ListOrdered, Check } from 'lucide-react';

interface PasteSerialModalProps {
  isOpen: boolean;
  onClose: () => void;
  pastedText: string;
  onSave: (text: string) => void;
  cardCount: number;
}

export const PasteSerialModal: React.FC<PasteSerialModalProps> = ({
  isOpen,
  onClose,
  pastedText,
  onSave,
  cardCount,
}) => {
  const [text, setText] = useState(pastedText);

  useEffect(() => {
    if (isOpen) {
      setText(pastedText);
    }
  }, [isOpen, pastedText]);

  if (!isOpen) return null;

  const count = text
    .split(/[\n\r,;\t]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0).length;

  const handleApply = () => {
    onSave(text);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <ListOrdered className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Paste Serial List for Custom Sorting</h3>
              <p className="text-[11px] text-slate-400">
                Job cards will be arranged in the exact order of serials/codes below
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Enter / Paste Employee Codes or Serials:
              </label>
              <span className="text-[11px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                {count} Serials Listed
              </span>
            </div>
            <textarea
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste employee codes or serial numbers e.g.&#10;E1005&#10;E1001&#10;E1088"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all shadow-2xs"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-[11px] text-slate-500 max-w-[260px]">
              Matching job cards ({cardCount} available) will be ordered according to this list.
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Apply Sort Order</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
