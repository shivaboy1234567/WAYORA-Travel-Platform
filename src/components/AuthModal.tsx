import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle, navigate } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const message =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in window was closed before completing authentication.'
          : 'Unable to complete Google sign-in right now. Please allow popups and try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/40 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="glass-modal w-full max-w-md rounded-2xl p-6 sm:p-7 animate-quiet-enter">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/50">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-semibold text-[#0B1F3A]"
            >
              Sign in to WAYORA
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Sync your itineraries, saved destinations, and traveller details across
              devices with Firebase.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close sign in dialog"
            className="w-9 h-9 rounded-lg border border-white/70 bg-white/60 flex items-center justify-center text-[#475569] hover:text-[#0B1F3A] hover:bg-white/90 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {error && (
            <p
              role="alert"
              className="text-sm text-[#B91C1C] bg-[#FEF2F2]/90 border border-[#FECACA] rounded-lg px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full h-12 px-4 rounded-xl bg-white/90 hover:bg-white border border-white shadow-[0_6px_20px_rgba(11,31,58,0.08)] flex items-center justify-center gap-3 text-sm font-semibold text-[#0B1F3A] transition-all disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{loading ? 'Connecting to Google…' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-start gap-2.5 text-xs text-[#475569] bg-white/55 border border-white/75 rounded-xl p-3.5">
            <ShieldCheck
              className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Your saved trips and destination wishlists are stored privately under your
              verified Google account in Cloud Firestore.
            </span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/50 flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="font-medium text-[#475569] hover:text-[#0B1F3A] transition-colors"
          >
            Continue browsing as guest
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthModalOpen(false);
              navigate('/profile');
            }}
            className="font-medium text-[#0F766E] hover:text-[#0B1F3A] transition-colors"
          >
            View My Trips
          </button>
        </div>
      </div>
    </div>
  );
}
