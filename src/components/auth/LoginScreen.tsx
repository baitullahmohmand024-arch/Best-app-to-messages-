import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, ShieldCheck, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const LoginScreen: React.FC = () => {
  const { loginWithGoogle, pendingInviteToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error('Google Sign In failed:', err);
      setError(err.message || 'Unable to sign in with Google. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="login-screen" 
      className="min-h-screen w-full flex flex-col justify-between bg-zinc-950 text-zinc-100 p-6 sm:p-10 font-sans selection:bg-zinc-800"
    >
      {/* Top branding */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between pt-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-200 shadow-inner">
            <Lock className="w-4 h-4 text-zinc-300" />
          </div>
          <span className="text-sm font-semibold tracking-wider uppercase text-zinc-300">
            Private Chat
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium px-2.5 py-1 rounded-full bg-zinc-900/60 border border-zinc-800/80">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Encrypted 1-on-1</span>
        </div>
      </header>

      {/* Main card */}
      <main className="w-full max-w-md mx-auto my-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col gap-6"
        >
          {/* Invitation banner if joining via link */}
          {pendingInviteToken && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-700/60 shadow-lg flex items-start gap-3 text-left"
            >
              <div className="p-2 rounded-lg bg-zinc-800 text-amber-300 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-zinc-100">
                  Private Invitation Attached
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Sign in with Google to accept the invitation and start messaging immediately.
                </p>
              </div>
            </motion.div>
          )}

          {/* Hero text */}
          <div className="space-y-3 text-left">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100 font-serif leading-tight">
              Quiet, private conversations.
            </h1>
            <p className="text-base text-zinc-400 leading-relaxed max-w-sm">
              Connect directly with friends through secure one-time invitations. No feeds, no public profiles, no clutter.
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
              <p className="flex-1 leading-snug">{error}</p>
            </motion.div>
          )}

          {/* Action button */}
          <div className="pt-2 flex flex-col gap-3">
            <button
              id="google-signin-btn"
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full h-14 px-6 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-base flex items-center justify-center gap-3 transition-all duration-150 shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin" />
                  <span>Connecting to Google...</span>
                </div>
              ) : (
                <>
                  {/* Google SVG Logo */}
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span className="font-semibold">Continue with Google</span>
                  <ArrowRight className="w-4 h-4 text-zinc-600 ml-auto" />
                </>
              )}
            </button>

            <p className="text-xs text-center text-zinc-500 mt-2">
              By continuing, you agree to secure end-to-end invite connection protocols.
            </p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-md mx-auto text-center text-xs text-zinc-600 pb-4">
        <span>Private Messaging • Simple & Focused</span>
      </footer>
    </div>
  );
};
