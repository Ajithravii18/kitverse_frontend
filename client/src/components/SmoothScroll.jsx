import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  gsap,
  ScrollTrigger,
  ScrollSmoother,
  useGSAP,
} from '../lib/gsap.js';

export default function SmoothScroll({ children }) {
  const { pathname } = useLocation();

  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const smootherRef = useRef(null);

  // Disable browser scroll restoration
  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;

    window.history.scrollRestoration = 'manual';

    window.scrollTo(0, 0);

    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  // Initialize GSAP ScrollSmoother once
  useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (reducedMotion || ScrollTrigger.isTouch) return;

      gsap.ticker.lagSmoothing(0);

      const smoother = ScrollSmoother.create({
        wrapper: wrapperRef.current,
        content: contentRef.current,

        // Snappy 120Hz-ready damped inertia
        smooth: 0.75,
        speed: 1,

        // Skip global data-speed/data-lag DOM scanning on every tick
        effects: false,

        // Preserve native mobile touch scrolling
        smoothTouch: 0,

        normalizeScroll: false,

        ignoreMobileResize: true,
      });

      smootherRef.current = smoother;

      smoother.scrollTo(0, false);

      return () => {
        gsap.ticker.lagSmoothing(500, 33);
        smootherRef.current = null;
        smoother.kill();
      };
    },
    { scope: wrapperRef }
  );

  // Smooth anchor navigation
  useEffect(() => {
    const handleAnchorClick = (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = e.target.closest?.('a[href^="#"]');

      if (
        !anchor ||
        !wrapperRef.current?.contains(anchor) ||
        anchor.target === '_blank'
      ) {
        return;
      }

      const hash = anchor.getAttribute('href');

      if (!hash || hash === '#') return;

      let targetId;

      try {
        targetId = decodeURIComponent(hash.slice(1));
      } catch {
        return;
      }

      const target = document.getElementById(targetId);

      if (!target) return;

      const smoother = smootherRef.current;

      if (!smoother) return;

      e.preventDefault();

      window.history.pushState(null, '', hash);

      // Smooth scroll with navbar offset
      smoother.scrollTo(target, true, 'top 80px');
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  // Reset scrolling on route changes
  useEffect(() => {
    const smoother = smootherRef.current;

    if (smoother) {
      smoother.scrollTo(0, false);
    } else {
      window.scrollTo(0, 0);
    }

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef}>
        {children}
      </div>
    </div>
  );
}
