import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  ScrollToPlugin,
  useGSAP
);

/**
 * Shared animation easing
 */
export const EASE_OUT_EXPO = 'power3.out';

/**
 * Animate overlay backdrop and optional panel in.
 */
export function animateOverlayIn(
  backdropEl,
  panelEl,
  reducedMotion = false
) {
  if (!backdropEl) return null;

  gsap.killTweensOf(backdropEl);

  if (panelEl) gsap.killTweensOf(panelEl);

  if (reducedMotion) {
    gsap.set(backdropEl, { opacity: 1 });

    if (panelEl) {
      gsap.set(panelEl, {
        opacity: 1,
        y: 0,
        scale: 1,
      });
    }

    return null;
  }

  const tl = gsap.timeline();

  tl.fromTo(
    backdropEl,
    { opacity: 0 },
    {
      opacity: 1,
      duration: 0.22,
      ease: 'power2.out',
    }
  );

  if (panelEl) {
    tl.fromTo(
      panelEl,
      {
        opacity: 0,
        y: -16,
        scale: 0.98,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.25,
        ease: EASE_OUT_EXPO,
      },
      0
    );
  }

  return tl;
}

/**
 * Animate overlay out.
 */
export function animateOverlayOut(
  backdropEl,
  panelEl,
  onComplete,
  reducedMotion = false
) {
  if (!backdropEl || reducedMotion) {
    onComplete?.();
    return null;
  }

  gsap.killTweensOf(backdropEl);

  if (panelEl) gsap.killTweensOf(panelEl);

  const tl = gsap.timeline({ onComplete });

  if (panelEl) {
    tl.to(
      panelEl,
      {
        opacity: 0,
        y: -12,
        scale: 0.98,
        duration: 0.18,
        ease: 'power2.in',
      },
      0
    );
  }

  tl.to(
    backdropEl,
    {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
    },
    0
  );

  return tl;
}

export {
  gsap,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  ScrollToPlugin,
  useGSAP,
};
