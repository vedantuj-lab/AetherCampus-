import { AuthUser } from '../types/api';

interface NavbarProps {
  user: AuthUser | null;
  onOpenAuth: () => void;
}

export function Navbar({ user, onOpenAuth }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] glass-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400 rounded"
        >
          AetherCampus
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
        >
          <a
            href="#operations"
            className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Platform
          </a>
          <a
            href="#pulse"
            className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Institutions
          </a>
          <a
            href="#command-center"
            className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Developers
          </a>
          <a
            href="#analytics"
            className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Analytics
          </a>
          <a
            href="/api-docs"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-100 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Documentation
          </a>
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {user ? user.name.split(' ')[0] : 'Login'}
          </button>
          <a
            href="#command-center"
            className="inline-flex items-center justify-center rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
          >
            Request Demo
          </a>
        </div>
      </div>
    </header>
  );
}
