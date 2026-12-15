import React from 'react';
import { money } from '../../format.js';
import ProductImage from '../ProductImage.jsx';
import { sizes } from '../../../../shared/catalog.js';
import { stockFor } from '../../../../shared/inventory.js';

export function ProductCard({ p, onOpen, pIdx = 0 }) {
  const availableSizes = sizes.filter((s) => stockFor(p, s) > 0);
  const isSoldOut = availableSizes.length === 0;
  const hasAltImage = p.images && p.images.length > 1;
  const badgeText = p.tag || null;
  const sizeLabel = isSoldOut
    ? 'Sold out'
    : availableSizes.length === 1
      ? `Size ${availableSizes[0]}`
      : `Sizes ${availableSizes[0]}–${availableSizes[availableSizes.length - 1]}`;

  const openProduct = () => onOpen(p);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openProduct}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openProduct();
        }
      }}
      style={{ '--i': pIdx % 8 }}
      aria-label={`View ${p.name}`}
      className="mrw-shop-card group relative flex h-full min-w-0 cursor-pointer flex-col gap-3 text-[#0a0a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0a]"
    >
      {/* Clean pure-white studio stage (eliminates grey background on transparent PNGs) */}
      <div className="relative aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[14px] border border-black/[0.08] bg-white transition-all duration-300 group-hover:border-black/[0.18] group-hover:shadow-[0_12px_28px_-14px_rgba(10,10,10,0.16)]">
        <ProductImage
          src={p.image || (p.images && p.images[0]?.url)}
          alt={p.name}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hasAltImage ? 'group-hover:opacity-0 group-hover:scale-[1.04]' : 'group-hover:scale-[1.04]'
          }`}
        />
        {hasAltImage && (
          <img
            src={p.images[1].url}
            alt={`Alternate view of ${p.name}`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {badgeText && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-[#0e0e0e] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-white">
            {badgeText}
          </span>
        )}
        {isSoldOut && (
          <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-[#e83a00] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.06em] text-white">
            Sold out
          </span>
        )}
        <span className="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#0a0a0a] opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
          Inspect ↗
        </span>
      </div>

      {/* Morrow Editorial Product Info */}
      <div className="flex flex-1 flex-col gap-1 px-0.5">
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="font-display line-clamp-2 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#0a0a0a]">
            {p.name}
          </h3>
          <span className="shrink-0 font-sans text-[13px] font-semibold tabular-nums text-[#0a0a0a]">
            {money(p.price)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#6e6e6e]">
          <p className="line-clamp-1">
            {p.team || 'Archive'} · {p.quality || p.productType || 'Jersey'}
          </p>
          <span className="shrink-0 tabular-nums">{sizeLabel}</span>
        </div>
      </div>
    </article>
  );
}
