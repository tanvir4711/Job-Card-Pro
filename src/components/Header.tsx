import React from 'react';
import { ShieldCheck, Lock, KeyRound, LogOut } from 'lucide-react';
import logoImg from '../assets/images/job_card_logo_1785515001488.jpg';

interface HeaderProps {
  onGenerateSample?: (count: number) => void;
  isGeneratingSample?: boolean;
  sampleProgress?: number;
  onOpenAuthSettings?: () => void;
  isAuthEnabled?: boolean;
  onLogout?: () => void;
}

const AdminGearLogoIcon: React.FC<{ className?: string }> = ({ className = "w-7 h-7" }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Outer Dark Blue Gear with 8 Teeth */}
    <path
      d="M42 10 C42 7.8 43.8 6 46 6 H54 C56.2 6 58 7.8 58 10 V14.2 C61.8 15.2 65.4 16.8 68.7 18.9 L71.7 15.9 C73.3 14.3 75.8 14.3 77.4 15.9 L83.1 21.6 C84.7 23.2 84.7 25.7 83.1 27.3 L80.1 30.3 C82.2 33.6 83.8 37.2 84.8 41 H89 C91.2 41 93 42.8 93 45 V53 C93 55.2 91.2 57 89 57 H84.8 C83.8 60.8 82.2 64.4 80.1 67.7 L83.1 70.7 C84.7 72.3 84.7 74.8 83.1 76.4 L77.4 82.1 C75.8 83.7 73.3 83.7 71.7 82.1 L68.7 79.1 C65.4 81.2 61.8 82.8 58 83.8 V88 C58 90.2 56.2 92 54 92 H46 C43.8 92 42 90.2 42 88 V83.8 C38.2 82.8 34.6 81.2 31.3 79.1 L28.3 82.1 C26.7 83.7 24.2 83.7 22.6 82.1 L16.9 76.4 C15.3 74.8 15.3 72.3 16.9 70.7 L19.9 67.7 C17.8 64.4 16.2 60.8 15.2 57 H11 C8.8 57 7 55.2 7 53 V45 C7 42.8 8.8 41 11 41 H15.2 C16.2 37.2 17.8 33.6 19.9 30.3 L16.9 27.3 C15.3 25.7 15.3 23.2 16.9 21.6 L22.6 15.9 C24.2 14.3 26.7 14.3 28.3 15.9 L31.3 18.9 C34.6 16.8 38.2 15.2 42 14.2 V10 Z"
      fill="#1d2a44"
    />
    {/* Inner White Circle */}
    <circle cx="50" cy="49" r="27" fill="#ffffff" />
    {/* Blue User Head */}
    <circle cx="50" cy="41" r="9.5" fill="#1d64f2" />
    {/* Blue User Body */}
    <path
      d="M34 62.5 C34 54.5 40.5 50.5 50 50.5 C59.5 50.5 66 54.5 66 62.5 C66 65.5 63.5 67 60 67 H40 C36.5 67 34 65.5 34 62.5 Z"
      fill="#1d64f2"
    />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  onOpenAuthSettings,
  isAuthEnabled,
  onLogout,
}) => {
  return (
    <header className="bg-[#294bbf] border-b border-indigo-900/50 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between bg-[#294bbf]">
        <div className="flex items-center space-x-3">
          <div className="bg-white p-1 rounded-xl shadow-sm flex items-center justify-center border border-indigo-100/30 overflow-hidden flex-shrink-0" style={{ width: '51.6667px', height: '47.6667px' }}>
            <img
              src={logoImg}
              alt="Job Card App"
              className="w-full h-full object-contain"
              style={{ width: '51.6667px', height: '47.6667px' }}
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-semibold text-lg text-slate-100 tracking-tight">
                Job Card Pro
              </h1>
            </div>
            <p className="text-xs text-[#d9e5f0] hidden sm:block">
              Upload multi-page PDF job cards, filter by single or pasted bulk employee codes & export merged PDFs
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3">
          {onOpenAuthSettings && (
            <button
              onClick={onOpenAuthSettings}
              className="relative p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-white/40 flex items-center justify-center shadow-sm"
              title="Admin Option / Password Security Settings"
            >
              <AdminGearLogoIcon className="w-7 h-7 sm:w-8 sm:h-8" />
              {isAuthEnabled && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#294bbf] animate-pulse" />
              )}
            </button>
          )}

          {isAuthEnabled && onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-lg border border-rose-300/30 transition-all"
              title="Lock App / Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <div
            className="hidden lg:flex items-center space-x-1 text-[8.5px] leading-[14px] font-normal text-indigo-100 bg-white/10 px-2.5 py-1 rounded-lg border border-white/20 text-center not-italic no-underline"
            style={{ fontFamily: 'Arial, sans-serif', fontSize: '8.5px' }}
          >
            <ShieldCheck className="w-3 h-3 text-emerald-300 mr-1 flex-shrink-0" />
            <span>© 2026 Tanvir Hassan. All Rights Reserved.</span>
          </div>
        </div>
      </div>
    </header>
  );
};


