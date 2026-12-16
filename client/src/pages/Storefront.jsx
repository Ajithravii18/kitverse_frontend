import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { gsap, ScrollTrigger, ScrollSmoother, SplitText, useGSAP, EASE_OUT_EXPO } from '../lib/gsap.js';
import useReducedMotion from '../hooks/useReducedMotion.js';
import GsapOverlay from '../components/GsapOverlay.jsx';
import FooterReveal from '../components/FooterReveal.jsx';
import { LogoMarquee } from '../components/ui/logo-marquee.tsx';
import useBag from '../useBag.js';
import { money } from '../format.js';
import { addItem } from '../../../shared/inventory.js';
import CartDrawer from '../components/CartDrawer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import {
  FEATURED_KITS,
  PROTOTYPE_KITS,
  SHORTS,
  TRACK_PANTS,
  TEAMS,
  PRODUCT_CATEGORIES,
} from '../data/storefront.js';
import '../morrow-landing.css';

const NAV_ITEMS = [
  { label: 'Home', num: '01', href: '#top' },
  { label: 'Shop', num: '02', to: '/shop' },
  { label: 'Process', num: '03', href: '#why-kitverse' },
  { label: '26/27 Kits', num: '04', href: '#archive' },
  { label: 'Grades', num: '05', href: '#quality-grades' },
];

const LOOKBOOK = [
  {
    id: 'launch',
    src: '/images/hero/liverpool-launch.jpg',
    alt: 'Three models in matchday shirts photographed for a studio campaign',
    label: 'The launch film',
    meta: 'Matchday campaign — studio 01',
  },
  {
    id: 'hanger',
    src: '/images/hero/real-madrid-26-27-hanger.jpg',
    alt: 'A football shirt hanging against a neon-lit concrete wall',
    label: 'The hanger study',
    meta: 'Atelier study — neon light',
  },
  {
    id: 'terrace',
    src: '/images/hero/kitverse-stitch-lookbook.jpg',
    alt: 'A matchday editorial with three models in football shirts',
    label: 'The matchday edit',
    meta: 'KITVERSE stitch — 26.27',
  },
  {
    id: 'plinth',
    src: '/images/hero/barca-26-27-plinth.jpg',
    alt: 'A football shirt displayed on a plinth under a strip light',
    label: 'The plinth study',
    meta: 'Archive object — studio 26',
  },
];

const QUALITY_GRADES = [
  {
    index: '01',
    name: 'Original',
    sub: 'For fans · Daily wear',
    tag: '',
    cardClass: '',
    points: [
      'Relaxed streetwear drape',
      'Woven heritage badge',
      'Breathable everyday weave',
      'Ships in 2–4 working days',
    ],
    cta: 'Choose original',
    link: '/shop?quality=fan',
  },
  {
    index: '02',
    name: 'Athletic',
    sub: 'Pro match issue',
    tag: '',
    cardClass: 'mrw-grade-card--mid',
    points: [
      'Athletic aerodynamic taper',
      'Laser-cut ventilation',
      'Ultra-lightweight match fabric',
      'Heat-pressed match crest',
      'Studio-inspected seams',
    ],
    cta: 'Choose athletic',
    link: '/shop?quality=player',
  },
  {
    index: '03',
    name: 'Showroom',
    sub: 'For collectors · Collector spec',
    tag: 'Most chosen',
    cardClass: 'mrw-grade-card--black',
    points: [
      '1:1 stadium showroom detailing',
      'High-density embroidered crest',
      'Authentic woven patches',
      'Custom heat-pressed name & number',
      'Individually inspected',
      'Archival dust-bag packaging',
    ],
    cta: 'Choose showroom',
    link: '/shop?quality=master',
  },
];

const REVIEWS = [
  {
    quote: 'The showroom grade looks identical to the one on the pitch. Very impressed.',
    name: 'Marcus N.',
    meta: 'London, UK · Showroom grade',
  },
  {
    quote: 'The fit is exactly right and the crest is crisp. Worth every rupee.',
    name: 'Tomas R.',
    meta: 'Madrid, ES · Athletic grade',
  },
  {
    quote: 'Fabric feels light on match day. Delivery was fast and packaging was careful.',
    name: 'Amrit S.',
    meta: 'Kochi, IN · Original grade',
  },
];

const SEARCH_TERMS = ['Barcelona', 'Real Madrid', 'Arsenal', 'Match shorts', 'Retro', '26/27'];

