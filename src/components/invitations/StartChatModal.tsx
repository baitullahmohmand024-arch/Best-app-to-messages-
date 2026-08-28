import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link2, ClipboardPaste, X } from 'lucide-react';

interface StartChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateInvite: () => void;
  onPasteInvite: () => void;
}

export const StartChatModal: React.FC<StartChatModalProps> = ({
  isOpen,
  onClose,
  onGenerateInvite,
  onPasteInvite,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="start-chat-modal-overlay" 
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm select-none"
      >
        {/* Backdrop click */}
        <div className="absolute inset-0" onClick={onClose} />

        <motion.div
          id="start-chat-modal"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-zinc-100 shadow-2xl z-10"
        >
          {/* Close button */}
          <button
            id="start-chat-close-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center mb-6 pt-2">
            <h2 className="text-xl font-bold tracking-tight text-zinc-100 font-serif">
              Start a Chat
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Connect with someone privately.
            </p>
          </div>

          <div className="space-y-3">
            {/* Generate Invitation Link */}
            <button
              id="generate-invite-link-btn"
              type="button"
              onClick={onGenerateInvite}
              className="w-full h-13 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              <Link2 className="w-4 h-4 text-zinc-900" />
              <span>Generate Invitation Link</span>
            </button>

            {/* Paste Invitation Link */}
            <button
              id="paste-invite-link-btn"
              type="button"
              onClick={onPasteInvite}
              className="w-full h-13 px-4 rounded-xl bg-zinc-800/90 hover:bg-zinc-800 text-zinc-100 border border-zinc-700/60 font-medium text-sm flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <ClipboardPaste className="w-4 h-4 text-zinc-300" />
              <span>Paste Invitation Link</span>
            </button>

            {/* Cancel */}
            <button
              id="cancel-start-chat-btn"
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium mt-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
