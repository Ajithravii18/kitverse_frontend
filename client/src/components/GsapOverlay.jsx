import React, { useEffect, useRef, useState } from 'react';
import { animateOverlayIn, animateOverlayOut } from '../lib/gsap.js';

/**
 * Reusable GSAP-animated modal/overlay wrapper replacing Framer Motion's AnimatePresence.
 * Keeps DOM mounted during exit tween and unmounts cleanly on completion.
 */
export default function GsapOverlay({
  isOpen,
  reducedMotion = false,
  panelRef = null,
  className = '',
  children,
  ...rest
}) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const backdropRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!shouldRender) return undefined;
    const backdrop = backdropRef.current;
    const panel = panelRef?.current || null;

    if (isOpen) {
      const tl = animateOverlayIn(backdrop, panel, reducedMotion);
      return () => tl?.kill();
    }

    const tl = animateOverlayOut(
      backdrop,
      panel,
      () => setShouldRender(false),
      reducedMotion
    );
    return () => tl?.kill();
  }, [isOpen, shouldRender, reducedMotion, panelRef]);

  if (!shouldRender) return null;

  return (
    <div ref={backdropRef} className={className} {...rest}>
      {children}
    </div>
  );
}
