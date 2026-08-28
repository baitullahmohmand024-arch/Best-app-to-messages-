import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Moon, 
  Sun, 
  ShieldCheck, 
  Bell, 
  BellOff, 
  HelpCircle, 
  UserX, 
  LogOut, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { userProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [activeSection, setActiveSection] = useState<'main' | 'privacy' | 'help'>('main');

  if (!isOpen || !userProfile) return null;

  const handleLogout = async () => {
    if (confirm('Are you sure you want to log out?')) {
      onClose();
      await logout();
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="settings-modal-overlay" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none"
      >
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          id="settings-modal"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 shadow-2xl z-10"
        >
          <button
            id="settings-modal-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-left mb-6 pt-1">
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
              Settings
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Account preferences & security
            </p>
          </div>

          {activeSection === 'main' && (
            <div className="space-y-4">
              {/* Account summary */}
              <div className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-zinc-200">{userProfile.name}</p>
                  <p className="text-[11px] text-zinc-500">{userProfile.email}</p>
                </div>
                <div className="px-2 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 font-mono">
                  Google Auth
                </div>
              </div>

              {/* Preferences List */}
              <div className="space-y-1 rounded-xl bg-zinc-950/40 border border-zinc-800/60 p-1">
                {/* Theme toggle */}
                <button
                  id="toggle-theme-btn"
                  type="button"
                  onClick={toggleTheme}
                  className="w-full px-3.5 py-3 rounded-lg flex items-center justify-between text-xs text-zinc-300 hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {theme === 'dark' ? (
                      <Moon className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500" />
                    )}
                    <span>Appearance</span>
                  </div>
                  <span className="text-[11px] text-zinc-500 capitalize">{theme} Mode</span>
                </button>

                {/* Notifications toggle */}
                <button
                  type="button"
                  onClick={() => setNotifications(!notifications)}
                  className="w-full px-3.5 py-3 rounded-lg flex items-center justify-between text-xs text-zinc-300 hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    {notifications ? (
                      <Bell className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <BellOff className="w-4 h-4 text-zinc-500" />
                    )}
                    <span>Sound & Alerts</span>
                  </div>
                  <span className={`text-[11px] font-medium ${notifications ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {notifications ? 'Enabled' : 'Muted'}
                  </span>
                </button>

                {/* Privacy & Security */}
                <button
                  type="button"
                  onClick={() => setActiveSection('privacy')}
                  className="w-full px-3.5 py-3 rounded-lg flex items-center justify-between text-xs text-zinc-300 hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Privacy & Connections</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                </button>

                {/* Help guide */}
                <button
                  type="button"
                  onClick={() => setActiveSection('help')}
                  className="w-full px-3.5 py-3 rounded-lg flex items-center justify-between text-xs text-zinc-300 hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                    <span>How Connections Work</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                </button>
              </div>

              {/* Logout Button */}
              <button
                id="settings-logout-btn"
                type="button"
                onClick={handleLogout}
                className="w-full h-11 px-4 rounded-xl bg-red-950/30 hover:bg-red-950/60 text-red-300 border border-red-900/40 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}

          {activeSection === 'privacy' && (
            <div className="space-y-4 text-left">
              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2 text-xs text-zinc-300 leading-relaxed">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Private Invitation Protocol</span>
                </div>
                <p className="text-zinc-400">
                  Your profile is strictly hidden from public directories. Only people with whom you exchange one-time invitation links can message you.
                </p>
                <p className="text-zinc-400">
                  Invitations expire after 48 hours and can only be used once.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('main')}
                className="w-full py-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium text-center"
              >
                Back to Settings
              </button>
            </div>
          )}

          {activeSection === 'help' && (
            <div className="space-y-4 text-left">
              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2.5 text-xs text-zinc-300 leading-relaxed">
                <h4 className="font-semibold text-zinc-200">Connecting in 3 Steps:</h4>
                <ol className="list-decimal list-inside space-y-1 text-zinc-400">
                  <li>Tap the <strong className="text-zinc-200">+</strong> button on the Messages screen.</li>
                  <li>Tap <strong className="text-zinc-200">Generate Invitation Link</strong> and share it with your friend.</li>
                  <li>Your friend opens the link, signs in, and the private chat opens automatically!</li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('main')}
                className="w-full py-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium text-center"
              >
                Back to Settings
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