const KIT_BRANDS = [
  {
    id: 'adidas',
    name: 'ADIDAS',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M1.5 18.5h4.2l-2.1-3.6L1.5 18.5zm6.1 0h4.4l-4.2-7.3-2.2 3.8 2 3.5zm6.4 0h4.5L12.1 7.4l-2.2 3.8 4.1 7.3zm5.9 0h2.6L16.3 5.5l-2.1 3.7 5.7 9.3z" />
      </svg>
    ),
  },
  {
    id: 'nike',
    name: 'NIKE',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.5 6.8L8.2 12.9c-1.8.8-3.4.9-4.5.1-1.3-.9-1.2-2.8.1-4.8-.9.9-2.3 2.7-2.2 4.7.1 2.2 1.8 3.9 4.4 3.7 1.3-.1 2.8-.6 4.4-1.3L22.5 6.8z" />
      </svg>
    ),
  },
  {
    id: 'puma',
    name: 'PUMA',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.8 6.4c-.6-.4-1.3-.2-1.9.1-1.3.7-2.6 1.8-4.2 2.4-1.6.6-3.3.3-4.9 1-1.5.7-2.8 1.9-3.9 3.2-.6.7-1.4 1.2-2.2 1.4-.4.1-.7.5-.5.9.2.4.7.6 1.1.4 1.1-.4 2.1-1.1 2.9-2 1.1-1.1 2.3-2 3.8-2.2 1-.1 2 .3 2.8 1 .7.7 1.1 1.7 1.1 2.7 0 .4.3.8.7.8.4 0 .8-.3.8-.7.1-1.3-.3-2.5-1-3.5 1.3-.8 2.6-1.8 3.9-2.5.4-.2.9-.3 1.4-.1.3.1.7 0 .8-.3.2-.4.1-.8-.3-1.1-.1-.2-.2-.4-.4-.5z" />
      </svg>
    ),
  },
  {
    id: 'kobe',
    name: 'KOBE',
    to: '/shop?q=Mamba',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.2 5.2l6.6 2.8-1.4 3.5-5.2-6.3zm15.6 0l-5.2 6.3-1.4-3.5 6.6-2.8zM12 10.2l1.8 3.2-1.8 6.4-1.8-6.4 1.8-3.2z" />
      </svg>
    ),
  },
  {
    id: 'jordan',
    name: 'JORDAN',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="14.5" cy="5.5" r="1.7" />
        <path d="M7.2 8.2l4.4 1.9 2.7-2.3 1.4 1.2-2.3 2.8 1.2 3.3 3.4 4.1-1.4 1.1-3.1-3.5-2.1 4.1-1.6-.8 2-4.6-1.1-2.7-4.3-2.8.8-1.8z" />
      </svg>
    ),
  },
  {
    id: 'new-balance',
    name: 'NEW BALANCE',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 16.5h4.2l1.4-2.8H4.4L3 16.5zm2.4-4.6h4.2l1.2-2.4H6.6l-1.2 2.4zm2.3-4.6h4.2l1.1-2.3H8.8L7.7 7.3zm5.5 9.2h4.9c2.1 0 3.4-1.1 3.4-2.8 0-1.1-.6-1.9-1.6-2.2.8-.4 1.3-1.1 1.3-2 0-1.5-1.2-2.5-3.2-2.5h-4.8l-2 9.5h2zm2.2-7.1h2c.7 0 1.2.3 1.2.9s-.5 1-1.3 1h-2.3l.4-1.9zm-.8 3.7h2.4c.8 0 1.3.3 1.3 1 0 .6-.5 1-1.4 1h-2.7l.4-2z" />
      </svg>
    ),
  },
  {
    id: 'umbro',
    name: 'UMBRO',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M2.5 12L12 5.5 21.5 12 12 18.5 2.5 12z" />
        <path d="M6.8 12L12 8.4 17.2 12 12 15.6 6.8 12z" />
      </svg>
    ),
  },
  {
    id: 'kappa',
    name: 'KAPPA',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="9.2" cy="7.2" r="1.7" />
        <circle cx="14.8" cy="7.2" r="1.7" />
        <path d="M4.2 18.2l3.1-5.8 1.9 1.6-1.4 4.2H4.2zm15.6 0l-3.1-5.8-1.9 1.6 1.4 4.2h3.6zm-8.6-7.6l-.8 3.6h3.2l-.8-3.6h-1.6z" />
      </svg>
    ),
  },
  {
    id: 'mizuno',
    name: 'MIZUNO',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M2.2 15.8c4.4-4.2 9.4-6.9 16.9-7.9l2.7-1.9c-5.4.8-10.2 2.4-14.3 5.2-1.7 1.2-3.5 2.8-5.3 4.6zm5.5 1.4c3.4-2.6 7.5-4.3 13.8-4.7l-1.9 1.9c-4.4.4-8 1.6-11.9 2.8z" />
      </svg>
    ),
  },
  {
    id: 'castore',
    name: 'CASTORE',
    to: '/shop',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M4 7.5L12 12l8-4.5M6.5 11.5L12 14.5l5.5-3M9 15.5L12 17.5l3-2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" strokeLinecap="square" />
    </svg>
  );
}

function SunMark() {
  return (
    <svg className="mrw-brand-mark" viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 14h24" />
      <path d="M6 14a8 8 0 0 1 16 0" />
      <path d="M14 2v3M5 6l2 2M23 6l-2 2" />
    </svg>
  );
}

function HeartIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 13.2S2.7 10 2.7 6.4A3 3 0 0 1 8 4.6a3 3 0 0 1 5.3 1.8C13.3 10 8 13.2 8 13.2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScrubText({ text, className = '' }) {
  return (
    <p className={`mrw-high-text ${className}`} data-no-split-mask>
      {text}
    </p>
  );
}

function MaskedTitle({ text }) {
  const words = useMemo(() => text.split(' '), [text]);
  return (
    <h2 className="mrw-sec-title" data-no-split-mask aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="mrw-word-mask" aria-hidden="true">
            <span className="mrw-word-inner">{word}</span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </h2>
  );
}

function SectionHead({ ruleLeft, ruleRight, title, description, action }) {
  return (
    <>
      <div className="mrw-section-rule">
        <span>{ruleLeft}</span>
        <span>{ruleRight}</span>
      </div>
      <div className="mrw-sec-head">
        <MaskedTitle text={title} />
        {description ? <p className="mrw-sec-desc mrw-aos">{description}</p> : <span />}
        {action ? <div className="mrw-aos" style={{ '--aos-delay': '120ms' }}>{action}</div> : null}
      </div>
    </>
  );
}

