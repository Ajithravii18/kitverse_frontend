import React from 'react';
import { useNavigate } from 'react-router-dom';
import { money } from '../../format.js';

const indianStates = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const inputClass =
  'w-full h-9 max-md:min-h-[42px] px-3 rounded-lg bg-white border border-black/[0.12] text-[13px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#8a8a8a] focus:border-[#0a0a0a] focus:outline-none transition-colors';
const labelClass = 'text-[10.5px] uppercase tracking-[0.07em] text-[#6e6e6e] font-medium';

export default function CheckoutForm({
  authenticated,
  requireLogin,
  error,
  savedAddresses,
  formData,
  setFormData,
  handleUpdate,
  submit,
  checkingShipping,
  shippingOptions,
  shippingMethod,
  setShippingMethod,
  shippingZone,
  shippingCheckError,
  paymentMethod,
  setPaymentMethod,
  codAvailable,
  codFeeOption,
  checkoutEnabled,
}) {
  const navigate = useNavigate();
  const pincodeValid = /^[1-9][0-9]{5}$/.test(String(formData.postcode || '').trim());

  return (
    <form id="checkout-form" onSubmit={submit} className="w-full flex flex-col gap-3.5" noValidate>
      {/* Compact Member Sign-In Bar */}
      {!authenticated && (
        <div className="rounded-xl bg-[#0e0e0e] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-white/90">
            <strong className="font-semibold text-white">Member sign-in required</strong> to place order &amp; use saved addresses.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={requireLogin}
              className="h-8 px-4 rounded-full bg-white hover:bg-[#e83a00] text-[#0a0a0a] hover:text-white text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Sign In →
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup?redirect=/checkout')}
              className="h-8 px-3.5 rounded-full border border-white/25 text-white hover:bg-white/10 text-[12px] font-medium transition-colors cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          className="rounded-xl bg-red-50 text-red-800 px-3.5 py-2 border border-red-200 text-[12.5px] flex items-center gap-2"
          role="alert"
        >
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-bold">
            !
          </span>
          <span>{error}</span>
        </div>
      )}

      {/* Unified Checkout Card */}
      <div className="rounded-[18px] border border-black/[0.08] bg-[#fafafa] p-4 sm:p-5 flex flex-col gap-4">
        {/* 1. Contact */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a]">
              01 · Contact
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6e6e6e]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              SSL Encrypted
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <label className="flex flex-col gap-1" htmlFor="checkout-firstName">
              <span className={labelClass}>First Name *</span>
              <input
                id="checkout-firstName"
                required
                autoComplete="given-name"
                type="text"
                placeholder="Aarav"
                value={formData.firstName}
                onChange={(e) => handleUpdate('firstName', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-lastName">
              <span className={labelClass}>Last Name *</span>
              <input
                id="checkout-lastName"
                required
                autoComplete="family-name"
                type="text"
                placeholder="Sharma"
                value={formData.lastName}
                onChange={(e) => handleUpdate('lastName', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-phone">
              <span className={labelClass}>Mobile *</span>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-[12px] text-[#6e6e6e] font-medium select-none">+91</span>
                <input
                  id="checkout-phone"
                  required
                  autoComplete="tel-national"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  value={formData.phone}
                  onChange={(e) => handleUpdate('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9876543210"
                  className={`${inputClass} pl-10 tabular-nums`}
                />
              </div>
            </label>
            <label className="flex flex-col gap-1" htmlFor="checkout-email">
              <span className={labelClass}>Email *</span>
              <input
                id="checkout-email"
                required
                autoComplete="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleUpdate('email', e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>
          </div>
        </section>

        {/* 2. Shipping Address */}
        <section className="pt-3 border-t border-black/[0.08] flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a]">
              02 · Shipping Address
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {shippingZone && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10.5px] font-medium text-emerald-800">
                  ✓ {shippingZone}
                </span>
              )}
              {savedAddresses && savedAddresses.length > 0 && savedAddresses.map((addr, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, ...addr }))}
                  className="px-2.5 py-0.5 rounded-full border border-black/[0.12] bg-white hover:border-[#0a0a0a] text-[11px] text-[#0a0a0a] font-medium transition-colors cursor-pointer"
                >
                  {addr.firstName} · {addr.city}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <label className="sm:col-span-8 flex flex-col gap-1" htmlFor="checkout-streetAddress">
              <span className={labelClass}>Street Address *</span>
              <input
                id="checkout-streetAddress"
                required
                autoComplete="street-address"
                type="text"
                placeholder="House no., building, street name"
                value={formData.streetAddress}
                onChange={(e) => handleUpdate('streetAddress', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="sm:col-span-4 flex flex-col gap-1" htmlFor="checkout-apartment">
              <span className={labelClass}>Apt / Landmark</span>
              <input
                id="checkout-apartment"
                autoComplete="address-line2"
                type="text"
                placeholder="Flat, floor (opt.)"
                value={formData.apartment}
                onChange={(e) => handleUpdate('apartment', e.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
            <label className="sm:col-span-3 flex flex-col gap-1" htmlFor="checkout-postcode">
              <span className={labelClass}>Pincode *</span>
              <input
                id="checkout-postcode"
                required
                autoComplete="postal-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit PIN"
                value={formData.postcode}
                onChange={(e) => handleUpdate('postcode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="sm:col-span-3 flex flex-col gap-1" htmlFor="checkout-city">
              <span className={labelClass}>City *</span>
              <input
                id="checkout-city"
                required
                autoComplete="address-level2"
                type="text"
                placeholder="Mumbai"
                value={formData.city}
                onChange={(e) => handleUpdate('city', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="sm:col-span-3 flex flex-col gap-1" htmlFor="checkout-state">
              <span className={labelClass}>State *</span>
              <select
                id="checkout-state"
                required
                autoComplete="address-level1"
                value={formData.state}
                onChange={(e) => handleUpdate('state', e.target.value)}
                className={inputClass}
              >
                <option value="">Select state</option>
                {indianStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-3 flex flex-col gap-1" htmlFor="checkout-notes">
              <span className={labelClass}>Delivery Note</span>
              <input
                id="checkout-notes"
                type="text"
                value={formData.notes}
                onChange={(e) => handleUpdate('notes', e.target.value)}
                placeholder="Gate code (opt.)"
                className={inputClass}
              />
            </label>
          </div>
        </section>

        {/* 3. Delivery Method (Separate Section) */}
        <section className="pt-3.5 border-t border-black/[0.08] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a]">
              03 · Delivery Method
            </span>
            <span className="text-[11px] text-[#6e6e6e]">Shiprocket Express</span>
          </div>
          {checkingShipping ? (
            <div className="flex items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-3.5 py-3 text-[12.5px] text-[#6e6e6e]">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-[#0e0e0e] border-t-transparent animate-spin" />
              <span>Checking pincode rates…</span>
            </div>
          ) : shippingCheckError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-800">
              {shippingCheckError}
            </div>
          ) : shippingOptions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/[0.14] bg-white px-3.5 py-3 text-[12.5px] text-[#6e6e6e]">
              {pincodeValid ? 'Verifying delivery rates…' : 'Enter a valid 6-digit pincode above to unlock live delivery rates.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {shippingOptions.map((opt) => {
                const active = shippingMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setShippingMethod(opt.id)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#0e0e0e] text-white border-[#0e0e0e]'
                        : 'bg-white text-[#0a0a0a] border-black/[0.12] hover:border-[#0a0a0a]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold block truncate">
                        {opt.id === 'express' ? 'Express Air Dispatch' : 'Standard Surface'}
                      </span>
                      <span className={`text-[11.5px] block truncate ${active ? 'text-white/65' : 'text-[#6e6e6e]'}`}>
                        {opt.eta}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-semibold tabular-nums shrink-0">
                      {opt.fee === 0 ? 'Free' : money(opt.fee)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 4. Payment Method (Separate Section) */}
        <section className="pt-3.5 border-t border-black/[0.08] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a]">
              04 · Payment Method
            </span>
            <span className="text-[11px] text-[#6e6e6e]">UPI · Cards · COD</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={paymentMethod === 'prepaid'}
              onClick={() => setPaymentMethod('prepaid')}
              className={`text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                paymentMethod === 'prepaid'
                  ? 'bg-[#0e0e0e] text-white border-[#0e0e0e]'
                  : 'bg-white text-[#0a0a0a] border-black/[0.12] hover:border-[#0a0a0a]'
              }`}
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold block">Pay Online</span>
                <span className={`text-[11.5px] block truncate ${paymentMethod === 'prepaid' ? 'text-white/65' : 'text-[#6e6e6e]'}`}>
                  {checkoutEnabled ? 'Razorpay UPI / Cards / Netbanking' : 'Gateway unavailable'}
                </span>
              </div>
              <span className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                paymentMethod === 'prepaid' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700'
              }`}>
                Free
              </span>
            </button>

            <button
              type="button"
              disabled={!codAvailable}
              aria-pressed={paymentMethod === 'cod'}
              onClick={() => setPaymentMethod('cod')}
              className={`text-left px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                paymentMethod === 'cod'
                  ? 'bg-[#0e0e0e] text-white border-[#0e0e0e]'
                  : 'bg-white text-[#0a0a0a] border-black/[0.12] hover:border-[#0a0a0a]'
              }`}
            >
              <div className="min-w-0">
                <span className="text-[13px] font-semibold block">Cash on Delivery</span>
                <span className={`text-[11.5px] block truncate ${paymentMethod === 'cod' ? 'text-white/65' : 'text-[#6e6e6e]'}`}>
                  {codAvailable ? 'Pay at your doorstep' : 'Unavailable for this PIN'}
                </span>
              </div>
              <span className="text-[12px] font-semibold tabular-nums shrink-0">
                {codAvailable ? `+${money(codFeeOption)}` : '—'}
              </span>
            </button>
          </div>
        </section>
      </div>
    </form>
  );
}
