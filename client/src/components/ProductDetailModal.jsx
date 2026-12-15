import { useState, useEffect } from 'react';
import { sizes } from '../../../shared/catalog.js';
import { stockFor } from '../../../shared/inventory.js';
import { money } from '../format.js';
import Modal from './Modal.jsx';
import ProductImage from './ProductImage.jsx';

const productTypeLabels = {
  jersey: 'Jersey',
  shorts: 'Shorts',
  'track-pants': 'Track Pants',
  'collar-tshirt': 'Collar Tee',
};

export default function ProductDetailModal({ product, products = [], onSelectRelated, onClose, onAdd, demo, cart }) {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const [error, setError] = useState('');
  const [cms, setCms] = useState(null);

  useEffect(() => {
    fetch('/api/content?keys=shipping-info,returns-info,size-guide')
      .then((r) => r.json())
      .then((data) => setCms(data.content || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setActiveIdx(0);
    setSelectedSize('');
    setQuantity(1);
    setZoomed(false);
    setError('');
  }, [product?.slug]);

  const images = product.images?.length ? product.images : [{ url: product.image, label: 'Product photo' }];
  const productType = product.productType || 'jersey';
  const availableStock = Object.values(product.stock || {}).reduce((total, quantity) => total + quantity, 0);
  const remaining = (size) =>
    Math.max(0, stockFor(product, size) - (cart.find((item) => item.slug === product.slug && item.size === size)?.qty || 0));
  const maxQty = selectedSize ? remaining(selectedSize) : 0;

  const updateZoomOrigin = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
    if (clientX == null || clientY == null) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x}% ${y}%`);
  };

  const related = [
    ...products.filter((p) => p.team === product.team && p.slug !== product.slug),
    ...products.filter((p) => p.category === product.category && p.team !== product.team && p.slug !== product.slug),
  ].slice(0, 8);

  return (
    <Modal label={product.name} className="w-[min(1040px,94vw)]" onClose={onClose}>
      <div className="bg-[#fffffb] text-[#0a0a0a]">
        {/* Top Utility Strip */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-black/[0.08] text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium pr-14">
          <span>Kitverse · Product Dossier</span>
          <span className="inline-flex items-center gap-2 text-[#0a0a0a]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e83a00]" aria-hidden="true" />
            <span>{demo ? 'Preview Edition' : 'Live Archive'}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Pure-White Studio Image Stage */}
          <div className="bg-[#fafafa] p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-black/[0.08]">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium mb-4">
              <span>{productTypeLabels[productType] || 'Apparel'}</span>
              <span className="tabular-nums">
                {String(activeIdx + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              className="relative aspect-square w-full rounded-[16px] bg-white border border-black/[0.08] overflow-hidden flex items-center justify-center p-6 cursor-zoom-in transition-colors hover:border-black/[0.16]"
              aria-label={zoomed ? 'Zoom out' : 'Zoom product photo'}
              aria-pressed={zoomed}
              style={{ touchAction: zoomed ? 'none' : 'auto' }}
              onClick={(e) => {
                if (!zoomed) updateZoomOrigin(e);
                setZoomed(!zoomed);
              }}
              onMouseMove={(e) => {
                if (zoomed) updateZoomOrigin(e);
              }}
              onTouchMove={(e) => {
                if (zoomed) updateZoomOrigin(e);
              }}
            >
              <ProductImage
                src={images[Math.min(activeIdx, Math.max(0, images.length - 1))]?.url}
                alt={`${product.name} — ${images[Math.min(activeIdx, Math.max(0, images.length - 1))].label}`}
                className="w-full h-full object-contain transition-transform duration-300"
                style={{ transform: zoomed ? 'scale(2.2)' : 'scale(1)', transformOrigin: zoomOrigin }}
              />
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/95 border border-black/[0.08] shadow-sm text-[11px] uppercase tracking-[0.1em] font-medium text-[#0a0a0a]">
                {zoomed ? 'Tap to reset' : 'Tap to inspect'}
              </span>
            </button>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5 mt-4 overflow-x-auto pb-1" role="group" aria-label="Product photographs">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={image.url + index}
                    className={`w-16 h-16 rounded-xl p-1.5 bg-white border transition-all shrink-0 cursor-pointer ${
                      activeIdx === index ? 'border-[#0e0e0e] ring-1 ring-[#0e0e0e]' : 'border-black/[0.08] opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View ${image.label}`}
                    aria-pressed={activeIdx === index}
                    onClick={() => {
                      setActiveIdx(index);
                      setZoomed(false);
                    }}
                  >
                    <ProductImage src={image.url} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Size Selector */}
          <div className="p-6 sm:p-8 md:p-10 flex flex-col bg-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-black/[0.08] text-[11px] uppercase tracking-[0.1em] font-medium text-[#6e6e6e]">
                {product.category === 'national' ? 'National Team' : product.category === 'club' ? 'Club Team' : productTypeLabels[productType] || 'Apparel'}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#fafafa] border border-black/[0.08] text-[11px] uppercase tracking-[0.1em] font-medium text-[#0a0a0a]">
                {product.team || 'Kitverse Archive'}
              </span>
            </div>

            <h2 className="font-display text-[28px] sm:text-[36px] font-medium tracking-[-0.035em] leading-[1.04] text-[#0a0a0a]">
              {product.name}
            </h2>

            <div className="flex items-baseline justify-between gap-4 mt-4 pb-5 border-b border-black/[0.08]">
              <span className="font-display text-[26px] font-semibold tracking-[-0.03em] text-[#0a0a0a] tabular-nums">
                {money(product.price)}
              </span>
              <span className="text-[12px] text-[#6e6e6e]">
                {demo ? 'Sample preview inventory' : 'Incl. taxes · Express dispatch'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4 border-b border-black/[0.08] text-[12px]">
              <div>
                <span className="block text-[10.5px] uppercase tracking-[0.1em] text-[#6e6e6e] font-medium">Edition</span>
                <strong className="text-[#0a0a0a] font-medium mt-0.5 block">{product.season || 'Archive'}</strong>
              </div>
              <div>
                <span className="block text-[10.5px] uppercase tracking-[0.1em] text-[#6e6e6e] font-medium">Quality</span>
                <strong className="text-[#0a0a0a] font-medium mt-0.5 block">{product.quality || productTypeLabels[productType] || 'Standard'}</strong>
              </div>
              <div>
                <span className="block text-[10.5px] uppercase tracking-[0.1em] text-[#6e6e6e] font-medium">In Stock</span>
                <strong className="text-[#0a0a0a] font-medium mt-0.5 block tabular-nums">{availableStock} units</strong>
              </div>
            </div>

            <p className="text-[13.5px] text-[#6e6e6e] leading-relaxed mt-4">
              {product.quality === 'First copy + shorts'
                ? 'A coordinated jersey and shorts set.'
                : productType === 'jersey'
                  ? 'A football shirt selected from the KITVERSE archive.'
                  : `An archive ${productTypeLabels[productType]?.toLowerCase() || 'apparel'} piece.`}{' '}
              Choose an available size to add it to your bag.
            </p>

            <form
              className="mt-6 flex flex-col flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                if (!selectedSize || maxQty < 1) {
                  setError('Choose an available size.');
                  return;
                }
                const qtyToAdd = Math.min(quantity, maxQty);
                try {
                  onAdd(product, selectedSize, qtyToAdd);
                } catch (err) {
                  setError(err.message);
                }
              }}
            >
              <fieldset>
                <div className="flex items-center justify-between mb-3">
                  <legend className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium">
                    Choose Size
                  </legend>
                  <button
                    type="button"
                    className="text-[12px] font-medium text-[#0a0a0a] underline underline-offset-4 hover:text-[#e83a00] transition-colors cursor-pointer"
                    onClick={() => setShowSizeGuide(true)}
                  >
                    Sizing Guide ↗
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {sizes.map((size) => {
                    const left = remaining(size);
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={left < 1}
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedSize(size);
                          setQuantity(1);
                          setError('');
                        }}
                        className={`rounded-xl border py-2.5 px-1 flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-[#0e0e0e] text-white border-[#0e0e0e]'
                            : 'bg-[#fafafa] text-[#0a0a0a] border-black/[0.1] hover:border-[#0e0e0e] hover:bg-white'
                        }`}
                      >
                        <span className="text-[13px] font-semibold">{size}</span>
                        {left === 0 ? (
                          <span className="text-[10px] uppercase tracking-wider opacity-60 mt-0.5">Out</span>
                        ) : (
                          left < 5 && <span className="text-[10px] uppercase tracking-wider opacity-70 mt-0.5">{left} left</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium">
                    Quantity
                  </span>
                  {selectedSize && maxQty > 0 && (
                    <span className="text-[12px] text-[#6e6e6e] tabular-nums">
                      {maxQty} available in {selectedSize}
                    </span>
                  )}
                </div>

                <div className="inline-flex items-center rounded-xl border border-black/[0.1] bg-[#fafafa] h-11">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={!selectedSize || maxQty < 1 || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center text-[16px] font-medium text-[#0a0a0a] hover:bg-black/[0.05] rounded-l-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    −
                  </button>
                  <span
                    className="w-10 text-center text-[13px] font-semibold text-[#0a0a0a] tabular-nums select-none"
                    aria-live="polite"
                  >
                    {selectedSize ? Math.min(quantity, Math.max(1, maxQty)) : 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={!selectedSize || maxQty < 1 || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="w-10 h-full flex items-center justify-center text-[16px] font-medium text-[#0a0a0a] hover:bg-black/[0.05] rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {demo && (
                <p className="mt-3 text-[12px] text-[#6e6e6e]">
                  Preview stock only. Orders are not enabled in preview mode.
                </p>
              )}
              {error && (
                <p className="mt-3 text-[13px] text-[#e83a00] font-medium" role="alert">
                  {error}
                </p>
              )}

              <button
                className="w-full h-[50px] rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[12.5px] font-medium uppercase tracking-[0.08em] mt-6 transition-all disabled:opacity-35 disabled:hover:bg-[#0e0e0e] disabled:cursor-not-allowed active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
                type="submit"
                disabled={!selectedSize || maxQty < 1}
              >
                <span>{quantity > 1 && selectedSize ? `Add ${Math.min(quantity, maxQty)} to Bag` : 'Add to Bag'}</span>
                <span>+</span>
              </button>

              {cms && (cms['shipping-info']?.isActive !== false || cms['returns-info']?.isActive !== false) && (
                <div className="mt-6 flex flex-col gap-2 border-t border-black/[0.08] pt-5">
                  {cms['shipping-info']?.isActive !== false && cms['shipping-info']?.title && (
                    <details className="group border-b border-black/[0.08] pb-3 cursor-pointer">
                      <summary className="text-[12px] uppercase tracking-[0.1em] text-[#0a0a0a] font-medium flex justify-between items-center list-none outline-none">
                        <span>{cms['shipping-info'].title}</span>
                        <span className="text-[#6e6e6e] group-open:rotate-45 transition-transform">+</span>
                      </summary>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#6e6e6e]">{cms['shipping-info'].content}</p>
                    </details>
                  )}

                  {cms['returns-info']?.isActive !== false && cms['returns-info']?.title && (
                    <details className="group border-b border-black/[0.08] pb-3 cursor-pointer">
                      <summary className="text-[12px] uppercase tracking-[0.1em] text-[#0a0a0a] font-medium flex justify-between items-center list-none outline-none">
                        <span>{cms['returns-info'].title}</span>
                        <span className="text-[#6e6e6e] group-open:rotate-45 transition-transform">+</span>
                      </summary>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#6e6e6e]">{cms['returns-info'].content}</p>
                    </details>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="p-6 sm:p-8 bg-[#fafafa] border-t border-black/[0.08]">
            <h3 className="text-[11px] uppercase tracking-[0.12em] text-[#6e6e6e] font-medium mb-4">
              More From The Archive
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {related.slice(0, 4).map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => onSelectRelated && onSelectRelated(p)}
                  className="group text-left bg-white rounded-[14px] p-3 border border-black/[0.08] hover:border-black/[0.2] transition-all cursor-pointer"
                >
                  <div className="aspect-square rounded-xl bg-white p-3 mb-2.5 flex items-center justify-center overflow-hidden">
                    <ProductImage src={p.image} alt={p.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform" />
                  </div>
                  <span className="block text-[10.5px] uppercase tracking-[0.08em] text-[#6e6e6e] truncate">{p.team}</span>
                  <strong className="block text-[13px] font-medium text-[#0a0a0a] truncate mt-0.5">{p.name}</strong>
                  <span className="block text-[13px] font-semibold text-[#0a0a0a] tabular-nums mt-1">{money(p.price)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {showSizeGuide && (
        <Modal label="Sizing guide" className="w-[min(480px,92vw)] p-6 sm:p-8 bg-white text-[#0a0a0a]" onClose={() => setShowSizeGuide(false)}>
          <h2 className="font-display text-[24px] font-medium tracking-[-0.03em] text-[#0a0a0a] mb-3 pr-8">Find your fit</h2>
          <p className="text-[14px] text-[#6e6e6e] leading-relaxed mb-4">
            Size labels can vary slightly between player-issue and fan-grade cuts. Follow these steps to pick your fit:
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-[14px] text-[#6e6e6e] mb-4">
            <li>Lay a well-fitting shirt flat and measure across the chest, from armpit to armpit.</li>
            <li>Measure its length from the highest shoulder point to the hem.</li>
            <li>Player version cuts are athletic/slim; size up one if you prefer a relaxed fit.</li>
          </ol>
        </Modal>
      )}
    </Modal>
  );
}
