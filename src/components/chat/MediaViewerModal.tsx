import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download } from 'lucide-react';

interface MediaViewerModalProps {
  isOpen: boolean;
  mediaUrl: string | null;
  mediaType: 'image' | 'video' | null;
  onClose: () => void;
}

export const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  isOpen,
  mediaUrl,
  mediaType,
  onClose,
}) => {
  if (!isOpen || !mediaUrl) return null;

  return (
    <AnimatePresence>
      <div 
        id="media-viewer-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md select-none"
      >
        <div className="absolute inset-0" onClick={onClose} />

        {/* Top bar controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <a
            href={mediaUrl}
            download={`media_${Date.now()}`}
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
            title="Download media"
          >
            <Download className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
            title="Close viewer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="relative max-w-4xl max-h-[85vh] w-full flex items-center justify-center z-10 p-2"
        >
          {mediaType === 'image' && (
            <img
              src={mediaUrl}
              alt="Expanded media"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl border border-zinc-800"
            />
          )}

          {mediaType === 'video' && (
            <video
              src={mediaUrl}
              controls
              autoPlay
              className="max-w-full max-h-[80vh] rounded-xl shadow-2xl border border-zinc-800"
            />
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
