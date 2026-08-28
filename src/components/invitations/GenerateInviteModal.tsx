import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, Share2, Sparkles, Clock, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { createInvitation } from '../../services/firebase/invitationService';

interface GenerateInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GenerateInviteModal: React.FC<GenerateInviteModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { userProfile } = useAuth();
  const [inviteUrl, setInviteUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (isOpen && userProfile) {
      setLoading(true);
      setError(null);
      setCopied(false);

      createInvitation(userProfile)
        .then((res) => {
          if (isMounted) {
            setInviteUrl(res.inviteUrl);
            setLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            setError(err.message || 'Could not generate invitation.');
            setLoading(false);
          }
        });
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, userProfile]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Clipboard copy failed:', err);
    }
  };

  const handleShare = async () => {
    if (!inviteUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Connect with me on Private Chat',
          text: `Hey! Let's chat privately. Here is my invitation link:`,
          url: inviteUrl,
        });
      } catch (err) {
        console.warn('Share cancelled or failed:', err);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="generate-invite-modal-overlay" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none"
      >
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          id="generate-invite-modal"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 shadow-2xl z-10"
        >
          {/* Close button */}
          <button
            id="generate-invite-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center mb-6 pt-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/20 mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
              You're ready to connect ❤️
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Share this invitation with your friend.
            </p>
          </div>

          {error ? (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2 mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          ) : loading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-3">
              <div className="w-7 h-7 border-2 border-zinc-700 border-t-amber-400 rounded-full animate-spin" />
              <span className="text-xs text-zinc-400">Generating secure token...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Link container */}
              <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800 flex items-center justify-between gap-2">
                <input
                  id="generated-invite-url-input"
                  type="text"
                  readOnly
                  value={inviteUrl}
                  className="bg-transparent text-xs text-zinc-300 w-full outline-none font-mono select-all truncate"
                />
                <button
                  id="copy-invite-icon-btn"
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors flex-shrink-0 cursor-pointer"
                  title="Copy link"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  id="copy-invite-link-btn"
                  type="button"
                  onClick={handleCopy}
                  className={`h-12 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-md'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>

                <button
                  id="share-invite-btn"
                  type="button"
                  onClick={handleShare}
                  className="h-12 rounded-xl bg-zinc-800/90 hover:bg-zinc-800 text-zinc-100 border border-zinc-700/60 font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-zinc-300" />
                  <span>Share</span>
                </button>
              </div>

              {/* Expiration disclaimer */}
              <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 pt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Invitation expires in 48 hours</span>
              </div>

              {/* Done button */}
              <button
                id="done-invite-btn"
                type="button"
                onClick={onClose}
                className="w-full py-2.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-semibold uppercase tracking-wider mt-2 cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
