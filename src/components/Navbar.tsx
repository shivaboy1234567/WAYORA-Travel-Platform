import { useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { label: 'Flights', path: '/flights' },
  { label: 'Hotels', path: '/hotels' },
  { label: 'Holidays', path: '/holidays' },
  { label: 'Trains', path: '/trains' },
  { label: 'Buses', path: '/buses' },
];

export function Navbar() {
  const { currentPath, navigate, user, setAuthModalOpen } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="inline-flex items-center gap-2.5 text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488] rounded-md"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#0D9488] shrink-0"
          >
            <circle cx="12" cy="12" r="9.5" stroke="#0B1F3A" strokeWidth="1.5" />
            <path
              d="M5.5 14.5C8.5 11.5 13 10.5 18.5 9.5"
              stroke="#0D9488"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="16.5" cy="9.5" r="1.5" fill="#0D9488" />
          </svg>
          <span className="font-display text-xl font-semibold tracking-tight">
            WAYORA
          </span>
        </a>

        {/* Zone 2: Single-line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              currentPath === item.path ||
              (item.path !== '/' && currentPath.startsWith(`${item.path}/`));
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D9488] rounded-sm ${
                  isActive
                    ? 'text-[#0B1F3A]'
                    : 'text-[#475569] hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#0D9488] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLinkClick('/profile')}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0B1F3A] glass-chip rounded-lg hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
            >
              <User className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
              <span>Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden md:inline-flex items-center px-5 py-2 text-sm font-medium text-white bg-[#0B1F3A]/95 rounded-lg hover:bg-[#142F54] shadow-[0_6px_16px_rgba(11,31,58,0.16)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
            >
              Sign in
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg glass-chip text-[#0B1F3A] hover:bg-white transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/60 bg-white/85 backdrop-blur-2xl px-4 py-4 space-y-2 animate-quiet-enter">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                currentPath === item.path ||
                (item.path !== '/' && currentPath.startsWith(`${item.path}/`));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0D9488]/12 text-[#0F766E]'
                      : 'text-[#0B1F3A] hover:bg-white/70'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/profile"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/profile');
              }}
              className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                currentPath === '/profile'
                  ? 'bg-[#0D9488]/12 text-[#0F766E]'
                  : 'text-[#0B1F3A] hover:bg-white/70'
              }`}
            >
              My Trips & Profile
            </a>
          </nav>

          <div className="pt-2 border-t border-white/60">
            {user ? (
              <button
                type="button"
                onClick={() => handleLinkClick('/profile')}
                className="w-full py-3 px-4 rounded-lg bg-[#0B1F3A] text-white text-sm font-medium"
              >
                Signed in as {user.name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-3 px-4 rounded-lg bg-[#0D9488] text-white text-sm font-medium"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
