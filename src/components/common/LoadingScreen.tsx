import React from 'react';
import { motion } from 'motion/react';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message = 'Loading...' }) => {
  return (
    <div 
      id="loading-screen" 
      className="fixed inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-100 z-50 p-6 select-none"
    >
      <div className="relative flex items-center justify-center mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 rounded-full border-2 border-zinc-800 border-t-amber-400"
        />
        <div className="absolute w-2 h-2 rounded-full bg-amber-400" />
      </div>

      <motion.p
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-sm font-medium tracking-wider uppercase text-zinc-400"
      >
        {message}
      </motion.p>
    </div>
  );
};
