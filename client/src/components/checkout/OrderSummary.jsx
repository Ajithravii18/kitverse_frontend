import React from 'react';
import ProductImage from '../ProductImage.jsx';
import { stockFor } from '../../../../shared/inventory.js';
import { money } from '../../format.js';

export default function OrderSummary({
  cart,
  setCart,
  products,
  submitting,
  updateQuantity,
  subtotal,
  shipping = null,
  shippingCheckError = '',
  paymentMethod = 'prepaid',
  codFee = 0,
  finalTotal,
  discountCode,
  setDiscountCode,
  discountResult,
  discountError,
  applyingDiscount,
  handleApplyDiscount,
  handleRemoveDiscount,
  authenticated,
  requireLogin,
}) {
  const displayTotal = finalTotal !== undefined ? finalTotal : subtotal;
  const totalItems = cart.reduce((n, i) => n + i.qty, 0);

  return (
    <aside className="w-full lg:col-span-5 lg:sticky lg:top-24" aria-label="Order summary">
      <div className="w-full rounded-[18px] bg-[#0e0e0e] text-white p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex flex-col gap-3">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/[0.12]">
            <div>
              <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/55 block">
                Order Ledger
              </span>
              <h2 className="font-display text-[18px] font-medium tracking-[-0.02em] text-white leading-tight">
                Your Bag
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#e83a00] text-white text-[10.5px] font-semibold uppercase tracking-[0.06em] tabular-nums">
              {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          {/* Items List */}
          <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-0.5 no-scrollbar">
          {cart.map((item) => (
            <div
              key={item.key}
              className="flex items-center gap-3 bg-[#161616] p-3 rounded-[14px] border border-white/[0.08]"
            >
              <div className="w-12 h-12 rounded-[10px] bg-white flex items-center justify-center shrink-0 p-1">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col justify-between flex-1 min-w-0 gap-1.5">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <span className="font-display text-[14px] font-medium text-white leading-snug truncate block">
                      {item.name}
                    </span>
                    <span className="text-[11.5px] text-white/55 block">
                      Size <strong className="text-white font-medium">{item.size}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setCart((current) => current.filter((row) => row.key !== item.key))}
                    className="text-white/45 hover:text-white text-[16px] leading-none cursor-pointer p-1 transition-colors"
                    title="Remove item"
                    aria-label={`Remove ${item.name}`}
                  >
                    ×
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-full border border-white/[0.14] bg-[#0e0e0e] px-1 py-0.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => updateQuantity(item.key, -1)}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 md:w-6 md:h-6 flex items-center justify-center text-white/60 hover:text-white text-[13px] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-[12px] font-semibold tabular-nums text-white">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      disabled={submitting || item.qty >= stockFor(products.find((p) => p.slug === item.slug), item.size)}
                      onClick={() => updateQuantity(item.key, 1)}
                      aria-label="Increase quantity"
                      className="w-7 h-7 md:w-6 md:h-6 flex items-center justify-center text-white/60 hover:text-white text-[13px] cursor-pointer disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[13.5px] font-semibold tabular-nums text-white">
                    {money(item.price * item.qty)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
        {/* Promo Code */}
        {handleApplyDiscount && (
          <div className="pt-3 border-t border-white/[0.12] flex flex-col gap-2">
            {discountResult ? (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 px-3.5 py-2.5 text-[12px]">
                <span className="text-emerald-300 font-medium">
                  ✓ <strong>{discountResult.code}</strong> applied (−{money(discountResult.discountAmount)})
                </span>
                {handleRemoveDiscount && (
                  <button
                    type="button"
                    onClick={handleRemoveDiscount}
                    className="text-white/65 hover:text-white text-[11.5px] underline underline-offset-2 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code"
                  aria-label="Promo code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyDiscount();
                    }
                  }}
                  className="flex-1 min-w-0 h-10 px-4 rounded-full bg-[#161616] border border-white/[0.14] text-[12.5px] uppercase text-white placeholder-white/45 focus:border-white focus:outline-none"
                />
                <button
                  type="button"
                  disabled={applyingDiscount || !discountCode.trim()}
                  onClick={handleApplyDiscount}
                  className="shrink-0 h-10 px-5 rounded-full bg-white hover:bg-[#e83a00] text-[#0a0a0a] hover:text-white text-[12px] font-semibold transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {applyingDiscount ? '…' : 'Apply'}
                </button>
              </div>
            )}
            {discountError && <span className="text-[12px] text-red-400">{discountError}</span>}
          </div>
        )}

        {/* Totals */}
        <div className="pt-3 border-t border-white/[0.12] flex flex-col gap-2">
          <div className="flex justify-between items-center text-[13px] text-white/65">
            <span>Subtotal</span>
            <span className="font-medium text-white tabular-nums">{money(subtotal)}</span>
          </div>

          {discountResult && (
            <div className="flex justify-between items-center text-[13px] text-emerald-400">
              <span>Promo ({discountResult.code})</span>
              <span className="font-medium tabular-nums">−{money(discountResult.discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-[13px] text-white/65">
            <span>Shipping</span>
            <span className="font-medium text-white tabular-nums">
              {shippingCheckError
                ? 'Unavailable'
                : shipping === null
                  ? 'Enter pincode'
                  : shipping === 0
                    ? 'Free'
                    : money(shipping)}
            </span>
          </div>

          {codFee > 0 && (
            <div className="flex justify-between items-center text-[13px] text-white/65">
              <span>COD Handling Fee</span>
              <span className="font-medium text-white tabular-nums">+{money(codFee)}</span>
            </div>
          )}

          <div className="flex justify-between items-baseline pt-3 mt-1 border-t border-white/[0.12]">
            <span className="font-display text-[15px] font-medium text-white">Total Payable</span>
            <span className="font-display text-[24px] font-semibold tracking-[-0.03em] text-white tabular-nums">
              {money(displayTotal)}
            </span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            onClick={(e) => {
              if (!authenticated) {
                e.preventDefault();
                requireLogin();
              }
            }}
            disabled={submitting}
            className="w-full h-12 mt-2 rounded-full bg-white hover:bg-[#e83a00] text-[#0a0a0a] hover:text-white text-[13px] font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
          >
            {submitting ? (
              <span>Processing Order…</span>
            ) : !authenticated ? (
              <span>Sign In to Complete Order →</span>
            ) : paymentMethod === 'cod' ? (
              <span>Place COD Order · {money(displayTotal)} →</span>
            ) : (
              <span>Pay {money(displayTotal)} with Razorpay →</span>
            )}
          </button>

          <p className="text-[11px] text-center text-white/45 pt-1">
            256-bit SSL encrypted · Dispatched via Shiprocket AWB
          </p>
        </div>
        </div>
      </div>
    </aside>
  );
}
