import React, { useState } from 'react';
import { Lock, User, Key, Eye, EyeOff, ShieldCheck, X, Check, Power, HelpCircle, AlertTriangle } from 'lucide-react';

const SmileLogoIcon: React.FC<{ className?: string }> = ({ className = "w-16 h-16" }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <radialGradient id="smiley3d" cx="40%" cy="35%" r="60%" fx="35%" fy="30%">
        <stop offset="0%" stopColor="#FFF275" />
        <stop offset="50%" stopColor="#FFD400" />
        <stop offset="85%" stopColor="#FFAA00" />
        <stop offset="100%" stopColor="#E68A00" />
      </radialGradient>
      <radialGradient id="blushLeft" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FF416C" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#FF416C" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#FF416C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="blushRight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FF416C" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#FF416C" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#FF416C" stopOpacity="0" />
      </radialGradient>
      <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.15" />
      </filter>
    </defs>
    {/* 3D Yellow Sphere */}
    <circle cx="50" cy="50" r="46" fill="url(#smiley3d)" filter="url(#softShadow)" />
    
    {/* Rosy Blush Cheeks */}
    <ellipse cx="23" cy="55" rx="13" ry="9" fill="url(#blushLeft)" />
    <ellipse cx="77" cy="55" rx="13" ry="9" fill="url(#blushRight)" />
    
    {/* Curved Happy Eyes (^ ^ shape) */}
    <path d="M 28 44 A 8 8 0 0 1 42 44" stroke="#522200" strokeWidth="5.5" strokeLinecap="round" fill="none" />
    <path d="M 58 44 A 8 8 0 0 1 72 44" stroke="#522200" strokeWidth="5.5" strokeLinecap="round" fill="none" />
    
    {/* Soft Curved Smile */}
    <path d="M 33 59 A 17 17 0 0 0 67 59" stroke="#522200" strokeWidth="5.5" strokeLinecap="round" fill="none" />
  </svg>
);

interface AuthSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserId: string;
  currentPassword: string;
  onChangeCredentials: (newUserId: string, newPass: string) => void;
  isAuthEnabled: boolean;
  onToggleAuthEnabled: (enabled: boolean) => void;
}

export const AuthSettingsModal: React.FC<AuthSettingsModalProps> = ({
  isOpen,
  onClose,
  currentUserId,
  currentPassword,
  onChangeCredentials,
  isAuthEnabled,
  onToggleAuthEnabled,
}) => {
  const [oldPasswordInput, setOldPasswordInput] = useState('');
  const [newUserId, setNewUserId] = useState(currentUserId);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Security Question Modal for Disabling Auth or Saving Changes
  const [securityModalAction, setSecurityModalAction] = useState<'disable' | 'save' | null>(null);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [securityError, setSecurityError] = useState('');

  if (!isOpen) return null;

  const handleToggleClick = () => {
    if (isAuthEnabled) {
      // Opening security question modal to confirm disable
      setSecurityAnswer('');
      setSecurityError('');
      setSecurityModalAction('disable');
    } else {
      // Enabling auth directly
      onToggleAuthEnabled(true);
    }
  };

  const handleVerifySecurityQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (securityAnswer.trim() === 'Travel.') {
      if (securityModalAction === 'disable') {
        onToggleAuthEnabled(false);
      } else if (securityModalAction === 'save') {
        onChangeCredentials(newUserId.trim(), newPassword);
        setSuccessMsg('User ID and Password updated successfully!');
        setOldPasswordInput('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          setSuccessMsg('');
        }, 3000);
      }
      setSecurityModalAction(null);
      setSecurityAnswer('');
      setSecurityError('');
    } else {
      setSecurityError('Incorrect answer. Please try again!');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (oldPasswordInput !== currentPassword) {
      setErrorMsg('Incorrect old password. Please enter your current password.');
      return;
    }

    if (!newUserId.trim()) {
      setErrorMsg('User ID cannot be empty.');
      return;
    }

    if (!newPassword) {
      setErrorMsg('Please enter a new password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    // Show security verification modal before saving changes
    setSecurityAnswer('');
    setSecurityError('');
    setSecurityModalAction('save');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-5 relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Security & Login Settings</h3>
              <p className="text-xs text-slate-500">Manage User ID & Password protection</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Enable / Disable Toggle */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-800 block">Password Protection</span>
            <span className="text-[11px] text-slate-500">
              {isAuthEnabled ? 'Require login when users open app' : 'App is accessible to everyone'}
            </span>
          </div>
          <button
            onClick={handleToggleClick}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center space-x-1.5 transition-all ${
              isAuthEnabled
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{isAuthEnabled ? 'ENABLED' : 'DISABLED'}</span>
          </button>
        </div>

        {/* Change Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Change User ID & Password</h4>

          {errorMsg && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium flex items-center space-x-1.5">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Old Password Verification */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password (Required)</label>
            <div className="relative">
              <Key className="w-4 h-4 text-amber-500 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={oldPasswordInput}
                onChange={(e) => setOldPasswordInput(e.target.value)}
                placeholder="Enter current password"
                className="w-full pl-9 pr-9 py-2 bg-amber-50/50 border border-amber-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Set User ID</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                readOnly
                value={newUserId}
                className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-xs text-slate-600 font-medium cursor-not-allowed select-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-xs"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs shadow-2xs inline-flex items-center space-x-1"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>

      {/* Security Question Pop-Up Modal when Disabling Protection or Saving Changes */}
      {securityModalAction !== null && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4 relative text-center">
            <div className="flex justify-center mx-auto">
              <SmileLogoIcon className="w-16 h-16 drop-shadow-md" />
            </div>

            <div>
              <h3 className="font-bold text-slate-800 text-base">Security Verification</h3>
              <p className="text-xs text-slate-500 mt-1">
                {securityModalAction === 'disable'
                  ? 'Please answer the security question below to disable password protection:'
                  : 'Please answer the security question below to save changes:'}
              </p>
            </div>

            <div className="bg-amber-50/80 border border-amber-200 p-3 rounded-xl">
              <span className="text-xs font-bold text-amber-900 block">
                &ldquo; What does Tanvir like to do ? &rdquo;
              </span>
            </div>

            <form onSubmit={handleVerifySecurityQuestion} className="space-y-3">
              {securityError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-semibold">
                  {securityError}
                </div>
              )}

              <div>
                <input
                  type="text"
                  required
                  value={securityAnswer}
                  onChange={(e) => setSecurityAnswer(e.target.value)}
                  placeholder="Enter your answer"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-amber-500 focus:bg-white focus:outline-none transition-all text-center font-medium"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSecurityModalAction(null);
                    setSecurityError('');
                    setSecurityAnswer('');
                  }}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-2xs"
                >
                  {securityModalAction === 'disable' ? 'Confirm Disable' : 'Confirm Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
