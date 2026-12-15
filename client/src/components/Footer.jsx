import React from 'react';
import { Link } from 'react-router-dom';
import { gsap, ScrollSmoother } from '../lib/gsap.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import '../morrow-landing.css';

export default function Footer() {
  const reducedMotion = useReducedMotion();

  const scrollToTop = () => {
    const smoother = ScrollSmoother.get();
    if (reducedMotion) {
      if (smoother) smoother.scrollTo(0, false);
      else window.scrollTo(0, 0);
      return;
    }
    if (smoother) {
      gsap.to(smoother, {
        scrollTop: 0,
        duration: 1.1,
        ease: 'power3.inOut',
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.documentElement.scrollTo?.({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mrw-page" style={{ minHeight: 'auto' }}>
      <footer className="mrw-footer">
        <div className="mrw-container">
          <div className="mrw-footer-top">
            <div>
              <p className="mrw-footer-kicker">Direct dispatch from Kochi</p>
              <a className="mrw-footer-email" href="mailto:hello@kitverse.store">
                hello@kitverse.store
              </a>
              <Link
                className="mrw-link-cta"
                to="/shop"
                style={{ marginTop: 22, color: '#ffffff' }}
              >
                <span>Open full archive</span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" strokeLinecap="square" />
                </svg>
              </Link>
            </div>

            <nav className="mrw-footer-nav" aria-label="Footer navigation">
              <Link to="/">
                <span>Home</span>
                <sup>01</sup>
              </Link>
              <Link to="/shop">
                <span>Shop</span>
                <sup>02</sup>
              </Link>
              <Link to="/#why-kitverse">
                <span>The process</span>
                <sup>03</sup>
              </Link>
              <Link to="/#archive">
                <span>26/27 season kits</span>
                <sup>04</sup>
              </Link>
              <Link to="/profile">
                <span>Profile</span>
                <sup>05</sup>
              </Link>
            </nav>
          </div>

          <div className="mrw-footer-wordmark" aria-hidden="true">
            KITVERSE
          </div>

          <div className="mrw-footer-meta">
            <span>© 2026 KITVERSE — Matchday archive</span>
            <span>Kochi, India — shipping worldwide</span>
            <button
              type="button"
              className="mrw-footer-top-btn"
              onClick={scrollToTop}
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
