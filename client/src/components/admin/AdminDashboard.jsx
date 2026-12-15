import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../../format.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = () => {
    setRefreshing(true);
    setError(null);
    fetch('/api/admin/dashboard')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.error) throw new Error(resData.error);
        setData(resData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setRefreshing(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (error) {
    return (
      <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
        Error loading dashboard metrics: {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center gap-3 p-6 text-[13px] text-ink-muted">
        <div className="w-5 h-5 rounded-full border-2 border-ink border-t-transparent animate-spin" />
        <span>Loading dashboard metrics…</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-ink/10">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            System Metrics &amp; Health
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex gap-2 self-start sm:self-auto">
          <button type="button" onClick={loadDashboard} disabled={refreshing} className="h-9 px-4 rounded-md border border-border bg-white text-[12px] font-semibold disabled:opacity-40">
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <Link
            to="/admin/products"
            className="h-9 px-4 rounded-md bg-ink text-white text-[12px] font-semibold inline-flex items-center"
          >
            Add product
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
            Paid Sales (Today)
          </span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-ink my-2 tabular-nums leading-none">
            {money(data.salesToday || 0)}
          </div>
          <span className="text-xs text-green-800 font-semibold">✓ Live Dispatch Queue</span>
        </div>

        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
            Pending Dispatch
          </span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-ink my-2 tabular-nums leading-none">
            {data.pendingOrders}
          </div>
          <Link to="/admin/orders?status=paid" className="text-[12px] font-semibold text-ink underline underline-offset-4">
            View Orders →
          </Link>
        </div>

        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
            Low Stock SKUs
          </span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-red-700 my-2 tabular-nums leading-none">
            {data.lowStockCount}
          </div>
          <Link to="/admin/inventory" className="text-[12px] font-semibold text-ink underline underline-offset-4">
            Manage Inventory →
          </Link>
        </div>

        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
            Payments to Review
          </span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-amber-700 my-2 tabular-nums leading-none">
            {data.paymentsToReview}
          </div>
          <Link to="/admin/orders?status=review_required" className="text-[12px] font-semibold text-ink underline underline-offset-4">
            Review Gateway →
          </Link>
        </div>
      </div>

      <div className="rounded-2xl bg-paper border border-ink/10 overflow-hidden">
        <div className="px-6 py-4 bg-ink text-bone flex items-center justify-between">
          <h2 className="text-[16px] font-semibold tracking-[-0.02em]">Low Inventory Alerts</h2>
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted">Inventory Monitor</span>
        </div>

        <div className="divide-y divide-ink/[0.08]">
          {!data.lowStockItems || data.lowStockItems.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-ink-muted">
              ✓ All products have adequate stock levels across all sizes.
            </div>
          ) : (
            data.lowStockItems.map((item) => (
              <div key={item.slug} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-stone transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-stone border border-ink/10 flex items-center justify-center font-semibold text-xs text-ink">
                    KV
                  </div>
                  <div>
                    <strong className="text-[14px] font-semibold text-ink block">{item.name}</strong>
                    <span className="text-[12px] text-ink-muted">{item.slug}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 text-xs font-semibold uppercase">
                    Low Units
                  </span>
                  <Link
                    to={`/admin/products?search=${item.slug}`}
                    className="h-8 px-4 rounded-full bg-ink hover:bg-ink text-bone text-xs font-semibold uppercase tracking-[0.06em] inline-flex items-center transition-colors"
                  >
                    Restock →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
