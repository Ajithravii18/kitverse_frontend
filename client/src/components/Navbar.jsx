import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useReducedMotion from '../hooks/useReducedMotion.js';
import GsapOverlay from './GsapOverlay.jsx';
import useBag from '../useBag.js';
import CartDrawer from './CartDrawer.jsx';
import Modal from './Modal.jsx';
import '../analogue-theme.css';
import '../morrow-landing.css';

export default function Navbar() {
  const { cart, restore } = useBag();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isProfilePage = pathname === '/profile';
  const reducedMotion = useReducedMotion();
  const searchPanelRef = useRef(null);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => {
        if (!res.ok) throw new Error('Catalogue unavailable');
        return res.json();
      })
      .then((data) => {
        const catalog = data.products || data;
        restore(catalog);
      })
      .catch(() => {});
    fetch('/api/customer/me')
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((d) => setAuthenticated(Boolean(d.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);

  const handleNavbarLogout = () => {
    setLogoutError('');
    setIsMobileMenuOpen(false);
    setLogoutConfirmOpen(true);
  };

  const confirmNavbarLogout = async () => {
    setLoggingOut(true);
    setLogoutError('');
    try {
      const res = await fetch('/api/customer/logout', { method: 'POST' });
      if (!res.ok) throw new Error('Could not sign out. Please try again.');
      setAuthenticated(false);
      setLogoutConfirmOpen(false);
      navigate('/');
    } catch (err) {
      setLogoutError(err.message || 'Could not sign out.');
    } finally {
      setLoggingOut(false);
    }
  };

  const cartItemCount = cart.reduce((total, item) => total + item.qty, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <>
      {/* MINIMAL STICKY TOP NAV (Morrow Editorial Pill Bar) */}
      <header className="sticky top-0 z-40 flex h-[66px] items-center border-b border-ink/[0.08] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto w-[min(1400px,calc(100%-48px))] flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-6">
            <Link className="shrink-0 inline-flex items-center gap-2 font-display text-[16px] font-semibold uppercase tracking-[-0.02em] text-ink" to="/">
              <svg className="w-[22px] h-[13px]" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M2 14h24" />
                <path d="M6 14a8 8 0 0 1 16 0" />
                <path d="M14 2v3M5 6l2 2M23 6l-2 2" />
              </svg>
              <span>KITVERSE</span>
            </Link>
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1.5 text-[13px] font-normal text-ink">
              <Link className="px-3.5 py-1.5 rounded-full hover:bg-[#f5f5f5] transition-colors whitespace-nowrap" to="/">Home</Link>
              <Link className="px-3.5 py-1.5 rounded-full hover:bg-[#f5f5f5] transition-colors whitespace-nowrap" to="/shop">Shop</Link>
              <Link className="px-3.5 py-1.5 rounded-full hover:bg-[#f5f5f5] transition-colors whitespace-nowrap" to="/#why-kitverse">Process</Link>
              <Link className="px-3.5 py-1.5 rounded-full hover:bg-[#f5f5f5] transition-colors whitespace-nowrap" to="/#archive">26/27 Kits</Link>
              <Link className="px-3.5 py-1.5 rounded-full hover:bg-[#f5f5f5] transition-colors whitespace-nowrap" to="/#quality-grades">Grades</Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="inline-flex h-9 max-md:min-h-[44px] max-md:min-w-[44px] items-center justify-center rounded-full border border-ink/[0.12] bg-[#f5f5f5] px-4 max-md:px-3 text-[12.5px] font-medium text-ink transition-colors hover:bg-[#0e0e0e] hover:text-white cursor-pointer"
            >
              <svg className="h-[16px] w-[16px] sm:hidden" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline">Search</span>
            </button>

            {!isProfilePage && (
              <Link
                to={authenticated ? '/profile' : '/login'}
                aria-label={authenticated ? 'User Profile' : 'Sign In'}
                className="hidden sm:inline-flex h-9 items-center justify-center rounded-full border border-ink/[0.12] bg-white px-4 text-[12.5px] font-medium text-ink hover:bg-[#f5f5f5] transition-colors"
              >
                {authenticated ? 'Profile' : 'Login'}
              </Link>
            )}

            {authenticated && (
              <button
                type="button"
                onClick={handleNavbarLogout}
                className="hidden sm:inline-flex h-9 items-center justify-center rounded-full border border-ink/[0.12] bg-white px-4 text-[12.5px] font-medium text-ink hover:bg-[#0e0e0e] hover:text-white transition-colors cursor-pointer"
              >
                Log Out
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Bag with ${cartItemCount} items`}
              className="inline-flex h-9 max-md:min-h-[44px] items-center gap-1.5 rounded-full bg-[#0e0e0e] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#e83a00] cursor-pointer whitespace-nowrap"
            >
              <span>Bag</span>
              <span className="tabular-nums">({cartItemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 max-md:min-h-[44px] max-md:min-w-[44px] max-md:inline-flex max-md:items-center max-md:justify-center text-ink cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="storefront-mobile-navigation"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav
            id="storefront-mobile-navigation"
            aria-label="Mobile navigation"
            className="lg:hidden absolute top-16 inset-x-0 bg-paper border-b border-ink/[0.06] px-6 py-4 flex flex-col gap-1 shadow-[0px_24px_24px_-12px_rgba(0,0,0,0.06)] z-40"
          >
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm font-medium text-ink" to="/shop">Shop All</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?category=club">Club Kits</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?category=national">National</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/shop?retro=true">Retro Archive</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 flex items-center text-sm text-ink-muted" to="/#quality-grades">Quality</Link>
            {!isProfilePage && (
              <Link onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 py-2 text-sm font-medium text-ink flex items-center justify-between border-t border-ink/[0.06] pt-3 mt-1" to="/profile">
                <span>My Account</span>
                <span className="text-xs text-ink-muted">→</span>
              </Link>
            )}
            {authenticated && (
              <button
                type="button"
                onClick={handleNavbarLogout}
                className={`min-h-11 py-2 text-sm font-medium text-red-700 flex items-center justify-between text-left cursor-pointer ${isProfilePage ? 'border-t border-ink/[0.06] pt-3 mt-1' : ''}`}
              >
                <span>Log Out</span>
                <span className="text-xs">→</span>
              </button>
            )}
          </nav>
        )}
      </header>

      {/* QUICK SEARCH MODAL */}
      <GsapOverlay
        isOpen={isSearchOpen}
        reducedMotion={reducedMotion}
        panelRef={searchPanelRef}
        className="fixed inset-0 z-50 bg-black/85 flex items-start justify-center pt-28 px-4"
        onClick={() => setIsSearchOpen(false)}
      >
        <div
          ref={searchPanelRef}
          className="bg-ink text-bone p-6 sm:p-7 rounded-[17.6px] w-full max-w-lg border border-border/15"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-5">
            <span className="text-[13px] tracking-[-0.02em] text-ink-muted font-medium">Archive Search</span>
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              className="text-ink-muted hover:text-bone transition-colors cursor-pointer p-1"
              aria-label="Close search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-border/20 pb-3">
            <svg className="w-5 h-5 text-ink-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jerseys, clubs, shorts, retro..."
              className="w-full bg-transparent text-[15px] max-md:text-[16px] max-md:min-h-[44px] text-bone placeholder-ink-muted border-none outline-none font-normal tracking-[-0.02em]"
            />
            <button
              type="submit"
              className="px-5 py-2 bg-paper text-ink text-[13px] font-medium tracking-[-0.02em] rounded-full hover:bg-surface transition-colors cursor-pointer"
            >
              Find
            </button>
          </form>
        </div>
      </GsapOverlay>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {logoutConfirmOpen && (
        <Modal
          label="Confirm logout"
          className="w-[min(420px,92vw)] p-7 sm:p-8 text-center"
          onClose={() => {
            if (!loggingOut) setLogoutConfirmOpen(false);
          }}
        >
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Member Session
          </span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mt-1">
            Sign out of Kitverse?
          </h2>
          <p className="text-[13px] text-ink-muted leading-relaxed mt-2 mb-5">
            Your orders and saved addresses remain preserved for your next visit.
          </p>
          {logoutError && (
            <div className="p-3 mb-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200">
              {logoutError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => setLogoutConfirmOpen(false)}
              className="w-full sm:flex-1 h-11 min-h-[44px] rounded-full border border-black/15 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#0a0a0a] hover:bg-[#f5f5f3] transition-colors cursor-pointer"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={confirmNavbarLogout}
              className="w-full sm:flex-1 h-11 min-h-[44px] rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loggingOut ? 'Signing Out…' : 'Log Out'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
