import React from 'react';
import { money } from '../../format.js';

export default function TrackOrder({
  trackingRef,
  setTrackingRef,
  trackingData,
  trackingError,
  fetchTracking,
}) {
  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="pb-4 border-b border-ink/10">
        <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
          Courier Status Lookup
        </span>
        <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-ink mt-1">
          Track your package
        </h2>
        <p className="text-[13px] text-ink-muted mt-1">
          Enter your order reference code to check live payment and courier transit milestones.
        </p>
      </div>

      <form onSubmit={fetchTracking} className="flex flex-col sm:flex-row gap-2.5">
        <input
          required
          type="text"
          placeholder="e.g. KV482910"
          value={trackingRef}
          onChange={(e) => setTrackingRef(e.target.value.toUpperCase())}
          className="w-full sm:flex-1 h-12 px-4 rounded-full bg-[#f5f5f3] border border-transparent text-[14px] max-md:text-[16px] uppercase text-[#0a0a0a] focus:bg-white focus:border-[#0a0a0a] focus:outline-none"
        />
        <button
          type="submit"
          className="w-full sm:w-auto h-12 min-h-[48px] px-7 rounded-full bg-[#0e0e0e] hover:bg-[#e83a00] text-white text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer shrink-0"
        >
          Track →
        </button>
      </form>

      {trackingError && (
        <div className="p-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200">
          {trackingError}
        </div>
      )}

      {trackingData && (
        <div className="rounded-2xl bg-stone border border-ink/10 p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center pb-3 border-b border-ink/10">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              Current Status
            </span>
            <span className="px-3 py-1 rounded-full bg-ink text-bone text-xs font-semibold uppercase tracking-[0.08em]">
              {(trackingData.currentStatus || trackingData.fulfilmentStatus || trackingData.paymentStatus || 'confirmed').replace(/_/g, ' ').toUpperCase()}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-ink/10">
            <span className="text-[13px] text-ink-muted">Total Amount</span>
            <span className="text-[20px] font-semibold text-ink tabular-nums">
              {money(trackingData.total)}
            </span>
          </div>

          {trackingData.shipping?.trackingNumber && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-paper border border-ink/10 text-[13px]">
              <div>
                <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                  Courier
                </span>
                <strong className="text-ink">{trackingData.shipping.courier}</strong>
              </div>
              <div>
                <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                  AWB / Tracking ID
                </span>
                <strong className="text-ink tabular-nums">{trackingData.shipping.trackingNumber}</strong>
              </div>
              {trackingData.etd && (
                <div>
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                    Estimated Delivery
                  </span>
                  <strong className="text-ink">{trackingData.etd}</strong>
                </div>
              )}
              {trackingData.shipping.trackingUrl?.startsWith('http') && (
                <div className="flex items-end">
                  <a
                    href={trackingData.shipping.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold uppercase tracking-[0.08em] text-ink underline underline-offset-4"
                  >
                    Open Courier Tracking →
                  </a>
                </div>
              )}
            </div>
          )}

          {Array.isArray(trackingData.milestones) && trackingData.milestones.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
                Shipment Milestones
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {trackingData.milestones.map((m) => (
                  <div
                    key={m.key}
                    className={`p-3 rounded-xl border text-[12px] ${
                      m.done
                        ? 'bg-ink text-bone border-ink'
                        : 'bg-paper text-ink-muted border-ink/10'
                    }`}
                  >
                    <span className="font-semibold block">{m.done ? '✓ ' : ''}{m.label}</span>
                    {m.at && (
                      <span className={`text-xs mt-1 block tabular-nums ${m.done ? 'text-ink-muted' : 'text-ink-muted'}`}>
                        {new Date(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {Array.isArray(trackingData.scans) && trackingData.scans.length > 0 && (
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
                Live Courier Scan History
              </span>
              <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                {trackingData.scans.slice(0, 8).map((scan, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-paper border border-ink/10 text-[12px] flex flex-col gap-0.5">
                    <span className="font-semibold text-ink">{scan.activity}</span>
                    <span className="text-xs text-ink-muted">
                      {[scan.location, scan.date].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              Latest Dispatch Updates
            </span>
            <div className="text-[13px] text-ink leading-relaxed bg-paper p-4 rounded-xl border border-ink/10">
              {trackingData.trackingDetails || 'Order is confirmed. Awaiting courier consignment barcode scan.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
