import React, { useCallback, useEffect, useState } from 'react';
import { money } from '../../format.js';

export default function OrderDetail({ selectedOrder, setSelectedOrder }) {
  const [liveTracking, setLiveTracking] = useState(null);
  const [loadingTracking, setLoadingTracking] = useState(false);

  const loadLiveTracking = useCallback(async () => {
    if (!selectedOrder?.orderRef) return;
    setLoadingTracking(true);
    try {
      const res = await fetch(`/api/tracking/${encodeURIComponent(selectedOrder.orderRef)}`);
      if (res.ok) {
        const data = await res.json();
        setLiveTracking(data);
      }
    } catch {
      // Keep existing order data if live fetch fails
    } finally {
      setLoadingTracking(false);
    }
  }, [selectedOrder?.orderRef]);

  useEffect(() => {
    setLiveTracking(null);
    loadLiveTracking();
    if (['delivered', 'cancelled'].includes(selectedOrder?.fulfilmentStatus)) return undefined;
    const timer = setInterval(loadLiveTracking, 30000);
    return () => clearInterval(timer);
  }, [loadLiveTracking, selectedOrder?.fulfilmentStatus]);

  const statusLabel = (
    liveTracking?.currentStatus ||
    selectedOrder.fulfilmentStatus ||
    selectedOrder.paymentStatus ||
    'Confirmed'
  ).replace(/_/g, ' ');
  const shippingInfo = liveTracking?.shipping || selectedOrder.shipping;
  const trackingDetails = liveTracking?.trackingDetails || selectedOrder.trackingDetails;
  const milestones = liveTracking?.milestones || [];
  const scans = liveTracking?.scans || [];
  const etd = liveTracking?.etd;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <button
          type="button"
          onClick={() => setSelectedOrder(null)}
          className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-muted hover:text-ink transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>← Back to All Orders</span>
        </button>
      </div>

      <div className="rounded-2xl bg-ink p-6 text-bone flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold block mb-1">
            Order Dossier
          </span>
          <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] text-bone leading-none tabular-nums">
            Order #{selectedOrder.orderRef}
          </h2>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-paper/15 text-xs font-semibold uppercase tracking-[0.08em] text-bone self-start sm:self-auto">
          {statusLabel}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-stone border border-ink/[0.08]">
        <div>
          <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
            Date Placed
          </span>
          <strong className="text-[13px] font-semibold text-ink tabular-nums">
            {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </strong>
        </div>
        <div>
          <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
            Subtotal
          </span>
          <strong className="text-[13px] font-semibold text-ink tabular-nums">
            {money(selectedOrder.total)}
          </strong>
        </div>
        <div>
          <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
            Shipping
          </span>
          <strong className="text-[13px] font-semibold text-ink tabular-nums">
            {selectedOrder.shippingFee > 0 ? money(selectedOrder.shippingFee) : 'Free Delivery'}
          </strong>
        </div>
        <div>
          <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
            Total
          </span>
          <strong className="text-[18px] font-semibold text-ink tabular-nums">
            {money(selectedOrder.total)}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {selectedOrder.customer && (
          <div className="p-5 rounded-2xl bg-paper border border-ink/10 flex flex-col gap-2">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              Delivery Address
            </span>
            <div className="text-[13px] text-ink-muted leading-relaxed pt-1">
              <div className="font-semibold text-[14px] text-ink">
                {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
              </div>
              <div className="mt-1">
                {selectedOrder.customer.streetAddress}
                {selectedOrder.customer.apartment ? `, ${selectedOrder.customer.apartment}` : ''}
              </div>
              <div>
                {selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.postcode}
              </div>
              <div className="mt-1">{selectedOrder.customer.country}</div>
              <div className="mt-2 tabular-nums">Mobile: {selectedOrder.customer.phone}</div>
              {selectedOrder.customer.email && <div>Email: {selectedOrder.customer.email}</div>}
              {selectedOrder.customer.notes && <div className="mt-2 italic">Notes: {selectedOrder.customer.notes}</div>}
            </div>
          </div>
        )}

        <div className="p-5 rounded-2xl bg-paper border border-ink/10 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
              Live Tracking &amp; Dispatch
            </span>
            <button
              type="button"
              onClick={loadLiveTracking}
              disabled={loadingTracking}
              className="text-xs font-semibold uppercase tracking-[0.1em] px-2.5 py-1 rounded-full border border-ink/15 text-ink hover:bg-stone disabled:opacity-50 cursor-pointer"
            >
              {loadingTracking ? 'Syncing…' : 'Refresh'}
            </button>
          </div>

          {shippingInfo?.trackingNumber && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-stone text-[12px]">
              <div>
                <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                  Courier
                </span>
                <strong className="text-ink">{shippingInfo.courier || 'Courier'}</strong>
              </div>
              <div>
                <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                  AWB / Tracking ID
                </span>
                <strong className="text-ink tabular-nums">{shippingInfo.trackingNumber}</strong>
              </div>
              {etd && (
                <div className="col-span-2">
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block">
                    Estimated Delivery
                  </span>
                  <strong className="text-ink">{etd}</strong>
                </div>
              )}
              {shippingInfo.trackingUrl && shippingInfo.trackingUrl.startsWith('http') && (
                <div className="col-span-2 pt-1">
                  <a
                    href={shippingInfo.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-ink underline underline-offset-4"
                  >
                    Open Courier Tracking →
                  </a>
                </div>
              )}
            </div>
          )}

          {milestones.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {milestones.map((m) => (
                <div
                  key={m.key}
                  className={`p-2.5 rounded-xl border text-xs ${
                    m.done
                      ? 'bg-ink text-bone border-ink'
                      : 'bg-stone text-ink-muted border-ink/[0.08]'
                  }`}
                >
                  <span className="font-semibold block">{m.done ? '✓ ' : ''}{m.label}</span>
                  {m.at && (
                    <span className="text-xs mt-0.5 block opacity-75 tabular-nums">
                      {new Date(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {scans.length > 0 && (
            <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
              <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold">
                Courier Scan History
              </span>
              {scans.slice(0, 6).map((scan, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-stone text-[12px] flex flex-col gap-0.5">
                  <span className="font-medium text-ink">{scan.activity}</span>
                  <span className="text-xs text-ink-muted">
                    {[scan.location, scan.date].filter(Boolean).join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          )}

          {trackingDetails ? (
            <div className="p-3 rounded-xl bg-stone text-[12px] text-ink leading-relaxed">
              {trackingDetails}
            </div>
          ) : (
            !shippingInfo?.trackingNumber && (
              <div className="p-3.5 rounded-xl bg-stone text-[12px] text-ink-muted leading-relaxed">
                Your order is being quality checked and prepared for dispatch. Live courier details will appear here once shipped.
              </div>
            )
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-paper border border-ink/10 p-5 flex flex-col gap-3">
        <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold pb-2 border-b border-ink/10">
          Items in This Order
        </span>
        <div className="flex flex-col divide-y divide-ink/[0.08]">
          {selectedOrder.lines.map((item, idx) => (
            <div key={idx} className="py-3 flex justify-between items-center gap-4">
              <div>
                <span className="text-[15px] font-semibold text-ink block">{item.name}</span>
                <span className="text-[12px] text-ink-muted">
                  Size <strong className="text-ink">{item.size}</strong> · Qty{' '}
                  <strong className="text-ink tabular-nums">{item.qty}</strong>
                </span>
              </div>
              <div className="font-semibold text-[14px] text-ink tabular-nums">
                {money(item.price * item.qty)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
