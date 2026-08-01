import React, { useState } from 'react';
import { Lock, User, Key, Eye, EyeOff, ShieldCheck, Check, Settings, LogOut } from 'lucide-react';

interface AuthModalProps {
  isAuthenticated: boolean;
  onLogin: (userId: string, pass: string) => boolean;
  currentUserId: string;
  onChangeCredentials: (newUserId: string, newPass: string) => void;
  isAuthEnabled: boolean;
  onToggleAuthEnabled: (enabled: boolean) => void;
  onLogout: () => void;
  sessionNotice?: string | null;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isAuthenticated,
  onLogin,
  currentUserId,
  onChangeCredentials,
  isAuthEnabled,
  onToggleAuthEnabled,
  onLogout,
  sessionNotice,
}) => {
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Change credentials state
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isAuthEnabled) {
    return null;
  }

  // Handle Login Submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const success = onLogin(userIdInput.trim(), passwordInput);
    if (!success) {
      setErrorMsg('Invalid User ID or Password. Please try again.');
    }
  };

  // Handle Changing Credentials
  const handleChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserId.trim() || !newPassword) {
      setErrorMsg('User ID and Password cannot be empty.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    onChangeCredentials(newUserId.trim(), newPassword);
    setSuccessMsg('User ID and Password updated successfully!');
    setErrorMsg('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => {
      setSuccessMsg('');
      setIsChangingPass(false);
    }, 2000);
  };

  // If not authenticated, render Login Screen Overlay
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 sm:p-8 space-y-6 relative overflow-hidden">
          {/* Top Banner accent */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-600 to-blue-500" />

          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-indigo-100 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-inner">
              <Lock className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Protected Application</h2>
            <p className="text-xs text-slate-500">
              Please enter your User ID and Password to access the App.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {sessionNotice && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium text-center shadow-xs">
                {sessionNotice}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium text-center">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">User ID</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={userIdInput}
                  onChange={(e) => setUserIdInput(e.target.value)}
                  placeholder="Enter User ID"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter Password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Login</span>
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <p className="text-[11px] text-slate-400">
              @ 2026 All Rights Reserved.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
