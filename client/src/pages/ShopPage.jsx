import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';
import { ProductCard } from '../components/shop/ProductCard.jsx';
import { ShopPagination } from '../components/shop/ShopPagination.jsx';
import { addItem } from '../../../shared/inventory.js';
import { sizes } from '../../../shared/catalog.js';
import useBag from '../useBag.js';
import { gsap, useGSAP, EASE_OUT_EXPO } from '../lib/gsap.js';
import useReducedMotion from '../hooks/useReducedMotion.js';

const productTypes = ['jersey', 'shorts', 'track-pants', 'collar-tshirt'];
const DEFAULT_PAGE_SIZE = 16;
const PAGE_SIZE_OPTIONS = [16, 32, 48];
const typeLabels = {
  jersey: 'Jerseys',
  shorts: 'Match Shorts',
  'track-pants': 'Track Pants',
  'collar-tshirt': 'Collar Tees',
};

function resolveProductType(product) {
  if (product.productType && productTypes.includes(product.productType)) {
    return product.productType;
  }
  const nameLower = product.name?.toLowerCase() || '';
  const slugLower = product.slug?.toLowerCase() || '';
  const qualLower = product.quality?.toLowerCase() || '';

  if (nameLower.includes('pant') || nameLower.includes('track') || slugLower.includes('pant') || slugLower.includes('track')) {
    return 'track-pants';
  }
  if (nameLower.includes('polo') || nameLower.includes('collar') || slugLower.includes('polo')) {
    return 'collar-tshirt';
  }
  if (nameLower.includes('short') || slugLower.includes('short') || qualLower.includes('shorts')) {
    return 'shorts';
  }
  return 'jersey';
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 1023px)').matches);

  const category = ['club', 'national'].includes(searchParams.get('category'))
    ? searchParams.get('category')
    : 'all';
  const productType = productTypes.includes(searchParams.get('type'))
    ? searchParams.get('type')
    : 'all';
  const season = searchParams.get('season') || '';
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const requestedPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const rawPerPage = Number.parseInt(searchParams.get('perPage') || String(DEFAULT_PAGE_SIZE), 10);
  const pageSize = PAGE_SIZE_OPTIONS.includes(rawPerPage) ? rawPerPage : DEFAULT_PAGE_SIZE;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const [query, setQuery] = useState(searchParams.get('search') || searchParams.get('q') || '');
  const [team, setTeam] = useState(searchParams.get('team') || 'all');
  const [quality, setQuality] = useState(searchParams.get('quality') || 'all');
  const [size, setSize] = useState(searchParams.get('size') || 'all');
  const [retroOnly, setRetroOnly] = useState(searchParams.get('retro') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterDialog = useRef(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [notice, setNotice] = useState('');
  const { cart, setCart, restore, storageWarning } = useBag();

  useEffect(() => {
    setQuery(searchParams.get('search') || searchParams.get('q') || '');
    setSort(searchParams.get('sort') || 'featured');
    setTeam(searchParams.get('team') || 'all');
    setQuality(searchParams.get('quality') || 'all');
    setSize(searchParams.get('size') || 'all');
    setRetroOnly(searchParams.get('retro') === 'true');
  }, [searchParams]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const updateViewport = () => {
      const mobile = window.matchMedia('(max-width: 1023px)').matches;
      setIsMobile(mobile);
      if (!mobile) setMobileFiltersOpen(false);
    };
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    if (!mobileFiltersOpen || !isMobile) return;
    const dialog = filterDialog.current;
    if (!dialog) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [mobileFiltersOpen, isMobile]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch('/api/products', { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'The archive could not be loaded.');
        if (!Array.isArray(data.products)) throw new Error('The archive returned an invalid catalogue.');
        setProducts(data.products);
        setDemo(Boolean(data.demo));
        restore(data.products);
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') setError(fetchError.message || 'Could not connect to the archive.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retryKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const updateParam = (key, value) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (key === 'search') next.delete('q');
        if (key !== 'page') next.delete('page');
        if (value === 'all' || value === '' || value === 'false') next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: key === 'search' }
    );
  };

  const handlePageChange = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (clamped <= 1) next.delete('page');
      else next.set('page', String(clamped));
      return next;
    });
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handlePageSizeChange = (nextSize) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete('page');
      if (nextSize === DEFAULT_PAGE_SIZE) next.delete('perPage');
      else next.set('perPage', String(nextSize));
      return next;
    });
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const teamMap = new Map();
  products.forEach((product) => {
    const value = product.team?.trim();
    if (!value) return;
    const key = value.toLowerCase();
    if (!teamMap.has(key) || value !== value.toLowerCase()) teamMap.set(key, value);
  });
  if (team !== 'all' && !teamMap.has(team.toLowerCase())) teamMap.set(team.toLowerCase(), team);
  const teams = [...teamMap.values()].sort((a, b) => a.localeCompare(b));
  const qualities = [...new Set(products.map((product) => product.quality).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );

  const baseFiltered = products.filter((product) => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery =
      !normalizedQuery ||
      [product.name, product.team, product.quality, product.season].some((value) =>
        value?.toLowerCase().includes(normalizedQuery)
      );
    const targetQual = quality?.trim().toLowerCase();
    const prodQual = product.quality?.trim().toLowerCase() || '';
    const matchesQuality =
      quality === 'all' ||
      product.quality === quality ||
      prodQual === targetQual ||
      (targetQual === 'player' && prodQual.includes('player')) ||
      (targetQual === 'master' && prodQual.includes('master')) ||
      (targetQual === 'fan' && (prodQual.includes('fan') || prodQual.includes('embroidery'))) ||
      ((targetQual === 'sets' || targetQual.includes('first copy')) && prodQual.includes('first copy'));

    return (
      matchesQuery &&
      (category === 'all' || product.category === category) &&
      (team === 'all' || product.team?.toLowerCase() === team.toLowerCase()) &&
      matchesQuality &&
      (size === 'all' || product.stock?.[size] > 0) &&
      (!retroOnly || product.retro) &&
      (!season || (product.season || product.name || '').includes(season))
    );
  });

  const typeCounts = Object.fromEntries(
    productTypes.map((typeName) => [
      typeName,
      baseFiltered.filter((p) => resolveProductType(p) === typeName).length,
    ])
  );

  const filteredProducts =
    productType === 'all'
      ? baseFiltered
      : baseFiltered.filter((p) => resolveProductType(p) === productType);

  const sortedProducts = filteredProducts.slice().sort((a, b) => {
    if (sort === 'price-low') return a.price - b.price;
    if (sort === 'price-high') return b.price - a.price;
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'newest') return (b.season || '').localeCompare(a.season || '');
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name);
  });

  const orderedProducts = sortedProducts;

  const totalPages = Math.max(1, Math.ceil(orderedProducts.length / pageSize));
  const safePage = Math.min(requestedPage, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const paginatedProducts = orderedProducts.slice(pageStart, pageStart + pageSize);

  const activeFilterCount = [
    category !== 'all',
    productType !== 'all',
    team !== 'all',
    quality !== 'all',
    size !== 'all',
    retroOnly,
    Boolean(season),
    Boolean(query.trim()),
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
    setQuery('');
    setTeam('all');
    setQuality('all');
    setSize('all');
    setRetroOnly(false);
    setSort('featured');
    setMobileFiltersOpen(false);
  };

  const handleAdd = (product, chosenSize, quantity = 1) => {
    setCart(addItem(cart, product, chosenSize, quantity));
    setSelectedProduct(null);
    setNotice(`${product.name} · size ${chosenSize}${quantity > 1 ? ` × ${quantity}` : ''} added to bag`);
  };

  useGSAP(
    () => {
      if (reducedMotion || !pageRef.current) return;

      gsap.from('.mrw-shop-masthead > *', {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: EASE_OUT_EXPO,
        force3D: true,
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('.mrw-shop-card').forEach((card) => {
        gsap.fromTo(
          card,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: card,
              start: 'top 95%',
              end: 'top 72%',
              scrub: 0.4,
            },
          }
        );
      });
    },
    { scope: pageRef, dependencies: [reducedMotion, loading, sortedProducts.length, safePage, pageSize], revertOnUpdate: true }
  );

  const categorySections =
    productType === 'all'
      ? productTypes
          .map((t) => ({
            type: t,
            label: typeLabels[t],
            items: paginatedProducts.filter((p) => resolveProductType(p) === t),
          }))
          .filter((sec) => sec.items.length > 0)
      : [
          {
            type: productType,
            label: typeLabels[productType],
            items: paginatedProducts,
          },
        ];

  const sidebarContent = (
    <div className="flex flex-col gap-5">
      {/* Search */}
      <div className="relative">
        <input
          aria-label="Search the archive"
          type="search"
          value={query}
          onChange={(e) => updateParam('search', e.target.value)}
          placeholder="Search kits, clubs..."
          className="w-full h-10 max-md:min-h-[44px] pl-3.5 pr-8 rounded-xl bg-white border border-black/[0.1] text-[13px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#6e6e6e] focus:border-[#0a0a0a] focus:outline-none transition-colors"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => updateParam('search', '')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6e6e6e] hover:text-[#0a0a0a] text-base cursor-pointer"
          >
            ×
          </button>
        )}
      </div>

      {/* Item Categories (SaaS Vertical Nav) */}
      <div className="flex flex-col gap-1" role="group" aria-label="Item categories">
        <span className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium px-2 mb-1">
          Item Category
        </span>
        <button
          type="button"
          aria-pressed={productType === 'all'}
          onClick={() => updateParam('type', 'all')}
          className={`w-full px-3 py-2 rounded-xl text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
            productType === 'all'
              ? 'bg-[#0e0e0e] text-white'
              : 'text-[#0a0a0a] hover:bg-black/[0.04]'
          }`}
        >
          <span className="flex items-center gap-2">
            {productType === 'all' && <span className="w-1.5 h-1.5 rounded-full bg-[#e83a00]" />}
            <span>All Items</span>
          </span>
          <span className={`text-[11.5px] tabular-nums ${productType === 'all' ? 'text-white/65' : 'text-[#6e6e6e]'}`}>
            {baseFiltered.length}
          </span>
        </button>
        {productTypes.filter((typeKey) => (typeCounts[typeKey] || 0) > 0).map((typeKey) => {
          const active = productType === typeKey;
          return (
            <button
              key={typeKey}
              type="button"
              aria-pressed={active}
              onClick={() => updateParam('type', typeKey)}
              className={`w-full px-3 py-2 rounded-xl text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer ${
                active ? 'bg-[#0e0e0e] text-white' : 'text-[#0a0a0a] hover:bg-black/[0.04]'
              }`}
            >
              <span className="flex items-center gap-2">
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#e83a00]" />}
                <span>{typeLabels[typeKey]}</span>
              </span>
              <span className={`text-[11.5px] tabular-nums ${active ? 'text-white/65' : 'text-[#6e6e6e]'}`}>
                {typeCounts[typeKey] || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Team Type */}
      <div className="flex flex-col gap-2 pt-4 border-t border-black/[0.08]" role="group" aria-label="Team category">
        <span className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium px-1">
          Team Type
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/[0.04]">
          {['all', 'club', 'national'].map((val) => (
            <button
              key={val}
              type="button"
              aria-pressed={category === val}
              onClick={() => updateParam('category', val)}
              className={`h-8 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                category === val
                  ? 'bg-white text-[#0a0a0a] shadow-sm'
                  : 'text-[#6e6e6e] hover:text-[#0a0a0a]'
              }`}
            >
              {val === 'all' ? 'All' : val === 'club' ? 'Clubs' : 'National'}
            </button>
          ))}
        </div>
      </div>

      {/* Attributes */}
      <div className="flex flex-col gap-3 pt-4 border-t border-black/[0.08]">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium px-1">
            Club / Nation
          </span>
          <select
            value={team}
            onChange={(e) => updateParam('team', e.target.value)}
            aria-label="Filter by team"
            className="h-9 px-3 rounded-xl bg-white border border-black/[0.1] text-[13px] text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none cursor-pointer"
          >
            <option value="all">All Teams</option>
            {teams.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1.5 min-w-0">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium px-1">
              Quality
            </span>
            <select
              value={quality}
              onChange={(e) => updateParam('quality', e.target.value)}
              aria-label="Filter by quality"
              className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.1] text-[12.5px] text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none cursor-pointer w-full"
            >
              <option value="all">All</option>
              {qualities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 min-w-0">
            <span className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium px-1">Size</span>
            <select
              value={size}
              onChange={(e) => updateParam('size', e.target.value)}
              aria-label="Filter by available size"
              className="h-9 px-2.5 rounded-xl bg-white border border-black/[0.1] text-[12.5px] text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none cursor-pointer w-full"
            >
              <option value="all">Any</option>
              {sizes.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-black/[0.1] cursor-pointer hover:border-black/[0.25] transition-colors">
          <span className="text-[12.5px] font-medium text-[#0a0a0a]">Retro Archive Only</span>
          <span className="relative inline-flex items-center">
            <input
              type="checkbox"
              checked={retroOnly}
              onChange={(e) => updateParam('retro', String(e.target.checked))}
              className="sr-only peer"
            />
            <span className="w-8 h-4.5 rounded-full bg-black/15 peer-checked:bg-[#e83a00] transition-colors after:content-[''] after:block after:w-3.5 after:h-3.5 after:rounded-full after:bg-white after:shadow-sm after:translate-x-0.5 after:translate-y-0.5 peer-checked:after:translate-x-4 after:transition-transform" />
          </span>
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full h-10 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[12px] font-medium transition-colors cursor-pointer"
        >
          Reset Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div ref={pageRef} className="mrw-page min-h-screen flex flex-col bg-[#fffffb] text-[#0a0a0a] selection:bg-[#0e0e0e] selection:text-white">
      <Navbar />

      {notice && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#0e0e0e] text-white px-6 py-3.5 rounded-full shadow-lg flex items-center gap-2.5 text-[13px] font-medium"
        >
          <span>✓</span>
          <span>{notice}</span>
        </div>
      )}

      {/* SaaS Workspace Container */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* LEFT SIDEBAR (Desktop, Non-Sticky SaaS Card) */}
          <aside
            aria-label="Catalogue filters"
            className="hidden lg:block w-[272px] shrink-0 rounded-[18px] border border-black/[0.08] bg-[#fafafa] p-5"
          >
            <div className="mb-4 pb-3 border-b border-black/[0.08] flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-[0.08em] text-[#6e6e6e] font-medium block">
                  Workspace
                </span>
                <span className="font-display text-[16px] font-semibold text-[#0a0a0a]">Filter &amp; Surf</span>
              </div>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#0e0e0e] px-2 text-[11px] font-medium text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {sidebarContent}
          </aside>

          {/* MOBILE FILTER DRAWER */}
          {isMobile && (
            <dialog
              ref={filterDialog}
              className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-[#fafafa] text-[#0a0a0a] z-50 p-6 overflow-y-auto"
              aria-label="Catalogue filters"
              onCancel={(event) => {
                event.preventDefault();
                setMobileFiltersOpen(false);
              }}
            >
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-black/[0.08]">
                <span className="font-display text-[18px] font-semibold text-[#0a0a0a]">Filter Archive</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="h-9 px-5 rounded-full bg-[#0e0e0e] text-white text-[12px] font-medium cursor-pointer"
                >
                  Done ({sortedProducts.length})
                </button>
              </div>
              {sidebarContent}
            </dialog>
          )}

          {/* RIGHT MAIN CATALOGUE */}
          <main className="flex-1 min-w-0 w-full flex flex-col gap-6">
            {/* SaaS Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-black/[0.08] bg-white px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {isMobile && (
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="inline-flex h-9 max-md:min-h-[44px] items-center justify-center rounded-full bg-[#0e0e0e] px-5 text-[12px] font-medium text-white transition-colors hover:bg-[#e83a00] cursor-pointer"
                  >
                    Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                  </button>
                )}
                <span className="hidden sm:inline text-[12.5px] font-medium text-[#6e6e6e]">
                  {orderedProducts.length === 0 ? (
                    <>
                      Showing <strong className="text-[#0a0a0a] tabular-nums">0</strong> results
                    </>
                  ) : (
                    <>
                      Showing{' '}
                      <strong className="text-[#0a0a0a] tabular-nums">
                        {pageStart + 1}–{Math.min(orderedProducts.length, pageStart + paginatedProducts.length)}
                      </strong>{' '}
                      of <strong className="text-[#0a0a0a] tabular-nums">{orderedProducts.length}</strong>{' '}
                      {orderedProducts.length === 1 ? 'result' : 'results'}
                    </>
                  )}
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex h-8 items-center justify-center rounded-full border border-black/[0.1] bg-[#fafafa] px-3.5 text-[12px] font-medium text-[#0a0a0a] transition-colors hover:bg-black/[0.06] cursor-pointer"
                  >
                    Clear filters ({activeFilterCount})
                  </button>
                )}
              </div>

              <label className="flex h-9 max-md:min-h-[44px] items-center gap-2 rounded-full border border-black/[0.1] bg-[#fafafa] px-4">
                <span className="text-[11px] uppercase tracking-[0.06em] text-[#6e6e6e]">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  aria-label="Sort products"
                  className="cursor-pointer bg-transparent text-[12.5px] max-md:text-[16px] font-medium text-[#0a0a0a] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Season</option>
                  <option value="price-low">Price: Low → High</option>
                  <option value="price-high">Price: High → Low</option>
                  <option value="name">Name: A → Z</option>
                </select>
              </label>
            </div>

          {storageWarning && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[13px] text-amber-900" role="status">
              {storageWarning}
            </p>
          )}

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3" role="status">
              <div className="w-7 h-7 rounded-full border-2 border-ink border-t-transparent animate-spin" />
              <p className="text-[14px] text-ink-muted">Syncing archive…</p>
            </div>
          ) : error ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4 text-center" role="alert">
              <p className="text-[16px] font-semibold text-ink">{error}</p>
              <button
                type="button"
                onClick={() => setRetryKey((v) => v + 1)}
                className="px-6 py-2.5 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Retry Connection ↗
              </button>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-stone p-8 py-24 flex flex-col items-center justify-center gap-4 text-center">
              <p className="font-display text-[20px] font-semibold text-ink">No matches in this edition</p>
              <p className="text-[13px] text-ink-muted">Try adjusting or clearing your active filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-bone transition-colors hover:bg-ink/85 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {productType === 'all' ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 xl:grid-cols-4">
                  {paginatedProducts.map((product, idx) => (
                    <ProductCard key={product.slug} p={product} pIdx={idx} onOpen={setSelectedProduct} />
                  ))}
                </div>
              ) : (
                categorySections.map((section, sIdx) => (
                  <section key={section.type} aria-label={section.label} className="flex flex-col gap-5">
                    <div className="flex items-end justify-between gap-4 border-b border-black/[0.08] pb-3">
                      <div>
                        <span className="mb-1 block text-[11px] font-medium uppercase tracking-[0.06em] text-[#6e6e6e]">
                          {String(sIdx + 1).padStart(2, '0')} — Category
                        </span>
                        <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-[#0a0a0a] sm:text-[34px]">
                          {section.label}
                        </h2>
                      </div>
                      <span className="text-[12px] tabular-nums text-[#6e6e6e]">
                        {section.items.length} {section.items.length === 1 ? 'piece' : 'pieces'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 xl:grid-cols-4">
                      {section.items.map((product, idx) => (
                        <ProductCard key={product.slug} p={product} pIdx={idx} onOpen={setSelectedProduct} />
                      ))}
                    </div>
                  </section>
                ))
              )}

              <ShopPagination
                page={safePage}
                totalItems={orderedProducts.length}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
              />
            </div>
          )}
        </main>
        </div>
      </div>

      <Footer />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          products={products}
          onSelectRelated={setSelectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={handleAdd}
          demo={demo}
          cart={cart}
        />
      )}
    </div>
  );
}
