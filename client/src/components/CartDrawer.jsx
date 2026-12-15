import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import { money } from '../format.js';
import useBag from '../useBag.js';
import { changeQuantity, stockFor } from '../../../shared/inventory.js';

export default function CartDrawer({ isOpen, onClose }) {
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const [error, setError] = useState('');
  const { cart, setCart, catalogue } = useBag();

  const cartItemCount = cart.reduce((total, item) => total + item.qty, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.price * item.qty, 0);
  const shipping = cartSubtotal >= 150000 || cartSubtotal === 0 ? 0 : 15000;
  const orderTotal = cartSubtotal + shipping;

  const updateQuantity = (key, delta) => {
    try {
      setCart(changeQuantity(cart, key, delta, catalogue));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };

  const removeItem = (key) => {
    setCart((current) => current.filter((item) => item.key !== key));
  };

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialogRef.current.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialogRef.current?.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Shopping Bag"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-full max-w-[440px] bg-paper text-ink border-l border-ink/10 p-0 flex flex-col shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          const r = event.target.getBoundingClientRect();
          if (event.clientX < r.left || event.clientX > r.right) onClose();
        }
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-ink/10 bg-paper shrink-0">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold block">
            Archive Bag
          </span>
          <h2 className="text-[20px] font-semibold tracking-[-0.03em] text-ink leading-tight mt-0.5">
            Your Selection <span className="text-ink-muted font-normal tabular-nums">({cartItemCount})</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-stone hover:bg-ink text-ink hover:text-bone flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close bag"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {error && (
        <div role="alert" className="mx-6 mt-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
          {error}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 flex flex-col gap-4 bg-paper">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
            <div className="w-16 h-16 rounded-full bg-stone flex items-center justify-center text-ink-muted">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M5 7h14l1 14H4L5 7z M8 8V6a4 4 0 018 0v2" />
              </svg>
            </div>
            <div>
              <p className="text-[17px] font-semibold tracking-[-0.02em] text-ink">Your bag is empty</p>
              <p className="text-[13px] text-ink-muted mt-1 max-w-[240px]">
                Explore the archive to add matchday kits, shorts, and training pieces.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-[54px] bg-ink text-bone text-[13px] font-semibold tracking-[0.02em] hover:bg-ink transition-colors cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.key} className="flex gap-4 items-start pb-4 border-b border-ink/[0.08] relative group">
              <Link
                to={`/shop?search=${encodeURIComponent(item.name)}`}
                onClick={onClose}
                className="w-20 h-24 rounded-xl bg-gradient-to-b from-stone to-stone shrink-0 p-2 flex items-center justify-center border border-ink/[0.06] overflow-hidden"
              >
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
              <div className="flex flex-col flex-1 min-w-0 pr-6">
                <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
                  {item.quality || item.productType || 'Archive'}
                </span>
                <Link
                  to={`/shop?search=${encodeURIComponent(item.name)}`}
                  onClick={onClose}
                  className="text-[14px] font-semibold tracking-[-0.02em] text-ink hover:text-ink-muted transition-colors leading-snug mt-0.5 truncate"
                >
                  {item.name}
                </Link>
                <span className="text-[12px] text-ink-muted mt-1">
                  Size: <strong className="text-ink font-semibold">{item.size}</strong>
                </span>
                <div className="flex items-center justify-between mt-3">
                  <div className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-stone p-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      onClick={() => updateQuantity(item.key, -1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-paper text-[14px] font-semibold cursor-pointer transition-colors"
                    >
                      −
                    </button>
                    <span className="text-[13px] font-semibold tabular-nums min-w-[2.5ch] text-center">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.qty >= stockFor(catalogue.find((p) => p.slug === item.slug), item.size)}
                      onClick={() => updateQuantity(item.key, 1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-ink hover:bg-paper text-[14px] font-semibold disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[14px] font-semibold tabular-nums text-ink">
                    {money(item.price * item.qty)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.key)}
                className="absolute top-0 right-0 w-7 h-7 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-stone transition-colors cursor-pointer"
                title="Remove Item"
                aria-label={`Remove ${item.name}`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {cart.length > 0 && (
        <div className="px-6 py-5 border-t border-ink/10 bg-stone shrink-0 flex flex-col gap-3">
          <div className="flex flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between items-center text-ink-muted">
              <span>Subtotal</span>
              <span className="font-medium text-ink tabular-nums">{money(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-ink-muted">
              <span>Shipping</span>
              <span className="font-medium text-ink tabular-nums">
                {shipping === 0 ? 'Free' : money(shipping)}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-baseline pt-3 border-t border-ink/10">
            <span className="text-[14px] font-semibold text-ink">Total</span>
            <span className="text-[20px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
              {money(orderTotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="w-full mt-1 h-[48px] rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-2 transition-[background-color,transform] active:scale-[0.98] cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <span>→</span>
          </button>
        </div>
      )}
    </dialog>
  );
}
