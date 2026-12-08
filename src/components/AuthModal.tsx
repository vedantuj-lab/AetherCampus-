import { KeyRound, LogOut, ShieldCheck, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AuthUser } from '../types/api';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser | null;
  token: string | null;
  onAuthenticated: (token: string, user: AuthUser) => void;
  onLoggedOut: () => void;
}

export function AuthModal({
  open,
  onClose,
  user,
  token,
  onAuthenticated,
  onLoggedOut,
}: AuthModalProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [name, setName] = useState('Dr. Jordan Patel');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? { name, email, password, role: 'admin' }
          : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Authentication failed');
        return;
      }
      onAuthenticated(json.token, json.user);
      setPassword('');
      onClose();
    } catch {
      setError('Unable to reach authentication service.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!token) return;
    setBusy(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } finally {
      onLoggedOut();
      setBusy(false);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111622] p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-teal-400" aria-hidden="true" />
            <h2 id="auth-modal-title" className="font-display text-base font-bold text-slate-50">
              AetherCampus Operator Session
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {user && token ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#090C12] p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-100">{user.name}</p>
                <p className="font-mono text-xs text-slate-400 mt-0.5">
                  {user.email} · role: {user.role}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  JWT Bearer token is held in active session memory for protected mutations.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-100 hover:bg-white/[0.08]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Revoke Token & Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 rounded-lg bg-[#090C12] p-1 gap-1 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-md py-1.5 text-xs font-semibold ${
                  mode === 'register' ? 'bg-[#1D2436] text-white' : 'text-slate-400'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-md py-1.5 text-xs font-semibold ${
                  mode === 'login' ? 'bg-[#1D2436] text-white' : 'text-slate-400'
                }`}
              >
                Sign In
              </button>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-sm text-slate-100 focus:border-teal-400 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="registrar@institution.edu"
                className="w-full rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-[#E76F51]">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white transition-colors"
            >
              {busy
                ? 'Authenticating...'
                : mode === 'register'
                ? 'Register & Issue JWT'
                : 'Sign In & Issue JWT'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
