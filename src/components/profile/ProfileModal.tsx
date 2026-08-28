import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Check, Upload, X, LogOut, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PRESET_AVATARS } from '../common/LuxuryAvatars';
import { Avatar } from '../common/Avatar';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { userProfile, updateProfile, logout } = useAuth();
  const [name, setName] = useState<string>(userProfile?.name || '');
  const [photoURL, setPhotoURL] = useState<string>(userProfile?.photoURL || '');
  const [saving, setSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !userProfile) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Please choose an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoURL(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateProfile({
        name: name.trim(),
        photoURL,
      });
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error('Update profile error:', err);
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to log out?')) {
      onClose();
      await logout();
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="profile-modal-overlay" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none"
      >
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          id="profile-modal"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 shadow-2xl z-10"
        >
          <button
            id="profile-modal-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center mb-5 pt-1">
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
              Your Profile
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5 truncate max-w-[240px] mx-auto">
              {userProfile.email}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            {/* Avatar picker */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <Avatar
                  src={photoURL}
                  name={name || userProfile.name}
                  size="xl"
                  className="border-2 border-zinc-700 shadow-md"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-1.5 rounded-full bg-zinc-100 text-zinc-950 hover:bg-white transition-transform active:scale-90 shadow cursor-pointer"
                  title="Upload picture"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            {/* Quick avatar selection */}
            <div className="grid grid-cols-4 gap-2 p-1.5 rounded-xl bg-zinc-950/70 border border-zinc-800">
              {PRESET_AVATARS.slice(0, 4).map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setPhotoURL(av.url)}
                  className={`p-0.5 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                    photoURL === av.url ? 'ring-2 ring-amber-400 bg-zinc-800' : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <Avatar src={av.url} name={av.name} size="xs" />
                </button>
              ))}
            </div>

            {/* Name edit */}
            <div className="space-y-1 text-left">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Display Name
              </label>
              <input
                id="edit-profile-name-input"
                type="text"
                required
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 text-zinc-100 outline-none text-sm"
              />
            </div>

            {/* Save Button */}
            <button
              id="save-profile-btn"
              type="submit"
              disabled={saving}
              className="w-full h-12 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
              ) : savedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>

            {/* Logout button */}
            <button
              id="profile-logout-btn"
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors font-medium flex items-center justify-center gap-1.5 cursor-pointer mt-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
