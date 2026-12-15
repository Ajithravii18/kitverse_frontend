import React, { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap.js';
import useReducedMotion from '../hooks/useReducedMotion.js';

export default function FooterReveal({ children }) {
  const containerRef = useRef(null);
  const innerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current || !innerRef.current) return;

      gsap.fromTo(
        innerRef.current,
        { yPercent: -45 },
        {
          yPercent: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [reducedMotion] }
  );

  return (
    <div
      ref={containerRef}
      className="relative z-[1] overflow-hidden"
    >
      <div ref={innerRef} className="will-change-transform">{children}</div>
    </div>
  );
}
