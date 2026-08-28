import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Camera, Check, AlertCircle, ArrowRight, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PRESET_AVATARS } from '../common/LuxuryAvatars';
import { Avatar } from '../common/Avatar';

export const CreateProfileScreen: React.FC = () => {
  const { currentUser, saveProfile } = useAuth();
  const [name, setName] = useState<string>(currentUser?.displayName || '');
  const [selectedPhoto, setSelectedPhoto] = useState<string>(
    currentUser?.photoURL || PRESET_AVATARS[0].url
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        setSelectedPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await saveProfile(name.trim(), selectedPhoto);
    } catch (err: any) {
      console.error('Failed to create profile:', err);
      setError(err.message || 'Unable to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="create-profile-screen"
      className="min-h-screen w-full flex flex-col justify-center items-center bg-zinc-950 text-zinc-100 p-6 sm:p-10 font-sans"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-zinc-900/90 border border-zinc-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100 font-serif">
            Create Your Profile
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5">
            Choose your display name and photo to begin chatting.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
            <p className="flex-1 text-left">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Main Selected Avatar Display */}
          <div className="flex flex-col items-center">
            <div className="relative group">
              <Avatar
                src={selectedPhoto}
                name={name || 'User'}
                size="2xl"
                className="border-2 border-zinc-700 shadow-xl"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-2 rounded-full bg-zinc-100 text-zinc-950 hover:bg-white transition-transform active:scale-90 shadow-md cursor-pointer"
                title="Upload custom photo"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 text-xs text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>Upload custom picture</span>
            </button>
          </div>

          {/* Preset Avatar Selection Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 text-left">
              Or pick an avatar
            </label>
            <div className="grid grid-cols-4 gap-2.5 p-2 rounded-xl bg-zinc-950/60 border border-zinc-800/60">
              {PRESET_AVATARS.map((avatar) => {
                const isSelected = selectedPhoto === avatar.url;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedPhoto(avatar.url)}
                    className={`relative p-1 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
                      isSelected
                        ? 'ring-2 ring-amber-400 bg-zinc-800/80 scale-105'
                        : 'opacity-70 hover:opacity-100 hover:bg-zinc-800/40'
                    }`}
                  >
                    <Avatar src={avatar.url} name={avatar.name} size="sm" />
                    {isSelected && (
                      <div className="absolute top-0 right-0 p-0.5 rounded-full bg-amber-400 text-zinc-950">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name Input */}
          <div className="space-y-2 text-left">
            <label 
              htmlFor="profile-name-input" 
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-400"
            >
              Your Name <span className="text-amber-400">*</span>
            </label>
            <input
              id="profile-name-input"
              type="text"
              required
              maxLength={40}
              placeholder="e.g. Sarah Jenkins"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 text-zinc-100 placeholder-zinc-600 outline-none text-base transition-colors"
            />
          </div>

          {/* Google Account Tag */}
          <div className="text-left px-3.5 py-2.5 rounded-xl bg-zinc-950/40 border border-zinc-800/50 flex items-center justify-between text-xs text-zinc-400">
            <span className="truncate">Google: {currentUser?.email}</span>
            <span className="text-emerald-500 font-medium ml-2">Verified</span>
          </div>

          {/* Continue Submit Button */}
          <button
            id="create-profile-submit-btn"
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full h-13 px-6 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-base flex items-center justify-center gap-2 transition-all duration-150 shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
                <span>Saving Profile...</span>
              </div>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
