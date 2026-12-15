"use client";

import React, { memo, useRef } from "react";
import { cn } from "@/lib/utils";
import { gsap, useGSAP } from "@/lib/gsap.js";
import useReducedMotion from "@/hooks/useReducedMotion.js";

export type Logo = {
  id?: string;
  src?: string;
  alt: string;
  icon?: React.ReactNode;
  label?: string;
  width?: number;
  height?: number;
  onClick?: () => void;
};

type InfiniteSliderProps = {
  children: React.ReactNode;
  gap?: number;
  duration?: number;
  durationOnHover?: number;
  direction?: "horizontal" | "vertical";
  reverse?: boolean;
  className?: string;
};

const InfiniteSlider = memo(function InfiniteSlider({
  children,
  gap = 42,
  duration = 80,
  durationOnHover = 25,
  direction = "horizontal",
  reverse = false,
  className,
}: InfiniteSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || reducedMotion) return;

      const isHorizontal = direction === "horizontal";
      const fromProp = isHorizontal
        ? { xPercent: reverse ? -50 : 0 }
        : { yPercent: reverse ? -50 : 0 };
      const toProp = isHorizontal
        ? { xPercent: reverse ? 0 : -50 }
        : { yPercent: reverse ? 0 : -50 };

      tweenRef.current = gsap.fromTo(track, fromProp, {
        ...toProp,
        duration,
        ease: "none",
        repeat: -1,
      });

      return () => {
        tweenRef.current?.kill();
        tweenRef.current = null;
      };
    },
    { scope: trackRef, dependencies: [duration, direction, reverse, reducedMotion] }
  );

  const handleMouseEnter = () => {
    if (!tweenRef.current || !durationOnHover || reducedMotion) return;
    gsap.to(tweenRef.current, {
      timeScale: duration / durationOnHover,
      duration: 0.35,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    if (!tweenRef.current || !durationOnHover || reducedMotion) return;
    gsap.to(tweenRef.current, {
      timeScale: 1,
      duration: 0.35,
      ease: "power2.out",
    });
  };

  return (
    <div
      className={cn("overflow-hidden", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform"
        style={{
          gap: `${gap}px`,
          flexDirection: direction === "horizontal" ? "row" : "column",
        }}
      >
        <div className="flex shrink-0 items-center" style={{ gap: `${gap}px` }}>
          {children}
        </div>
        <div className="flex shrink-0 items-center" style={{ gap: `${gap}px` }} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
});

const LogoItem = memo(function LogoItem({ logo }: { logo: Logo }) {
  const content = (
    <span className="inline-flex items-center gap-2.5 text-[#0c0c0c] select-none">
      {logo.icon ? (
        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center [&>svg]:h-full [&>svg]:w-full">
          {logo.icon}
        </span>
      ) : logo.src ? (
        <img
          alt={logo.alt}
          src={logo.src}
          width={logo.width ?? "auto"}
          height={logo.height ?? "auto"}
          loading="lazy"
          className="pointer-events-none h-5 w-auto select-none brightness-0 md:h-6"
        />
      ) : null}
      {logo.label ? (
        <span className="font-display text-[15px] font-semibold tracking-[-0.01em] uppercase whitespace-nowrap">
          {logo.label}
        </span>
      ) : null}
    </span>
  );

  if (logo.onClick) {
    return (
      <button
        type="button"
        onClick={logo.onClick}
        aria-label={logo.alt}
        className="inline-flex items-center bg-transparent border-0 p-0 cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
      >
        {content}
      </button>
    );
  }

  return content;
});

export const LogoMarquee = memo(function LogoMarquee({
  logos,
  className,
}: {
  logos: Logo[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-7xl mx-auto overflow-hidden py-6",
        className
      )}
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 25%, black 75%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 25%, black 75%, transparent)",
      }}
    >
      <InfiniteSlider gap={48} reverse duration={40} durationOnHover={18}>
        {logos.map((logo, i) => (
          <LogoItem key={`${logo.id ?? logo.alt}-${i}`} logo={logo} />
        ))}
      </InfiniteSlider>
    </div>
  );
});

LogoMarquee.displayName = "LogoMarquee";
export default LogoMarquee;
