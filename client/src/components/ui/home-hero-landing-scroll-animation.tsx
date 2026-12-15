import React, { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "../../lib/gsap.js";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import { FocusCards } from "./focus-cards";

gsap.registerPlugin(ScrollTrigger);

export interface CategoryBladeItem {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  stat: string;
  desc: string;
  image: string;
  link: string;
}

interface TextSegmentConfig {
  text: string;
  trailingText?: string;
}

const DEFAULT_CATEGORIES: CategoryBladeItem[] = [
  {
    id: "player-version",
    name: "PLAYER VERSION",
    subtitle: "Pro Matchday Fit",
    tag: "PRO MATCH FIT",
    stat: "HEAT-PRESSED BADGE",
    desc: "Athletic aerodynamic taper with laser ventilation and ultra-lightweight matchday fabric.",
    image: "/images/hero/real-madrid-26-27-hanger.jpg",
    link: "/shop?quality=Player%20version",
  },
  {
    id: "master-copy",
    name: "MASTER COPY",
    subtitle: "Showroom 1:1 Detailing",
    tag: "1:1 SHOWROOM SPEC",
    stat: "HIGH-DENSITY EMBROIDERY",
    desc: "Exact stadium showroom recreation featuring embroidered club crests and authentic woven patches.",
    image: "/images/hero/barca-26-27-plinth.jpg",
    link: "/shop?quality=Master%20copy",
  },
  {
    id: "first-copy-sets",
    name: "FIRST COPY SETS",
    subtitle: "Jersey + Shorts Combos",
    tag: "MATCH UNIFORM",
    stat: "TOP + SHORTS BUNDLE",
    desc: "Complete pitch-ready sets with matching technical shorts, engineered for weekly matches and turf sessions.",
    image: "/images/categories/combo.png",
    link: "/shop?quality=First%20copy%20%2B%20shorts",
  },
  {
    id: "fan-version",
    name: "FAN VERSION",
    subtitle: "Relaxed Streetwear Drape",
    tag: "STADIUM DRAPE",
    stat: "DAILY WEAR FIT",
    desc: "Roomier lifestyle cut with woven heritage badges, built for all-day comfort and casual wear.",
    image: "/images/gear/arsenal-away-white.jpg",
    link: "/shop?quality=Embroidery",
  },
  {
    id: "match-shorts",
    name: "MATCH SHORTS",
    subtitle: "On-Pitch Technical Cuts",
    tag: "PITCH BOTTOMS",
    stat: "ZIP POCKETS & DRAWSTRING",
    desc: "Breathable, moisture-wicking shorts with elastane gusset for full range of motion.",
    image: "/images/gear/barcelona-mamba-shorts.jpg",
    link: "/shop?type=shorts",
  },
  {
    id: "track-pants",
    name: "TRACK PANTS",
    subtitle: "Woven Training & Travel",
    tag: "ATHLEISURE",
    stat: "TAPERED ANKLE ZIPS",
    desc: "Slim-fitting training pants with stretch calf panels, concealed side zips, and water-repellent weave.",
    image: "/images/gear/barcelona-mamba-pants.png",
    link: "/shop?type=track-pants",
  },
  {
    id: "retro-archive",
    name: "RETRO ARCHIVE",
    subtitle: "Historic Vintage Grails",
    tag: "HERITAGE ARCHIVE",
    stat: "1988 — 2006 REISSUES",
    desc: "Iconic throwback jerseys celebrating historic Champions League and World Cup campaigns.",
    image: "/images/retro-portugal-jersey-crt.jpg",
    link: "/shop?retro=true",
  },
  {
    id: "collar-polos",
    name: "COLLAR POLOS",
    subtitle: "Heritage Knit Pique",
    tag: "SMART CASUAL",
    stat: "RIBBED COLLAR & PLACKET",
    desc: "Classic knit cotton pique club polos with tipped collar detailing, ideal for smart casual wear.",
    image: "/images/categories/collar.jpg",
    link: "/shop?type=collar-tshirt",
  },
];

const KITVERSE_TEXT_SEGMENTS: TextSegmentConfig[] = [
  { text: "Match-issue" },
  { text: "and showroom" },
  { text: "kits built" },
  { text: "from stadium" },
  { text: "to street" },
  { text: "with woven" },
  { text: "retro grails" },
  { text: "and heritage", trailingText: "cuts." },
];

export interface HomeHeroLandingScrollAnimationProps {
  categories?: CategoryBladeItem[];
  activeBlade?: number;
  onSelectBlade?: (idx: number) => void;
  onNavigate?: (link: string) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  shouldReduceMotion?: boolean;
  id?: string;
}

const HomeHeroLandingScrollAnimation: React.FC<HomeHeroLandingScrollAnimationProps> = ({
  categories = DEFAULT_CATEGORIES,
  activeBlade = 0,
  onSelectBlade,
  onNavigate,
  header,
  footer,
  shouldReduceMotion = false,
  id = "shop-by-category",
}) => {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const introLayerRef = useRef<HTMLDivElement | null>(null);
  const vitrineLayerRef = useRef<HTMLDivElement | null>(null);
  const headerWrapRef = useRef<HTMLDivElement | null>(null);
  const footerWrapRef = useRef<HTMLDivElement | null>(null);

  const textSegmentsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const placeholdersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const gridCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const bgPerspectiveRef = useRef<HTMLDivElement>(null);
  const introPerspectiveRef = useRef<HTMLDivElement>(null);
  const flyingTokensRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = heroSectionRef.current;
    if (!sectionEl || shouldReduceMotion) return;

    const ctx = gsap.context(() => {
      const targets = [bgPerspectiveRef.current, introPerspectiveRef.current].filter(Boolean);
      if (!targets.length) return;
      gsap.fromTo(
        targets,
        {
          rotationX: isMobileViewport ? 12 : 20,
          scale: isMobileViewport ? 0.96 : 0.92,
          y: isMobileViewport ? 20 : 36,
          opacity: 0.35,
          transformOrigin: "center bottom",
        },
        {
          rotationX: 0,
          scale: 1,
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top bottom",
            end: "top 80px",
            scrub: true,
          },
        }
      );
    }, heroSectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, isMobileViewport]);

  useEffect(() => {
    const sectionEl = heroSectionRef.current;
    if (!sectionEl) return;

    if (shouldReduceMotion || window.innerWidth < 1024) {
      if (introLayerRef.current) introLayerRef.current.style.opacity = shouldReduceMotion ? "0" : "1";
      if (bgLayerRef.current) bgLayerRef.current.style.opacity = shouldReduceMotion ? "0" : "1";
      if (vitrineLayerRef.current) vitrineLayerRef.current.style.opacity = "1";
      if (headerWrapRef.current) {
        headerWrapRef.current.style.opacity = "1";
        headerWrapRef.current.style.transform = "translateY(0px)";
      }
      if (footerWrapRef.current) {
        footerWrapRef.current.style.opacity = "1";
        footerWrapRef.current.style.transform = "translateY(0px)";
      }
      flyingTokensRef.current.forEach((tok) => {
        if (tok) tok.style.opacity = "0";
      });
      return;
    }

    const ctx = gsap.context(() => {
      const segments = textSegmentsRef.current.filter(Boolean) as HTMLSpanElement[];
      const shuffledOrder = segments.map((_, idx) => idx);
      for (let i = shuffledOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]];
      }

      const isMobile = window.innerWidth < 1024;
      const scrollDistance = isMobile
        ? Math.max(680, window.innerHeight * 1.0)
        : Math.max(880, window.innerHeight * 1.2);

      const getTargetCardEl = (idx: number): HTMLDivElement | null => {
        return gridCardRefs.current[idx] || null;
      };

      const applyProgress = (progress: number) => {
        const sectionRect = sectionEl.getBoundingClientRect();

        // Phase 1 (0 -> 0.25): Text segments dissolve in random order; header begins fading in
        if (progress < 0.25) {
          const p = progress / 0.25;

          if (introLayerRef.current) introLayerRef.current.style.opacity = "1";
          if (bgLayerRef.current) bgLayerRef.current.style.opacity = String(1 - p * 0.55);
          if (vitrineLayerRef.current) vitrineLayerRef.current.style.opacity = "0";

          const earlyHeader = Math.max(0, Math.min(1, (p - 0.65) / 0.35)) * 0.35;
          if (headerWrapRef.current) {
            headerWrapRef.current.style.opacity = String(earlyHeader);
            headerWrapRef.current.style.transform = `translateY(${16 * (1 - earlyHeader)}px)`;
          }
          if (footerWrapRef.current) {
            footerWrapRef.current.style.opacity = "0";
            footerWrapRef.current.style.transform = "translateY(14px)";
          }

          shuffledOrder.forEach((segIdx, orderIdx) => {
            const seg = textSegmentsRef.current[segIdx];
            if (!seg) return;
            const segStart = orderIdx * 0.065;
            const fade = gsap.utils.mapRange(segStart, segStart + 0.35, 1, 0, p);
            seg.style.opacity = String(Math.max(0, Math.min(1, fade)));
          });

          placeholdersRef.current.forEach((ph) => {
            if (ph) ph.style.opacity = "1";
          });
          flyingTokensRef.current.forEach((tok) => {
            if (tok) tok.style.opacity = "0";
          });
        }
        // Phase 2 (0.25 -> 0.72): Two-stage morph (align to column first, then expand into blade)
        else if (progress < 0.72) {
          const p = (progress - 0.25) / 0.47;

          if (introLayerRef.current) introLayerRef.current.style.opacity = "0";
          if (bgLayerRef.current) bgLayerRef.current.style.opacity = String(Math.max(0, 0.45 * (1 - p * 1.6)));
          if (vitrineLayerRef.current) {
            const vitrineReveal = gsap.utils.mapRange(0.76, 1, 0, 1, p);
            vitrineLayerRef.current.style.opacity = String(Math.max(0, Math.min(1, vitrineReveal)));
          }

          const headerReveal = gsap.utils.mapRange(0, 0.55, 0.35, 1, p);
          const clampedHeader = Math.max(0.35, Math.min(1, headerReveal));
          if (headerWrapRef.current) {
            headerWrapRef.current.style.opacity = String(clampedHeader);
            headerWrapRef.current.style.transform = `translateY(${16 * (1 - clampedHeader)}px)`;
          }
          if (footerWrapRef.current) {
            footerWrapRef.current.style.opacity = "0";
            footerWrapRef.current.style.transform = "translateY(14px)";
          }

          placeholdersRef.current.forEach((ph) => {
            if (ph) ph.style.opacity = "0";
          });

          const moveP = gsap.parseEase("power2.inOut")(Math.max(0, Math.min(1, p / 0.52)));
          const expandP = gsap.parseEase("power3.out")(Math.max(0, Math.min(1, (p - 0.48) / 0.52)));

          flyingTokensRef.current.forEach((tok, idx) => {
            const ph = placeholdersRef.current[idx];
            const target = getTargetCardEl(idx);
            if (!tok || !ph || !target) return;

            const phRect = ph.getBoundingClientRect();
            const targetRect = target.getBoundingClientRect();

            const startX = phRect.left - sectionRect.left;
            const startY = phRect.top - sectionRect.top;
            const startW = phRect.width;
            const startH = phRect.height;

            const endX = targetRect.left - sectionRect.left;
            const endY = targetRect.top - sectionRect.top;
            const endW = targetRect.width;
            const endH = targetRect.height;

            const midW = isMobile ? Math.min(startW, endW * 0.45) : 64;
            const midH = isMobile ? Math.min(startH, endH * 0.45) : 64;
            const midX = endX + (endW - midW) / 2;
            const midY = endY + (endH - midH) / 2;

            const curW =
              p < 0.48
                ? gsap.utils.interpolate(startW, midW, moveP)
                : gsap.utils.interpolate(midW, endW, expandP);
            const curH =
              p < 0.48
                ? gsap.utils.interpolate(startH, midH, moveP)
                : gsap.utils.interpolate(midH, endH, expandP);
            const curX =
              p < 0.48
                ? gsap.utils.interpolate(startX, midX, moveP)
                : gsap.utils.interpolate(midX, endX, expandP);
            const curY =
              p < 0.48
                ? gsap.utils.interpolate(startY, midY, moveP)
                : gsap.utils.interpolate(midY, endY, expandP);
            const curRadius = gsap.utils.interpolate(8, 12, expandP);
            const tokenFadeOut = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;

            tok.style.opacity = String(Math.max(0, Math.min(1, tokenFadeOut)));
            tok.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
            tok.style.width = `${curW}px`;
            tok.style.height = `${curH}px`;
            tok.style.borderRadius = `${curRadius}px`;
          });
        }
        // Phase 3 (0.72 -> 1.0): Final 8-card Expanding Blades Vitrine settled & interactive
        else {
          const p = (progress - 0.72) / 0.28;
          const footerReveal = Math.max(0, Math.min(1, p * 1.6));

          if (introLayerRef.current) introLayerRef.current.style.opacity = "0";
          if (bgLayerRef.current) bgLayerRef.current.style.opacity = "0";
          if (vitrineLayerRef.current) vitrineLayerRef.current.style.opacity = "1";
          if (headerWrapRef.current) {
            headerWrapRef.current.style.opacity = "1";
            headerWrapRef.current.style.transform = "translateY(0px)";
          }
          if (footerWrapRef.current) {
            footerWrapRef.current.style.opacity = String(footerReveal);
            footerWrapRef.current.style.transform = `translateY(${14 * (1 - footerReveal)}px)`;
          }

          flyingTokensRef.current.forEach((tok) => {
            if (tok) tok.style.opacity = "0";
          });
        }
      };

      applyProgress(0);

      ScrollTrigger.create({
        trigger: sectionEl,
        start: "top 64px",
        end: `+=${scrollDistance}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.55,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, [shouldReduceMotion, categories.length]);

  const handleCardSelect = (idx: number, link: string) => {
    if (onNavigate) {
      onNavigate(link);
    } else if (onSelectBlade) {
      onSelectBlade(idx);
    }
  };

  return (
    <section
      ref={heroSectionRef}
      id={id}
      data-purpose="shop-by-category"
      className="relative z-20 w-full min-h-[calc(100dvh-64px)] lg:h-[calc(100dvh-64px)] flex flex-col justify-center py-6 lg:py-4 bg-paper text-ink scroll-mt-24 overflow-hidden"
    >
      {/* Editorial Crossfading Kit Backdrop + Architectural Grid */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        style={{ perspective: "1200px" }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-opacity"
      >
        <div
          ref={bgPerspectiveRef}
          className="w-full h-full overflow-hidden will-change-transform"
        >
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          autoplay={shouldReduceMotion ? false : { delay: 3200, disableOnInteraction: false }}
          loop
          speed={shouldReduceMotion ? 0 : 1200}
          className="w-full h-full"
        >
          {categories.map((cat, i) => (
            <SwiperSlide key={cat.id || i} className="relative w-full h-full overflow-hidden">
              <img
                src={cat.image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover filter saturate-[0.7] contrast-[1.04]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.92) 55%, rgba(255,255,255,0.99) 100%)",
                }}
              />
            </SwiperSlide>
          ))}
        </Swiper>
        </div>
      </div>

      {/* Phase 1 Intro: Kitverse Editorial Copy + 8 Inline Category Thumbnails */}
      <div
        ref={introLayerRef}
        style={{ perspective: "1200px" }}
        className="pointer-events-none relative lg:absolute lg:inset-0 z-20 flex flex-col items-center justify-center px-4 md:px-8 pt-4 pb-8 lg:py-0 will-change-opacity"
      >
        <div
          ref={introPerspectiveRef}
          className="flex flex-col items-center will-change-transform"
        >
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/90 backdrop-blur-sm px-4 py-2 text-[14px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm">
          02 — 8 Match-Grade Silhouettes
        </span>
        <h2 className="max-w-[92vw] md:max-w-[78vw] text-center text-ink text-[clamp(1.35rem,4.2vw,3.85rem)] font-medium tracking-[-0.03em] leading-[1.35] md:leading-[1.24]">
          {KITVERSE_TEXT_SEGMENTS.map((seg, idx) => {
            const cat = categories[idx];
            return (
              <React.Fragment key={cat?.id || idx}>
                <span
                  ref={(el) => {
                    textSegmentsRef.current[idx] = el;
                  }}
                  className="inline will-change-opacity"
                >
                  {seg.text}{" "}
                </span>
                <span
                  ref={(el) => {
                    placeholdersRef.current[idx] = el;
                  }}
                  className="inline-block align-middle mx-1.5 -mt-1 w-9 h-9 md:w-14 md:h-14 rounded-lg overflow-hidden border border-black/15 bg-stone shadow-sm will-change-transform"
                >
                  {cat && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </span>{" "}
                {seg.trailingText && (
                  <span
                    ref={(el) => {
                      if (idx === KITVERSE_TEXT_SEGMENTS.length - 1) {
                        textSegmentsRef.current[KITVERSE_TEXT_SEGMENTS.length] = el;
                      }
                    }}
                    className="inline will-change-opacity"
                  >
                    {seg.trailingText}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </h2>
        <p className="mt-6 text-[14px] font-semibold uppercase tracking-[0.14em] text-ink">
          Explore your matchday silhouette
        </p>
        </div>
      </div>

      {/* Phase 2 Flying Tokens (Morph from inline text thumbnails into the 8 blade cards) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {categories.map((cat, idx) => (
          <div
            key={`fly-${cat.id}`}
            ref={(el) => {
              flyingTokensRef.current[idx] = el;
            }}
            style={{ opacity: 0, left: 0, top: 0 }}
            className="absolute overflow-hidden bg-ink shadow-[0_14px_34px_rgba(0,0,0,0.16)] will-change-transform"
          >
            <img
              src={cat.image}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
          </div>
        ))}
      </div>

      {/* Phase 3 Final Destination: Existing 8-Card Expanding Blades Vitrine */}
      <div className="relative z-10 container">
        <div ref={headerWrapRef} className="will-change-transform">
          {header}
        </div>

        <div ref={vitrineLayerRef} className="will-change-opacity">
          <FocusCards
            cards={categories}
            onNavigate={(link) => handleCardSelect(0, link)}
            cardRefs={gridCardRefs}
          />
        </div>

        <div ref={footerWrapRef} className="will-change-transform">
          {footer}
        </div>
      </div>
    </section>
  );
};

export default HomeHeroLandingScrollAnimation;
