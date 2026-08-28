import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ClipboardPaste, AlertCircle, ArrowRight, X, HeartHandshake, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../../contexts/AuthContext';
import { validateInvitationToken, acceptInvitation } from '../../services/firebase/invitationService';
import { Invitation, UserProfile, Conversation } from '../../types';
import { Avatar } from '../common/Avatar';

interface PasteInviteModalProps {
  isOpen: boolean;
  initialToken?: string | null;
  onClose: () => void;
  onConnected: (conversation: Conversation) => void;
}

export const PasteInviteModal: React.FC<PasteInviteModalProps> = ({
  isOpen,
  initialToken,
  onClose,
  onConnected,
}) => {
  const { userProfile, setPendingInviteToken } = useAuth();
  const [tokenInput, setTokenInput] = useState<string>('');
  const [validating, setValidating] = useState<boolean>(false);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Validated state
  const [validatedData, setValidatedData] = useState<{
    invitation: Invitation;
    creatorProfile: UserProfile;
  } | null>(null);

  // Auto-fill if initialToken is provided (e.g. from URL or context)
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setValidatedData(null);
      if (initialToken) {
        setTokenInput(initialToken);
        // Automatically trigger validation if opened with a token
        validateToken(initialToken);
      }
    }
  }, [isOpen, initialToken]);

  if (!isOpen) return null;

  const validateToken = async (tokenToValidate: string) => {
    if (!tokenToValidate.trim()) {
      setError('Please paste an invitation link or token.');
      return;
    }

    if (!userProfile) return;

    setError(null);
    setValidating(true);

    try {
      const res = await validateInvitationToken(tokenToValidate, userProfile.uid);
      setValidatedData(res);
    } catch (err: any) {
      console.error('Validation error:', err);
      setError(err.message || 'This invitation is invalid or has expired.');
      setValidatedData(null);
    } finally {
      setValidating(false);
    }
  };

  const handleConnect = async () => {
    if (!validatedData || !userProfile) return;

    setConnecting(true);
    setError(null);

    try {
      const conversation = await acceptInvitation(
        validatedData.invitation,
        userProfile,
        validatedData.creatorProfile
      );

      // Trigger pleasant connection confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#6366f1', '#ec4899'],
      });

      // Clear pending token from storage
      setPendingInviteToken(null);

      // Notify parent to open chat screen automatically!
      onConnected(conversation);
      onClose();
    } catch (err: any) {
      console.error('Connection failed:', err);
      setError(err.message || 'Unable to connect right now. Please try again.');
    } finally {
      setConnecting(false);
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="paste-invite-modal-overlay" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none"
      >
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          id="paste-invite-modal"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 shadow-2xl z-10"
        >
          {/* Close button */}
          <button
            id="paste-invite-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {!validatedData ? (
            /* STEP 1: Paste token form */
            <div>
              <div className="text-center mb-6 pt-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700/60 mb-3">
                  <ClipboardPaste className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
                  Join a Chat
                </h2>
                <p className="text-sm text-zinc-400 mt-1">
                  Paste your invitation link below.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                  <p className="flex-1 text-left leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <input
                    id="invite-token-input"
                    type="text"
                    placeholder="https://... or inv_..."
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') validateToken(tokenInput);
                    }}
                    className="w-full h-12 px-4 rounded-xl bg-zinc-950/90 border border-zinc-800 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 text-zinc-100 placeholder-zinc-600 outline-none text-sm font-mono transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <button
                    id="validate-connect-btn"
                    type="button"
                    disabled={validating || !tokenInput.trim()}
                    onClick={() => validateToken(tokenInput)}
                    className="w-full h-12 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {validating ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
                        <span>Validating Link...</span>
                      </div>
                    ) : (
                      <>
                        <span>Find Invitation</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    id="cancel-paste-invite-btn"
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* STEP 2: Invitation Found & Confirm */
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>

              <h2 className="text-lg font-bold tracking-tight text-zinc-100 font-serif">
                Invitation Found
              </h2>
              <p className="text-xs text-zinc-400 mt-1 mb-5">
                You're invited to chat with:
              </p>

              {/* Creator profile card */}
              <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 flex flex-col items-center gap-3 mb-6">
                <Avatar
                  src={validatedData.creatorProfile.photoURL}
                  name={validatedData.creatorProfile.name}
                  size="xl"
                  className="ring-2 ring-zinc-700 shadow-md"
                />
                <div>
                  <h3 className="text-base font-bold text-zinc-100">
                    {validatedData.creatorProfile.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {validatedData.creatorProfile.email ? validatedData.creatorProfile.email.split('@')[0] + '@...' : 'Direct connection'}
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                  <p className="flex-1 text-left leading-relaxed">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <button
                  id="confirm-connect-btn"
                  type="button"
                  disabled={connecting}
                  onClick={handleConnect}
                  className="w-full h-13 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {connecting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    <>
                      <HeartHandshake className="w-4 h-4 text-zinc-900" />
                      <span>Connect & Start Chat</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setValidatedData(null)}
                  className="w-full py-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium cursor-pointer"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
