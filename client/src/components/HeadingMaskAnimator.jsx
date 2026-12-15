import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SECTION_HEADING_SELECTOR = '.kv-heading, .kv-section-header h2, section h2';
const DISALLOWED_CHILD_SELECTOR = 'svg, img, video, canvas, button, input, select, textarea, .hero-char';

function shouldSkipHeading(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.dataset.splitMaskInit === '1') return true;
  if (el.hasAttribute('data-no-split-mask') || el.closest('[data-no-split-mask]')) return true;
  if (el.getAttribute('aria-hidden') === 'true') return true;
  if (el.classList.contains('giant-hero-title')) return true;
  if (el.querySelector(DISALLOWED_CHILD_SELECTOR)) return true;
  if (!el.textContent || !el.textContent.trim()) return true;

  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return true;
  if (el.getClientRects().length === 0) return true;

  return false;
}

function attachScrollBlockReveal(el, linePairs, cleanups) {
  const lines = linePairs.map((pair) => pair.line);
  const blocks = linePairs.map((pair) => pair.block);

  gsap.set(lines, { opacity: 0 });
  gsap.set(blocks, { scaleX: 0, transformOrigin: 'left center', willChange: 'transform' });

  const duration = 0.32;
  const lineStagger = 0.08;

  const isMobile = window.innerWidth < 768;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el,
      start: isMobile ? 'top 95%' : 'top 90%',
      toggleActions: 'play none none none',
    },
    onComplete: () => {
      gsap.set(blocks, { willChange: 'auto' });
    },
  });

  linePairs.forEach(({ line, block }, idx) => {
    const start = idx * lineStagger;
    tl.to(
      block,
      {
        scaleX: 1,
        duration,
        ease: 'power4.inOut',
        transformOrigin: 'left center',
      },
      start
    )
      .set(line, { opacity: 1 }, start + duration)
      .to(
        block,
        {
          scaleX: 0,
          duration,
          ease: 'power4.inOut',
          transformOrigin: 'right center',
        },
        start + duration
      );
  });

  cleanups.push(() => {
    tl.scrollTrigger?.kill();
    tl.kill();
  });
}

function createBlockRevealer(blockColor) {
  const block = document.createElement('span');
  block.className = 'kv-block-revealer';
  block.setAttribute('aria-hidden', 'true');
  if (blockColor) {
    block.style.backgroundColor = blockColor;
  }
  return block;
}

function splitAndAnimateHeading(el, cleanups) {
  if (shouldSkipHeading(el)) return;
  el.dataset.splitMaskInit = '1';

  const style = window.getComputedStyle(el);
  const blockColor = el.dataset.blockColor || style.color || 'currentColor';
  const textAlign = style.textAlign;

  // Preserve single-line ellipsis truncation on headings with `truncate`
  if (style.textOverflow === 'ellipsis' && style.whiteSpace === 'nowrap') {
    const wrapper = document.createElement('span');
    wrapper.className = 'kv-block-line-wrapper kv-block-line-wrapper--truncate';

    const inner = document.createElement('span');
    inner.className = 'kv-block-line kv-block-line--truncate';

    while (el.firstChild) {
      inner.appendChild(el.firstChild);
    }

    const block = createBlockRevealer(blockColor);
    wrapper.appendChild(inner);
    wrapper.appendChild(block);
    el.appendChild(wrapper);

    attachScrollBlockReveal(el, [{ line: inner, block }], cleanups);

    cleanups.push(() => {
      while (inner.firstChild) {
        el.appendChild(inner.firstChild);
      }
      wrapper.remove();
      delete el.dataset.splitMaskInit;
    });
    return;
  }

  const split = SplitText.create(el, {
    type: 'lines',
    linesClass: 'kv-block-line',
  });

  if (!split.lines || split.lines.length === 0) {
    split.revert();
    delete el.dataset.splitMaskInit;
    return;
  }

  const linePairs = [];

  split.lines.forEach((line) => {
    const wrapper = document.createElement('span');
    wrapper.className = 'kv-block-line-wrapper';

    if (textAlign === 'center') {
      wrapper.style.marginLeft = 'auto';
      wrapper.style.marginRight = 'auto';
    } else if (textAlign === 'right' || textAlign === 'end') {
      wrapper.style.marginLeft = 'auto';
    }

    line.parentNode.insertBefore(wrapper, line);
    wrapper.appendChild(line);

    const block = createBlockRevealer(blockColor);
    wrapper.appendChild(block);

    linePairs.push({ line, block });
  });

  attachScrollBlockReveal(el, linePairs, cleanups);

  cleanups.push(() => {
    split.revert();
    delete el.dataset.splitMaskInit;
  });
}

export default function HeadingMaskAnimator() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    const cleanups = [];
    let observer = null;
    let rafId = null;

    const scanHeadings = () => {
      if (cancelled) return;
      const headings = document.querySelectorAll(SECTION_HEADING_SELECTOR);
      let added = false;
      headings.forEach((el) => {
        if (!shouldSkipHeading(el)) {
          splitAndAnimateHeading(el, cleanups);
          added = true;
        }
      });
      if (added) {
        ScrollTrigger.refresh();
      }
    };

    const scheduleScan = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        scanHeadings();
      });
    };

    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => {
      if (cancelled) return;
      scanHeadings();

      observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.addedNodes.length > 0) {
            scheduleScan();
            break;
          }
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    });

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      for (let i = cleanups.length - 1; i >= 0; i -= 1) {
        try {
          cleanups[i]();
        } catch {
          // Ignore cleanup errors on already-unmounted nodes
        }
      }
    };
  }, [pathname]);

  return null;
}
