import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { money } from '../format.js';
import AdminPagination from '../components/admin/AdminPagination.jsx';

const QUALITIES = ['Embroidery', 'First copy + shorts', 'Master copy', 'Player version'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const PRODUCT_TYPE_CONFIG = {
  jersey: {
    label: 'Jersey',
    nameLabel: 'Jersey Name *',
    namePlaceholder: 'e.g. Como 1907 24/25 Home Jersey',
    slugPlaceholder: 'e.g. como-home-24-25',
    teamPlaceholder: 'e.g. Como',
    tagLabel: 'Kit Tag',
    tagPlaceholder: 'e.g. HOME 24/25',
    seasonLabel: 'Season',
    seasonPlaceholder: 'e.g. 24/25',
    defaultPrice: 1299,
    defaultQuality: 'Player version',
    showRetro: true,
    photoLabels: ['Front View', 'Back View', 'Detail (Crest/Weave)'],
  },
  shorts: {
    label: 'Shorts',
    nameLabel: 'Shorts Name *',
    namePlaceholder: 'e.g. Como 1907 Match Shorts',
    slugPlaceholder: 'e.g. como-match-shorts',
    teamPlaceholder: 'e.g. Como',
    tagLabel: 'Edition / Cut Tag',
    tagPlaceholder: 'e.g. MATCH SHORTS',
    seasonLabel: 'Season',
    seasonPlaceholder: 'e.g. 24/25',
    defaultPrice: 699,
    defaultQuality: 'First copy + shorts',
    showRetro: false,
    photoLabels: ['Front View', 'Side / Waistband', 'Detail (Crest/Hem)'],
  },
  'track-pants': {
    label: 'Track Pants',
    nameLabel: 'Track Pants Name *',
    namePlaceholder: 'e.g. Como 1907 Training Track Pants',
    slugPlaceholder: 'e.g. como-training-track-pants',
    teamPlaceholder: 'e.g. Como',
    tagLabel: 'Fit / Series Tag',
    tagPlaceholder: 'e.g. SLIM TAPERED',
    seasonLabel: 'Season',
    seasonPlaceholder: 'e.g. 24/25',
    defaultPrice: 1199,
    defaultQuality: 'Player version',
    showRetro: false,
    photoLabels: ['Full Length', 'Ankle Zip / Pocket', 'Detail (Crest/Fabric)'],
  },
  'collar-tshirt': {
    label: 'Collar Tee',
    nameLabel: 'Collar Tee Name *',
    namePlaceholder: 'e.g. AC Milan Retro Collar Polo',
    slugPlaceholder: 'e.g. ac-milan-retro-collar-polo',
    teamPlaceholder: 'e.g. AC Milan',
    tagLabel: 'Collar / Edition Tag',
    tagPlaceholder: 'e.g. PIQUÉ COLLAR',
    seasonLabel: 'Season / Era',
    seasonPlaceholder: 'e.g. 90s ARCHIVE',
    defaultPrice: 1099,
    defaultQuality: 'Master copy',
    showRetro: true,
    photoLabels: ['Front View', 'Back View', 'Detail (Collar/Crest)'],
  },
};

const inputClass =
  'w-full h-11 px-3.5 rounded-xl bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none';
const labelClass = 'text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold';

export default function AdminProducts() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    const q = searchParams.get('search');
    if (q) setSearchTerm(q);
  }, [searchParams]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, typeFilter, categoryFilter, qualityFilter, statusFilter, sortBy]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products
      .filter((p) => {
        const matchesSearch =
          !q ||
          (p.name || '').toLowerCase().includes(q) ||
          (p.slug || '').toLowerCase().includes(q) ||
          (p.team || '').toLowerCase().includes(q);
        const matchesType = typeFilter === 'all' || (p.productType || 'jersey') === typeFilter;
        const matchesCategory = categoryFilter === 'all' || (p.category || 'club') === categoryFilter;
        const matchesQuality = qualityFilter === 'all' || p.quality === qualityFilter;
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'published' && p.published !== false) ||
          (statusFilter === 'archived' && p.published === false) ||
          (statusFilter === 'featured' && Boolean(p.featured));
        return matchesSearch && matchesType && matchesCategory && matchesQuality && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
        if (sortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '');
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        const stockA = Object.values(a.stock || {}).reduce((s, v) => s + Number(v || 0), 0);
        const stockB = Object.values(b.stock || {}).reduce((s, v) => s + Number(v || 0), 0);
        if (sortBy === 'stock-asc') return stockA - stockB;
        if (sortBy === 'stock-desc') return stockB - stockA;
        return 0;
      });
  }, [products, searchTerm, typeFilter, categoryFilter, qualityFilter, statusFilter, sortBy]);

  const pagedProducts = useMemo(
    () => filteredProducts.slice((page - 1) * pageSize, page * pageSize),
    [filteredProducts, page]
  );

  async function loadProducts() {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/products');
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Could not load products.');
      setProducts(data.products || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleEdit(product) {
    const type = product?.productType && PRODUCT_TYPE_CONFIG[product.productType] ? product.productType : 'jersey';
    const typeCfg = PRODUCT_TYPE_CONFIG[type];
    const images =
      product?.images?.length === 3
        ? product.images
        : [
            { url: product?.images?.[0]?.url || product?.image || '', label: typeCfg.photoLabels[0] },
            { url: product?.images?.[1]?.url || '', label: typeCfg.photoLabels[1] },
            { url: product?.images?.[2]?.url || '', label: typeCfg.photoLabels[2] },
          ];

    setEditing(
      product
        ? { ...product, productType: type, originalSlug: product.slug, price: product.price / 100, images }
        : {
            productType: 'jersey',
            name: '',
            slug: '',
            team: '',
            tag: '',
            category: 'club',
            quality: typeCfg.defaultQuality,
            price: typeCfg.defaultPrice,
            image: '',
            images,
            season: '24/25',
            featured: false,
            published: true,
            retro: false,
            stock: { S: 5, M: 5, L: 5, XL: 5, XXL: 2 },
          }
    );
    setError('');
  }

  function handleTypeChange(nextType) {
    const cfg = PRODUCT_TYPE_CONFIG[nextType] || PRODUCT_TYPE_CONFIG.jersey;
    const isNew = !editing._id;
    setEditing((prev) => ({
      ...prev,
      productType: nextType,
      quality: isNew ? cfg.defaultQuality : prev.quality,
      price: isNew ? cfg.defaultPrice : prev.price,
      retro: cfg.showRetro ? prev.retro : false,
      images: (prev.images || []).map((img, idx) => ({
        ...img,
        label: cfg.photoLabels[idx] || img.label,
      })),
    }));
  }

  async function handleArchive(product) {
    if(!window.confirm(product.published===false?'Restore this product to the store?':'Archive this product? It will be removed from the storefront.')) return;
    try {
      if(product.published===false) {
        const res=await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`,{
          method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({published:true})
        });
        const data=await res.json();
        if(!res.ok) throw new Error(data.error||'Unable to restore product');
      } else {
        const res=await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`,{method:'DELETE'});
        const data=await res.json();
        if(!res.ok) throw new Error(data.error||'Unable to archive product');
      }
      await loadProducts();
    } catch(err){setError(err.message);}
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');

    const validImages = editing.images.filter((img) => img.url && img.url.trim() !== '');
    const { originalSlug, ...rest } = editing;
    const payload = {
      ...rest,
      price: Math.round(Number(editing.price) * 100),
      image: validImages[0]?.url || '',
      images: validImages,
    };

    if (payload.category === '') delete payload.category;
    if (payload.quality === '') delete payload.quality;
    if (payload.team === '') delete payload.team;

    const isNew = !products.find((p) => p._id === editing._id);
    const url = isNew ? '/api/admin/products' : `/api/admin/products/${encodeURIComponent(originalSlug || editing.slug)}`;
    const method = isNew ? 'POST' : 'PUT';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');

      setEditing(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  }

  if (editing) {
    const typeCfg = PRODUCT_TYPE_CONFIG[editing.productType] || PRODUCT_TYPE_CONFIG.jersey;
    return (
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between pb-5 border-b border-ink/10">
          <div>
            <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
              Catalogue Manager · {typeCfg.label}
            </span>
            <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
              {editing._id ? `Edit: ${editing.name}` : `Add New ${typeCfg.label}`}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="h-10 px-5 rounded-[54px] border border-ink/20 bg-paper text-[12px] font-semibold uppercase tracking-[0.06em] text-ink hover:bg-stone transition-colors cursor-pointer"
          >
            ← Back to List
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200">{error}</div>
        )}

        <form onSubmit={handleSave} className="rounded-2xl bg-paper border border-ink/10 p-6 sm:p-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Main Product Type *</span>
              <select
                value={editing.productType || 'jersey'}
                onChange={(e) => handleTypeChange(e.target.value)}
                className={inputClass}
              >
                {Object.entries(PRODUCT_TYPE_CONFIG).map(([value, cfg]) => (
                  <option key={value} value={value}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>{typeCfg.nameLabel}</span>
              <input
                required
                type="text"
                placeholder={typeCfg.namePlaceholder}
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Slug / Identifier *</span>
              <input
                required
                type="text"
                placeholder={typeCfg.slugPlaceholder}
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Club / Team *</span>
              <input
                required
                type="text"
                placeholder={typeCfg.teamPlaceholder}
                value={editing.team}
                onChange={(e) => setEditing({ ...editing, team: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Category</span>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className={inputClass}
              >
                <option value="club">Club Team</option>
                <option value="national">National Team</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Quality Grade</span>
              <select
                value={editing.quality}
                onChange={(e) => setEditing({ ...editing, quality: e.target.value })}
                className={inputClass}
              >
                {QUALITIES.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Price (INR ₹) *</span>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Cost price (INR ₹)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={editing.costPrice===undefined||editing.costPrice===null?'':(editing.costPrice/100)}
                onChange={(e)=>setEditing({...editing,costPrice:e.target.value===''?undefined:Math.round(Number(e.target.value)*100)})}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>{typeCfg.seasonLabel}</span>
              <input
                type="text"
                placeholder={typeCfg.seasonPlaceholder}
                value={editing.season || ''}
                onChange={(e) => setEditing({ ...editing, season: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>{typeCfg.tagLabel}</span>
              <input
                type="text"
                placeholder={typeCfg.tagPlaceholder}
                value={editing.tag || ''}
                onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6">
              {typeCfg.showRetro && (
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(editing.retro)}
                  onChange={(e) => setEditing({ ...editing, retro: e.target.checked })}
                  className="w-4 h-4 accent-ink"
                />
                <span className="text-[12px] font-semibold uppercase text-ink">Retro</span>
              </label>
              )}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(editing.featured)}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="w-4 h-4 accent-ink"
                />
                <span className="text-[12px] font-semibold uppercase text-ink">Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editing.published !== false}
                  onChange={(e)=>setEditing({...editing,published:e.target.checked})}
                  className="w-4 h-4 accent-ink"
                />
                <span className="text-[12px] font-semibold uppercase text-ink">Published</span>
              </label>
          </div>

          <div className="p-5 rounded-2xl bg-stone border border-ink/[0.08] flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              {typeCfg.label} Photography (URLs or Relative Paths)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {editing.images.map((img, idx) => (
                <label key={idx} className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                    {typeCfg.photoLabels[idx] || img.label}
                  </span>
                  <input
                    type="text"
                    placeholder={`Image ${idx + 1} path`}
                    value={img.url}
                    onChange={(e) => {
                      const newImgs = [...editing.images];
                      newImgs[idx].url = e.target.value;
                      setEditing({ ...editing, images: newImgs });
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-paper border border-ink/15 text-[12px] focus:border-ink focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
          {editing._id && (
            <div className="p-4 rounded-lg border border-border bg-white text-[12px] text-ink-muted">
              Stock is protected from direct catalogue edits. Use <strong className="text-ink">Inventory</strong> for audited size adjustments.
            </div>
          )}

          {!editing._id && (
          <div className="p-5 rounded-2xl bg-stone border border-ink/[0.08] flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              Inventory Stock by Size
            </span>
            <div className="grid grid-cols-5 gap-3">
              {SIZES.map((s) => (
                <div key={s} className="flex flex-col gap-1 items-center bg-paper p-3 rounded-xl border border-ink/10">
                  <span className="text-[12px] font-semibold text-ink">{s}</span>
                  <input
                    type="number"
                    min="0"
                    value={editing.stock[s] || 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        stock: { ...editing.stock, [s]: parseInt(e.target.value, 10) || 0 },
                      })
                    }
                    className="w-full h-9 text-center rounded-lg bg-stone border border-ink/12 text-[13px] font-semibold tabular-nums focus:bg-paper focus:border-ink focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="h-11 px-7 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Save Product →
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-11 px-6 rounded-[54px] border border-ink/20 bg-paper text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-ink/10">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Archive Catalogue
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
            Products
          </h1>
        </div>
        <button
          type="button"
          onClick={() => handleEdit(null)}
          className="h-10 px-5 rounded-[54px] bg-ink hover:bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <span>+ Add Product</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <input
          type="text"
          placeholder="Search products by name, team, or SKU..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-[220px] h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by product type"
          className="h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none cursor-pointer"
        >
          <option value="all">All Types</option>
          {Object.entries(PRODUCT_TYPE_CONFIG).map(([value, cfg]) => (
            <option key={value} value={value}>{cfg.label}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none cursor-pointer"
        >
          <option value="all">All Categories</option>
          <option value="club">Club</option>
          <option value="national">National</option>
        </select>
        <select
          value={qualityFilter}
          onChange={(e) => setQualityFilter(e.target.value)}
          aria-label="Filter by quality"
          className="h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none cursor-pointer"
        >
          <option value="all">All Qualities</option>
          {QUALITIES.map((q) => (
            <option key={q} value={q}>{q}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
          <option value="featured">Featured</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
          className="h-11 px-4 rounded-full bg-paper border border-ink/15 text-[13px] text-ink focus:border-ink focus:outline-none cursor-pointer"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="price-asc">Price (Low to High)</option>
          <option value="price-desc">Price (High to Low)</option>
          <option value="stock-asc">Stock (Low to High)</option>
          <option value="stock-desc">Stock (High to Low)</option>
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200 flex justify-between items-center">
          <span>{error}</span>
          <button type="button" onClick={loadProducts} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-paper border border-ink/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-ink text-bone text-xs uppercase tracking-[0.1em]">
              <th className="py-3.5 px-5 font-semibold">Photo</th>
              <th className="py-3.5 px-4 font-semibold">Product / Team</th>
              <th className="py-3.5 px-4 font-semibold">Slug</th>
              <th className="py-3.5 px-4 font-semibold">Quality</th>
              <th className="py-3.5 px-4 font-semibold">Price</th>
              <th className="py-3.5 px-4 font-semibold">Stock</th>
              <th className="py-3.5 px-5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.08] text-[13px]">
            {loading ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-ink-muted">
                  Loading products…
                </td>
              </tr>
            ) : pagedProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-ink-muted">
                  No products match the current filters.
                </td>
              </tr>
            ) : (
              pagedProducts.map((p) => {
                  const totalStock = Object.values(p.stock || {}).reduce((s, q) => s + q, 0);
                  return (
                    <tr key={p._id || p.slug} className="hover:bg-stone transition-colors">
                      <td className="py-3 px-5">
                        <div className="w-12 h-14 rounded-lg bg-stone border border-ink/[0.08] p-1 flex items-center justify-center">
                          <img
                            src={p.image || p.images?.[0]?.url}
                            alt=""
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <strong className="font-semibold text-ink block">{p.name}</strong>
                        <span className="text-xs text-ink-muted">
                          {p.team} · {p.category?.toUpperCase() || 'CLUB'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[12px] text-ink-muted">{p.slug}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-stone border border-ink/10 text-xs font-medium text-ink">
                          {p.quality || 'Standard'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-ink tabular-nums">{money(p.price)}</td>
                      <td className="py-3 px-4 tabular-nums">
                        <span className={`font-semibold ${totalStock < 5 ? 'text-red-700' : 'text-ink'}`}>
                          {totalStock} units
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex justify-end gap-2">
                          <button type="button" onClick={()=>handleEdit(p)} className="h-8 px-4 rounded-md bg-ink text-white text-xs font-semibold">Edit</button>
                          <button type="button" onClick={()=>handleArchive(p)} className={`h-8 px-3 rounded-md border text-xs font-semibold ${p.published===false?'border-[#1d5fbf] text-[#1d5fbf]':'border-border text-ink-muted'}`}>
                            {p.published===false?'Restore':'Archive'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
            )}
          </tbody>
        </table>
        <AdminPagination
          page={page}
          totalItems={filteredProducts.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