export default function Storefront() {
  const { cart, setCart, restore } = useBag();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(!reducedMotion);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [filmInView, setFilmInView] = useState(false);
  const [visibleTeamCount, setVisibleTeamCount] = useState(() =>
    window.matchMedia('(max-width: 760px)').matches ? 6 : 12
  );
  const [isMobileHero, setIsMobileHero] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  const [authenticated, setAuthenticated] = useState(false);

  const [liveContent, setLiveContent] = useState(() => {
    try {
      const cached = localStorage.getItem('kitverse:live-content');
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [activeDiscount, setActiveDiscount] = useState(null);
  const [promoDismissed, setPromoDismissed] = useState(true);
  const [promoCopied, setPromoCopied] = useState(false);

  const pageRef = useRef(null);
  const heroVideoRef = useRef(null);
  const filmVideoRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobileHero(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/customer/me')
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((d) => {
        if (active) setAuthenticated(Boolean(d.authenticated));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + (item.qty || 0), 0),
    [cart]
  );

  const initialTeamCount = () =>
    window.matchMedia('(max-width: 760px)').matches ? 6 : 12;
  const visibleTeams = TEAMS.slice(0, visibleTeamCount);
  const hasMoreTeams = visibleTeamCount < TEAMS.length;

  const showToast = (msg) => setToastMessage(msg);

  useEffect(() => {
    const fallbackCatalog = [...FEATURED_KITS, ...PROTOTYPE_KITS, ...SHORTS, ...TRACK_PANTS];
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const catalog = data?.products || data;
        if (Array.isArray(catalog) && catalog.length > 0) {
          setCatalogProducts(catalog);
          restore(catalog);
        } else {
          restore(fallbackCatalog);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') restore(fallbackCatalog);
      });
    fetch('/api/content?keys=homepage-hero,announcement-bar,featured-products', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.content && typeof data.content === 'object') {
          try {
            localStorage.setItem('kitverse:live-content', JSON.stringify(data.content));
          } catch {}
          setLiveContent((prev) => {
            if (JSON.stringify(prev) === JSON.stringify(data.content)) return prev;
            requestAnimationFrame(() => ScrollTrigger.refresh());
            return data.content;
          });
        }
      })
      .catch(() => {});
    fetch('/api/discounts/active', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.discount?.code) setActiveDiscount(data.discount);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [restore]);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(''), 2800);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  useEffect(() => {
    const el = filmVideoRef.current;
    if (!el || filmInView) return;
    if (typeof IntersectionObserver === 'undefined') {
      setFilmInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setFilmInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [filmInView]);

  useEffect(() => {
    if (!filmInView || reducedMotion) return;
    const el = filmVideoRef.current;
    if (!el) return;
    el.play().then(() => setFilmPlaying(true)).catch(() => {});
  }, [filmInView, reducedMotion]);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: () => window.innerHeight * 0.72,
      end: 'max',
      onEnter: () => setShowStickyNav(true),
      onLeaveBack: () => setShowStickyNav(false),
    });
    return () => trigger.kill();
  }, []);

  useEffect(() => {
    if (!isSearchOpen) return;
    const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [isSearchOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // GSAP ScrollTrigger & Hero Choreography (scoped with useGSAP + gsap.matchMedia)
  useGSAP(
    () => {
      if (!pageRef.current) return undefined;

      const aosEls = Array.from(pageRef.current.querySelectorAll('.mrw-aos'));
      if (reducedMotion) {
        aosEls.forEach((el) => el.classList.add('is-inview'));
        return undefined;
      }

      const splitCleanups = [];
      let cancelled = false;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Hero landing choreography (Morrow timing: long media settle + staggered wordmark rise)
        const heroIntroTl = gsap.timeline({
          defaults: { ease: EASE_OUT_EXPO, force3D: true },
        });
        heroIntroTl
          .from('.mrw-hero-media', {
            scale: 1.12,
            duration: 2.0,
            clearProps: 'transform',
          }, 0)
          .from('.mrw-hero .mrw-nav', {
            y: -16,
            opacity: 0,
            duration: 0.85,
            clearProps: 'transform,opacity',
          }, 0.15)
          .from('.mrw-hero-lede .mrw-word-inner', {
            yPercent: 105,
            duration: 0.9,
            stagger: 0.035,
            clearProps: 'transform',
          }, 0.18)
          .from('.mrw-hero-cta', {
            y: 14,
            opacity: 0,
            duration: 0.75,
            clearProps: 'transform,opacity',
          }, 0.42)
          .from('.mrw-hero-wordmark-letter', {
            yPercent: 105,
            duration: 1.05,
            stagger: 0.055,
            clearProps: 'transform',
          }, 0.2)
          .from('.mrw-hero-meta', {
            y: 14,
            opacity: 0,
            duration: 0.85,
            clearProps: 'transform,opacity',
          }, 0.35);

        // Pin sticky hero under ScrollSmoother transformed scrolling
        ScrollTrigger.create({
          trigger: '.mrw-hero-stage',
          start: 'top top',
          end: () => `+=${pageRef.current?.querySelector('.mrw-hero')?.offsetHeight || window.innerHeight}`,
          pin: '.mrw-hero',
          pinSpacing: false,
          pinType: 'transform',
        });

        // Morrow-style hero scroll scrub: upward translateY + smooth opacity fade (no scroll-scale)
        const heroExitTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.mrw-hero-stage',
            start: '12% top',
            end: 'bottom top',
            scrub: true,
          },
        });
        heroExitTl
          .fromTo('.mrw-hero-mid', { y: 0, opacity: 1 }, { y: -115, opacity: 0.2, ease: 'none', force3D: true }, 0)
          .fromTo('.mrw-hero-bottom', { y: 0, opacity: 1 }, { y: -85, opacity: 0.2, ease: 'none', force3D: true }, 0);

        // Scroll-connected sloped transition on #why-kitverse (.mrw-services) after hero
        gsap.fromTo(
          '.mrw-services',
          { '--slope-y': '128px' },
          {
            '--slope-y': '28px',
            ease: 'none',
            scrollTrigger: {
              trigger: '.mrw-services',
              start: 'top bottom',
              end: 'top 25%',
              scrub: 0.4,
            },
          }
        );

        // Scroll-connected masked word reveals for all section titles
        gsap.utils.toArray('.mrw-sec-title').forEach((titleEl) => {
          const words = titleEl.querySelectorAll('.mrw-word-inner');
          if (!words.length) return;
          gsap.fromTo(
            words,
            { yPercent: 105 },
            {
              yPercent: 0,
              stagger: 0.06,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: titleEl,
                start: 'top 92%',
                end: 'top 62%',
                scrub: 0.5,
              },
            }
          );
        });

        // Continuous parallax on process film media (reversible scrub)
        gsap.fromTo(
          '.mrw-about-media video',
          { yPercent: -5, scale: 1.14 },
          {
            yPercent: 5,
            scale: 1.14,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: '.mrw-about-media',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        // Scroll-connected editorial section head reveal
        gsap.utils.toArray('.mrw-sec-head').forEach((head) => {
          gsap.fromTo(
            head,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: head,
                start: 'top 92%',
                end: 'top 64%',
                scrub: 0.5,
              },
            }
          );
        });

        // Scroll-connected line-by-line masked font reveal
        const runSplits = () => {
          if (cancelled) return;
          gsap.utils.toArray('.mrw-high-text').forEach((block) => {
            if (block.dataset.lineSplit === '1') return;
            block.dataset.lineSplit = '1';
            const split = SplitText.create(block, {
              type: 'lines',
              linesClass: 'mrw-line-inner',
            });
            if (!split.lines?.length) return;
            split.lines.forEach((line) => {
              const mask = document.createElement('span');
              mask.className = 'mrw-line-mask';
              line.parentNode.insertBefore(mask, line);
              mask.appendChild(line);
            });
            gsap.fromTo(
              split.lines,
              { yPercent: 105 },
              {
                yPercent: 0,
                stagger: 0.1,
                ease: 'none',
                force3D: true,
                scrollTrigger: {
                  trigger: block,
                  start: 'top 90%',
                  end: 'top 52%',
                  scrub: 0.55,
                },
              }
            );
            splitCleanups.push(() => {
              split.revert();
              delete block.dataset.lineSplit;
            });
          });
          ScrollTrigger.refresh();
        };

        if (document.fonts?.ready) {
          document.fonts.ready.then(runSplits);
        } else {
          runSplits();
        }

        // Scroll-connected card & index row reveals (smooth scrub, reversible in both directions)
        const cardSelector = '.mrw-product-card, .mrw-cat-row, .mrw-grade-card, .mrw-review-card, .mrw-team-card';
        gsap.utils.toArray(cardSelector).forEach((card) => {
          gsap.fromTo(
            card,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: card,
                start: 'top 94%',
                end: 'top 68%',
                scrub: 0.45,
              },
            }
          );
        });

        // Scroll-connected .mrw-aos elements (play on enter, reverse when scrolled back above)
        if (aosEls.length) {
          ScrollTrigger.batch('.mrw-aos', {
            start: 'top 88%',
            onEnter: (batch) => {
              batch.forEach((el) => el.classList.add('is-inview'));
            },
            onLeaveBack: (batch) => {
              batch.forEach((el) => el.classList.remove('is-inview'));
            },
          });
        }
      });

      return () => {
        cancelled = true;
        splitCleanups.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: pageRef, dependencies: [reducedMotion] }
  );

  // MengTo Gradient Border Flashlight across card groups
  useEffect(() => {
    if (reducedMotion || !pageRef.current) return undefined;
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    const cards = () => Array.from(pageRef.current?.querySelectorAll('.mrw-flashlight') || []);
    let rafId = null;
    let lastX = -999;
    let lastY = -999;
    const radius = 260;

    const paint = () => {
      rafId = null;
      const list = cards();
      const rects = list.map((el) => el.getBoundingClientRect());
      list.forEach((el, i) => {
        const r = rects[i];
        const x = lastX - r.left;
        const y = lastY - r.top;
        const dx = Math.max(0, -x, x - r.width);
        const dy = Math.max(0, -y, y - r.height);
        const lit = Math.hypot(dx, dy) < radius;
        el.style.setProperty('--fl-x', `${x}px`);
        el.style.setProperty('--fl-y', `${y}px`);
        el.style.setProperty('--fl-opacity', lit ? '1' : '0');
      });
    };

    const onMove = (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId === null) rafId = window.requestAnimationFrame(paint);
    };

    const onLeave = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      cards().forEach((el) => el.style.setProperty('--fl-opacity', '0'));
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleToggleWishlist = (product, event) => {
    if (event) event.stopPropagation();
    const exists = wishlist.includes(product.slug);
    setWishlist((current) =>
      exists ? current.filter((slug) => slug !== product.slug) : [...current, product.slug]
    );
    showToast(exists ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`);
  };

  const handleQuickAdd = (product, size = 'M', event) => {
    if (event) event.stopPropagation();
    try {
      setCart(addItem(cart, product, size, 1));
      showToast(`Added ${product.name} (${size}) to bag`);
      setIsCartOpen(true);
    } catch (err) {
      showToast(err.message || 'Item unavailable in that size');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setIsSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(q)}`);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get('email') || '').trim();
    if (!email) return;
    showToast('You are on the drop list. Watch your inbox.');
    form.reset();
  };

  const toggleHeroVideo = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setVideoPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  const toggleFilmVideo = () => {
    const v = filmVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setFilmPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setFilmPlaying(false);
    }
  };

  const renderProductCard = (item) => {
    const isWishlisted = wishlist.includes(item.slug);
    return (
      <article className="mrw-product-card" key={item.slug}>
        <div className="mrw-product-img">
          <button
            type="button"
            className="mrw-stage-open"
            onClick={() => setSelectedProduct(item)}
            aria-label={`View ${item.name} ${item.subtitle}`}
          >
            <img
              src={item.image}
              alt={`${item.name} ${item.subtitle}`}
              width="400"
              height="500"
              loading="lazy"
              decoding="async"
            />
          </button>
          {item.badge ? <span className="mrw-stack-badge">{item.badge}</span> : null}
          <button
            type="button"
            className={`mrw-wish-btn ${isWishlisted ? 'is-active' : ''}`}
            onClick={(e) => handleToggleWishlist(item, e)}
            aria-label={isWishlisted ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            aria-pressed={isWishlisted}
          >
            <HeartIcon filled={isWishlisted} />
          </button>
        </div>

        <div className="mrw-product-info">
          <div>
            <h3 className="mrw-product-name">{item.name}</h3>
            <div className="mrw-product-meta">
              {item.subtitle} — {item.quality}
            </div>
          </div>
          <span className="mrw-product-price">{item.priceDisplay}</span>
        </div>

        <div className="mrw-product-actions">
          <span className="mrw-product-code">{item.code}</span>
          <button
            type="button"
            className="mrw-stack-add"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedProduct(item);
            }}
          >
            Select Size +
          </button>
        </div>
      </article>
    );
  };

  const renderNav = (isSticky = false) => (
    <div className="mrw-nav">
      <Link className="mrw-brand" to="/" aria-label="KITVERSE home">
        <SunMark />
        <span>KITVERSE</span>
      </Link>

      <nav className="mrw-nav-links" aria-label={isSticky ? 'Sticky navigation' : 'Primary navigation'}>
        {NAV_ITEMS.map((item) =>
          item.to ? (
            <Link key={item.label} className="mrw-nav-link" to={item.to}>
              {item.label}
              <sup>{item.num}</sup>
            </Link>
          ) : (
            <a key={item.label} className="mrw-nav-link" href={item.href}>
              {item.label}
              <sup>{item.num}</sup>
            </a>
          )
        )}
      </nav>

      <div className="mrw-nav-actions">
        <button type="button" className="mrw-icon-btn" onClick={() => setIsSearchOpen(true)}>
          Search
        </button>
        <Link className="mrw-icon-btn mrw-nav-account" to={authenticated ? '/profile' : '/login'}>
          {authenticated ? 'Profile' : 'Login'}
        </Link>
        <button type="button" className="mrw-icon-btn" onClick={() => setIsCartOpen(true)}>
          Bag ({cartCount})
        </button>
        <button
          type="button"
          className="mrw-menu-toggle"
          aria-label="Open menu"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <span />
          <span />
        </button>
      </div>
    </div>
  );

  const fixedLayer = showStickyNav ? (
    <div className="mrw-page" style={{ display: 'contents' }}>
      <header className="mrw-sticky-header is-visible">{renderNav(true)}</header>
    </div>
  ) : null;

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

  const activePromoCode = activeDiscount?.code ? String(activeDiscount.code).trim().toUpperCase() : '';

  useEffect(() => {
    if (!activePromoCode) {
      setPromoDismissed(true);
      return;
    }
    try {
      if (sessionStorage.getItem(`kitverse:promo-dismissed:${activePromoCode}`) === '1') {
        setPromoDismissed(true);
        return;
      }
      setPromoDismissed(true);
      const timer = window.setTimeout(() => setPromoDismissed(false), 650);
      return () => window.clearTimeout(timer);
    } catch {
      setPromoDismissed(false);
    }
  }, [activePromoCode]);

  const handleCopyPromo = async () => {
    if (!activePromoCode) return;
    try {
      await navigator.clipboard.writeText(activePromoCode);
    } catch {
      const input = document.createElement('input');
      input.value = activePromoCode;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setPromoCopied(true);
    showToast(`Promo code ${activePromoCode} copied`);
    window.setTimeout(() => setPromoCopied(false), 2200);
  };

  const dismissPromoPopup = () => {
    setPromoDismissed(true);
    if (activePromoCode) {
      try {
        sessionStorage.setItem(`kitverse:promo-dismissed:${activePromoCode}`, '1');
      } catch {}
    }
  };

  return (
    <>
      {typeof document !== 'undefined' && fixedLayer ? createPortal(fixedLayer, document.body) : null}
      <div className="mrw-page" id="top" ref={pageRef}>
        <a className="mrw-skip" href="#main-content">
          Skip to content
        </a>

      <main id="main-content" className="relative z-10 bg-white">
        <div className="mrw-hero-stage">
        {/* 1. MORROW HERO SECTION */}
        <section className="mrw-hero" aria-labelledby="mrw-hero-title">
          <h1 id="mrw-hero-title" className="mrw-visually-hidden">
            KITVERSE — matchday kits, isolated and inspected
          </h1>

          <div className="mrw-hero-media">
            {reducedMotion ? (
              <img
                className="mrw-hero-poster"
                src="/images/hero/heatpress-poster.jpg"
                alt=""
                width="1920"
                height="1080"
              />
            ) : (
              <video
                key={isMobileHero ? 'mobile' : 'desktop'}
                ref={heroVideoRef}
                className="mrw-hero-video"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster="/images/hero/heatpress-poster.jpg"
                aria-hidden="true"
              >
                <source
                  src={isMobileHero ? '/videos/jersey-heatpress-mobile.mp4?v=1' : '/videos/jersey-heatpress.mp4?v=3'}
                  type="video/mp4"
                />
              </video>
            )}
            <div className="mrw-hero-scrim" aria-hidden="true" />
          </div>

          {renderNav(false)}

          {!reducedMotion && (
            <button
              type="button"
              className="mrw-hero-pause"
              onClick={toggleHeroVideo}
              aria-label={videoPlaying ? 'Pause hero video' : 'Play hero video'}
            >
              {videoPlaying ? '❚❚' : '▶'}
            </button>
          )}

          {liveContent['announcement-bar'] &&
            liveContent['announcement-bar'].isActive !== false &&
            (liveContent['announcement-bar'].text ||
              liveContent['announcement-bar'].content ||
              liveContent['announcement-bar'].description) && (
              <aside
                aria-label="Announcement"
                className="hidden md:flex md:flex-col gap-1.5 md:absolute md:top-[132px] md:right-6 md:z-[8] md:w-[300px] border-l-2 border-white/80 pl-3.5 py-0.5 text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.75)]"
              >
                <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/85">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                  00/ Notice
                </span>
                <div className="flex flex-col gap-0.5">
                  {(
                    liveContent['announcement-bar'].text ||
                    liveContent['announcement-bar'].content ||
                    liveContent['announcement-bar'].description
                  )
                    .split(/\s*\/\s*|\s+(?=USE\s+CODE\b)/i)
                    .map((part, idx) => (
                      <div
                        key={idx}
                        className="mrw-hero-notice fx-rotator"
                        data-word={part}
                      >
                        {part}
                      </div>
                    ))}
                </div>
                {liveContent['announcement-bar'].ctaLabel && (
                  <Link
                    to={liveContent['announcement-bar'].ctaHref || '/shop'}
                    className="mrw-link-cta self-start text-[12px] text-white"
                  >
                    <span>{liveContent['announcement-bar'].ctaLabel}</span>
                    <ArrowUpRight />
                  </Link>
                )}
              </aside>
            )}

          <div className="mrw-hero-mid">
            <div className="mrw-hero-copy-block">
              {(() => {
                const heroTitle =
                  liveContent['homepage-hero']?.isActive !== false && liveContent['homepage-hero']?.title
                    ? liveContent['homepage-hero'].title
                    : 'Pick your club, choose your grade,';
                const heroSubtitle =
                  liveContent['homepage-hero']?.isActive !== false &&
                  (liveContent['homepage-hero']?.subtitle || liveContent['homepage-hero']?.description)
                    ? liveContent['homepage-hero'].subtitle || liveContent['homepage-hero'].description
                    : 'and your matchday kit ships heat-pressed from our studio.';
                const renderMaskedWords = (str) =>
                  str.split(' ').map((word, idx, arr) => (
                    <React.Fragment key={`${word}-${idx}`}>
                      <span className="mrw-word-mask" aria-hidden="true">
                        <span className="mrw-word-inner">{word}</span>
                      </span>
                      {idx < arr.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  ));
                return (
                  <p className="mrw-hero-lede" data-no-split-mask aria-label={`${heroTitle} ${heroSubtitle}`}>
                    {renderMaskedWords(heroTitle)} <span>{renderMaskedWords(heroSubtitle)}</span>
                  </p>
                );
              })()}
              <a className="mrw-link-cta mrw-hero-cta" href="#featured-kits">
                <span>
                  {liveContent['homepage-hero']?.isActive !== false && liveContent['homepage-hero']?.ctaLabel
                    ? liveContent['homepage-hero'].ctaLabel
                    : 'Explore Now'}
                </span>
                <ArrowUpRight />
              </a>
              {liveContent['announcement-bar'] &&
                liveContent['announcement-bar'].isActive !== false &&
                (liveContent['announcement-bar'].text ||
                  liveContent['announcement-bar'].content ||
                  liveContent['announcement-bar'].description) && (
                  <div className="md:hidden mt-4 border-l-2 border-white/80 pl-3 pr-4 py-0.5 text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] flex flex-col gap-1">
                    <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/85">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                      </span>
                      00/ Notice
                    </span>
                    <div className="flex flex-col gap-0.5">
                      {(
                        liveContent['announcement-bar'].text ||
                        liveContent['announcement-bar'].content ||
                        liveContent['announcement-bar'].description
                      )
                        .split(/\s*\/\s*|\s+(?=USE\s+CODE\b)/i)
                        .map((part, idx) => (
                          <div
                            key={idx}
                            className="mrw-hero-notice fx-rotator"
                            data-word={part}
                          >
                            {part}
                          </div>
                        ))}
                    </div>
                    {liveContent['announcement-bar'].ctaLabel && (
                      <Link
                        to={liveContent['announcement-bar'].ctaHref || '/shop'}
                        className="mrw-link-cta self-start text-[11.5px] text-white"
                      >
                        <span>{liveContent['announcement-bar'].ctaLabel}</span>
                        <ArrowUpRight />
                      </Link>
                    )}
                  </div>
                )}
            </div>
          </div>

          <div className="mrw-hero-bottom">
            <div className="mrw-hero-meta">
              <span className="mrw-hero-year">2026</span>
              <div className="mrw-hero-tags">
                <span>
                  <i>01/</i> Matchday
                </span>
                <span>Heat-Pressed</span>
                <span>Archive</span>
              </div>
            </div>

            <div className="mrw-hero-wordmark" aria-hidden="true">
              {'KITVERSE'.split('').map((char, i) => (
                <span key={`${char}-${i}`} className="mrw-hero-wordmark-letter">
                  {char}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 2. WHY KITVERSE / PROCESS FILM — White Trapezoid Section + Line-Mask Reveal */}
        <section className="mrw-services" id="why-kitverse">
          <div className="mrw-container">
            <div className="mrw-section-rule">
              <span>01 — Inside the atelier</span>
              <span>KITVERSE / Process film</span>
            </div>

            <div className="mrw-services-intro">
              <div className="mrw-aos">
                <div className="mrw-about-media">
                  <video
                    ref={filmVideoRef}
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster="/images/hero/heatpress-portrait-poster.jpg"
                    onPlay={() => setFilmPlaying(true)}
                    onPause={() => setFilmPlaying(false)}
                  >
                    {filmInView ? (
                      <source src="/videos/heatpress-portrait.mp4?v=2" type="video/mp4" />
                    ) : null}
                  </video>
                  <span className="mrw-about-media-badge">148°C · 12 sec · 4 bar</span>
                </div>
                {!reducedMotion && (
                  <button
                    type="button"
                    className="mrw-icon-btn"
                    style={{ marginTop: 12 }}
                    onClick={toggleFilmVideo}
                  >
                    {filmPlaying ? '❚❚ Pause film' : '▶ Play film'}
                  </button>
                )}
              </div>

              <div className="mrw-services-statement">
                <ScrubText
                  dark
                  text="Built in the heat press. We do not drop seasons—we build matchday objects with imported fabric, bonded crests, and a fit that lasts."
                />
                <a className="mrw-link-cta" href="#featured-kits">
                  <span>Shop the process</span>
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </section>
        </div>

        {/* 3. FEATURED KITS — Unified Borderless Product Grid */}
        {liveContent['featured-products']?.isActive !== false && (() => {
          const cfg = liveContent['featured-products'];
          const allAvailable = [...catalogProducts, ...FEATURED_KITS, ...PROTOTYPE_KITS, ...SHORTS, ...TRACK_PANTS];
          const matchedFromSlugs = Array.isArray(cfg?.productSlugs) && cfg.productSlugs.length > 0
            ? cfg.productSlugs
                .map((slug) => allAvailable.find((p) => p.slug === slug))
                .filter(Boolean)
            : [];
          const liveFeatured = catalogProducts.filter((p) => p.featured);
          const defaultItems =
            liveFeatured.length > 0
              ? liveFeatured.slice(0, FEATURED_KITS.length)
              : catalogProducts.length > 0
                ? catalogProducts.slice(0, FEATURED_KITS.length)
                : FEATURED_KITS;
          const itemsToRender = matchedFromSlugs.length > 0 ? matchedFromSlugs : defaultItems;
          return (
        <section className="mrw-section" id="featured-kits">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="02 — Most demanded"
              ruleRight="2024/25 — Matchday"
              title={cfg?.heading || 'Featured kits.'}
              description={
                cfg?.description ||
                'Matchday shirts selected for weave, crest detail, and everyday fit. Every one is inspected before it leaves the studio.'
              }
              action={
                <Link className="mrw-link-cta mrw-desktop-only-cta" to="/shop">
                  <span>Shop all kits</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div className="mrw-product-grid">
              {itemsToRender.map((item) => renderProductCard(item))}
            </div>
            <div className="mrw-mobile-grid-cta">
              <Link className="mrw-link-cta" to="/shop">
                <span>Shop all kits</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>
          );
        })()}

        {/* 4. INFINITE KIT BRANDS MARQUEE (GSAP LogoMarquee, black logos, no background) */}
        <div className="mrw-marquee mrw-aos" aria-label="Featured kit brands">
          <LogoMarquee
            logos={KIT_BRANDS.map((brand) => ({
              id: brand.id,
              alt: brand.name,
              icon: brand.icon,
              label: brand.name,
              onClick: () => navigate(brand.to),
            }))}
          />
        </div>

        {/* 5. SILHOUETTES — Numbered Index Rows */}
        <section className="mrw-section" id="silhouettes">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="04 — Index"
              ruleRight="08 entries — 26/27"
              title="Shop by category."
              description="Eight match-grade silhouettes, indexed for the archive."
            />

            <div className="mrw-cat-list">
              {PRODUCT_CATEGORIES.map((category, index) => (
                <button
                  type="button"
                  className="mrw-cat-row"
                  key={category.id}
                  onClick={() => navigate(category.link)}
                >
                  <span className="mrw-cat-idx">{String(index + 1).padStart(2, '0')}</span>
                  <img
                    className="mrw-cat-thumb"
                    src={category.image}
                    alt=""
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                  <span>
                    <span className="mrw-cat-name">{category.name}</span>
                    <span className="mrw-cat-sub">{category.subtitle}</span>
                  </span>
                  <span className="mrw-cat-stat">{category.stat}</span>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. 26/27 SEASON KITS */}
        <section className="mrw-section" id="archive">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="05 — 26/27 Season"
              ruleRight="New season / first look"
              title="26/27 Season Kits."
              description="Four official 26/27 season releases. Engineered in breathable player-spec weave with club-authentic detailing."
              action={
                <Link className="mrw-link-cta mrw-desktop-only-cta" to="/shop">
                  <span>Shop 26/27 kits</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div className="mrw-product-grid">
              {PROTOTYPE_KITS.map((item) => renderProductCard(item))}
            </div>
            <div className="mrw-mobile-grid-cta">
              <Link className="mrw-link-cta" to="/shop">
                <span>Shop 26/27 kits</span>
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        </section>

        {/* 8. CLUBS & NATIONS */}
        <section className="mrw-section" id="clubs">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="06 — Clubs & nations"
              ruleRight="Choose your team"
              title="Find your crest."
              description="Domestic giants and national federations. New kits are added each season."
            />

            <div className="mrw-teams-grid">
              {visibleTeams.map((team) => (
                <button
                  type="button"
                  className="mrw-team-card mrw-flashlight"
                  key={team.code}
                  onClick={() => navigate(`/shop?q=${encodeURIComponent(team.name)}`)}
                  aria-label={`Shop ${team.name} kits`}
                >
                  {team.image ? (
                    <img
                      src={team.image}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.visibility = 'hidden';
                      }}
                    />
                  ) : null}
                  <span className="mrw-team-name">{team.name}</span>
                  <span className="mrw-team-league">{team.league}</span>
                </button>
              ))}
            </div>

            {TEAMS.length > initialTeamCount() ? (
              <div className="mrw-center-cta" style={{ marginTop: 32 }}>
                <button
                  type="button"
                  className="mrw-link-cta"
                  onClick={() =>
                    setVisibleTeamCount(
                      hasMoreTeams ? Math.min(visibleTeamCount + 12, TEAMS.length) : initialTeamCount()
                    )
                  }
                >
                  <span>
                    {hasMoreTeams
                      ? `Show more teams (${TEAMS.length - visibleTeamCount})`
                      : 'Show fewer teams'}
                  </span>
                  <ArrowUpRight />
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* 9. BOTTOMS (SHORTS & TRACK PANTS) */}
        <section className="mrw-section" id="bottoms">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="07 — Bottoms"
              ruleRight="Finish the kit"
              title="Shorts & track pants."
              description="Technical bottoms cut from the same matchday cloth as the shirts."
              action={
                <Link className="mrw-link-cta" to="/shop">
                  <span>Shop all bottoms</span>
                  <ArrowUpRight />
                </Link>
              }
            />

            <div style={{ marginBottom: 48 }}>
              <div className="mrw-archive-bar">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500, letterSpacing: '-0.02em', margin: 0 }}>
                  Match shorts
                </h3>
                <Link className="mrw-link-cta mrw-desktop-only-cta" to="/shop?type=shorts">
                  <span>Shop all shorts</span>
                  <ArrowUpRight />
                </Link>
              </div>
              <div className="mrw-product-grid">{SHORTS.map((item) => renderProductCard(item))}</div>
              <div className="mrw-mobile-grid-cta">
                <Link className="mrw-link-cta" to="/shop?type=shorts">
                  <span>Shop all shorts</span>
                  <ArrowUpRight />
                </Link>
              </div>
            </div>

            <div>
              <div className="mrw-archive-bar">
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 500, letterSpacing: '-0.02em', margin: 0 }}>
                  Track pants
                </h3>
                <Link className="mrw-link-cta mrw-desktop-only-cta" to="/shop?type=track-pants">
                  <span>Shop track pants</span>
                  <ArrowUpRight />
                </Link>
              </div>
              <div className="mrw-product-grid">{TRACK_PANTS.map((item) => renderProductCard(item))}</div>
              <div className="mrw-mobile-grid-cta">
                <Link className="mrw-link-cta" to="/shop?type=track-pants">
                  <span>Shop track pants</span>
                  <ArrowUpRight />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 10. QUALITY GRADES — Morrow Staggered 3-Column + Inverted Black Card */}
        <section className="mrw-grades" id="quality-grades">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="08 — Engineering specs"
              ruleRight="Choose your grade"
              title="Three ways to wear it."
              description="Every grade is checked before it ships. Pick the one that fits how you wear it."
            />

            <div className="mrw-grades-grid">
              {QUALITY_GRADES.map((grade) => (
                <article key={grade.index} className={`mrw-grade-card mrw-flashlight ${grade.cardClass}`}>
                  <div>
                    <div className="mrw-grade-head">
                      <span>{grade.index}</span>
                      {grade.tag ? (
                        <span className="mrw-grade-tag">{grade.tag}</span>
                      ) : (
                        <span>Checked in studio</span>
                      )}
                    </div>
                    <h3 className="mrw-grade-title">{grade.name}</h3>
                    <p className="mrw-grade-sub">{grade.sub}</p>
                  </div>

                  <ul className="mrw-grade-list">
                    {grade.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>

                  <div>
                    <button
                      type="button"
                      className="mrw-link-cta"
                      onClick={() => navigate(grade.link)}
                    >
                      <span>{grade.cta}</span>
                      <ArrowUpRight />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 11. REVIEWS / DISPATCHES */}
        <section className="mrw-section" id="reviews">
          <div className="mrw-container">
            <SectionHead
              ruleLeft="09 — Collector dispatch"
              ruleRight="5.0 / verified"
              title="What fans say."
              description="Dispatches from the archive. Every review is tied to a shipped order."
            />

            <div className="mrw-reviews-marquee">
              <div className="mrw-reviews-track">
                {[...REVIEWS, ...REVIEWS].map((review, index) => (
                  <figure className="mrw-review-card mrw-flashlight" key={`a-${review.name}-${index}`}>
                    <span className="mrw-review-stars" aria-label="5 out of 5 stars">
                      ★★★★★
                    </span>
                    <blockquote>“{review.quote}”</blockquote>
                    <figcaption>
                      <span>{review.name}</span>
                      <span>{review.meta}</span>
                    </figcaption>
                  </figure>
                ))}
                {[...REVIEWS, ...REVIEWS].map((review, index) => (
                  <figure
                    className="mrw-review-card mrw-flashlight"
                    key={`b-${review.name}-${index}`}
                    aria-hidden="true"
                  >
                    <span className="mrw-review-stars">★★★★★</span>
                    <blockquote>“{review.quote}”</blockquote>
                    <figcaption>
                      <span>{review.name}</span>
                      <span>{review.meta}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 12. NEWSLETTER — High-Text Scroll + Underlined Form */}
        <section className="mrw-section" id="newsletter">
          <div className="mrw-container">
            <div className="mrw-section-rule">
              <span>10 — Drop list</span>
              <span>Early access & archive releases</span>
            </div>

            <div className="mrw-newsletter-grid mrw-aos">
              <div>
                <ScrubText text="Get first access. One email per drop. Early access, restocks, and archive releases." />
              </div>
              <div>
                <form className="mrw-newsletter-form" onSubmit={handleSubscribe}>
                  <label className="mrw-visually-hidden" htmlFor="mrw-newsletter-email">
                    Email address
                  </label>
                  <input
                    id="mrw-newsletter-email"
                    type="email"
                    name="email"
                    placeholder="you@domain.com"
                    autoComplete="email"
                    spellCheck={false}
                    required
                  />
                  <button type="submit" className="mrw-link-cta">
                    <span>Subscribe</span>
                    <ArrowUpRight />
                  </button>
                </form>
                <p style={{ fontSize: 12, color: 'var(--mrw-muted)', marginTop: 12 }}>
                  By subscribing you agree to occasional KITVERSE drop dispatches. Unsubscribe anytime.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 13. MORROW DARK-TO-VERMILION ANGLED FOOTER */}
      <FooterReveal>
      <footer className="mrw-footer" id="footer">
        <div className="mrw-container">
          <div className="mrw-footer-top mrw-aos">
            <div>
              <p className="mrw-footer-kicker">Matchday kits, isolated and inspected</p>
              <a className="mrw-footer-email" href="mailto:hello@kitverse.store">
                hello@kitverse.store
              </a>
              <Link className="mrw-link-cta" to="/shop">
                <span>Shop All Kits</span>
                <ArrowUpRight />
              </Link>
            </div>

            <nav className="mrw-footer-nav" aria-label="Footer navigation">
              <a href="#top">
                <span>Home</span>
                <sup>01</sup>
              </a>
              <Link to="/shop">
                <span>Shop</span>
                <sup>02</sup>
              </Link>
              <a href="#why-kitverse">
                <span>The process</span>
                <sup>03</sup>
              </a>
              <a href="#archive">
                <span>26/27 season kits</span>
                <sup>04</sup>
              </a>
              <Link to="/profile">
                <span>Profile</span>
                <sup>05</sup>
              </Link>
            </nav>
          </div>

          <div className="mrw-footer-wordmark mrw-aos" style={{ '--aos-delay': '120ms' }} aria-hidden="true">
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
      </FooterReveal>
      </div>

      {typeof document !== 'undefined'
        ? createPortal(
            <div className="mrw-page" style={{ display: 'contents' }}>
              {/* Search Overlay */}
              <GsapOverlay
                isOpen={isSearchOpen}
                reducedMotion={reducedMotion}
                className="mrw-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Search KITVERSE"
              >
                <div className="mrw-overlay-inner">
                  <div className="mrw-overlay-top">
                    <span className="mrw-brand">
                      <SunMark />
                      <span>KITVERSE</span>
                    </span>
                    <button type="button" className="mrw-close" onClick={() => setIsSearchOpen(false)}>
                      Close
                    </button>
                  </div>
                  <form className="mrw-search-form" onSubmit={handleSearchSubmit}>
                    <label className="mrw-visually-hidden" htmlFor="mrw-search-input">
                      Search clubs, seasons, or silhouettes
                    </label>
                    <input
                      ref={searchInputRef}
                      id="mrw-search-input"
                      name="q"
                      type="search"
                      autoComplete="off"
                      spellCheck={false}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search clubs, seasons, or silhouettes…"
                    />
                    <button type="submit" className="mrw-close">
                      Search
                    </button>
                  </form>
                  <div className="mrw-search-terms">
                    {SEARCH_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="mrw-search-term"
                        onClick={() => {
                          setIsSearchOpen(false);
                          navigate(`/shop?q=${encodeURIComponent(term)}`);
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </GsapOverlay>

              {/* Mobile Menu Overlay */}
              <GsapOverlay
                isOpen={isMobileMenuOpen}
                reducedMotion={reducedMotion}
                className="mrw-overlay"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile menu"
              >
                <div className="mrw-overlay-inner">
                  <div className="mrw-overlay-top">
                    <span className="mrw-brand">
                      <SunMark />
                      <span>KITVERSE</span>
                    </span>
                    <button type="button" className="mrw-close" onClick={() => setIsMobileMenuOpen(false)}>
                      Close
                    </button>
                  </div>
                  <nav className="mrw-footer-nav">
                    {NAV_ITEMS.map((item) =>
                      item.to ? (
                        <Link key={item.label} to={item.to} onClick={() => setIsMobileMenuOpen(false)}>
                          <span>{item.label}</span>
                          <sup>{item.num}</sup>
                        </Link>
                      ) : (
                        <a key={item.label} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                          <span>{item.label}</span>
                          <sup>{item.num}</sup>
                        </a>
                      )
                    )}
                    <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                      <span>Profile</span>
                      <sup>06</sup>
                    </Link>
                  </nav>
                </div>
              </GsapOverlay>

              {selectedProduct && (
                <ProductDetailModal
                  product={selectedProduct}
                  products={
                    catalogProducts.length > 0
                      ? catalogProducts
                      : [...FEATURED_KITS, ...PROTOTYPE_KITS, ...SHORTS, ...TRACK_PANTS]
                  }
                  cart={cart}
                  onSelectRelated={setSelectedProduct}
                  onClose={() => setSelectedProduct(null)}
                  onAdd={(product, size, qty = 1) => {
                    try {
                      setCart(addItem(cart, product, size, qty));
                      setSelectedProduct(null);
                      showToast(`Added ${product.name} (${size}) to bag`);
                      setIsCartOpen(true);
                    } catch (err) {
                      showToast(err.message || 'Item unavailable');
                    }
                  }}
                />
              )}

              <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

              {activePromoCode && !promoDismissed && (
                <div
                  className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) dismissPromoPopup();
                  }}
                >
                  <aside
                    role="dialog"
                    aria-modal="true"
                    aria-label="Promotional offer"
                    className="relative w-full max-w-[400px] rounded-[24px] bg-[#0e0e0e] text-white border border-white/15 p-6 sm:p-7 shadow-2xl flex flex-col gap-5"
                  >
                    <button
                      type="button"
                      onClick={dismissPromoPopup}
                      aria-label="Close promo popup"
                      className="absolute top-4 right-4 w-8 h-8 rounded-full border border-white/15 bg-white/[0.06] text-white/75 hover:text-white hover:bg-white/15 text-xs flex items-center justify-center transition-colors cursor-pointer"
                    >
                      ✕
                    </button>

                    <div className="pr-8">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#e83a00] text-white text-[10px] font-semibold uppercase tracking-[0.12em]">
                        Voucher Offer
                      </span>
                      <h2 className="font-display text-[24px] sm:text-[26px] font-medium tracking-[-0.03em] text-white leading-tight mt-3 mb-0">
                        {activeDiscount?.type === 'fixed'
                          ? `Get ${money(activeDiscount.value)} Off`
                          : `Get ${activeDiscount?.value || 0}% Off`}
                      </h2>
                      <p className="text-[13.5px] text-white/70 leading-relaxed mt-2 mb-0">
                        {activeDiscount?.minSpend > 0
                          ? `Use this code at checkout on orders above ${money(activeDiscount.minSpend)}.`
                          : 'Copy and apply this voucher code at checkout.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.06] border border-dashed border-white/25 p-3 pl-4">
                      <span className="font-mono text-[16px] font-bold tracking-[0.14em] text-white select-all">
                        {activePromoCode}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyPromo}
                        className="h-9 px-4 rounded-full bg-white text-[#0e0e0e] hover:bg-[#e83a00] hover:text-white text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-colors shrink-0 cursor-pointer"
                      >
                        {promoCopied ? 'Copied ✓' : 'Copy Code'}
                      </button>
                    </div>
                  </aside>
                </div>
              )}

              {toastMessage && (
                <div className="mrw-toast" role="status" aria-live="polite">
                  {toastMessage}
                </div>
              )}
            </div>,
            document.body
          )
        : null}
    </>
  );
}
