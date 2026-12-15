import React from 'react';
import { money } from '../../format.js';

export default function OrderHistory({
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  filterTime,
  setFilterTime,
  filteredOrders,
  paginatedOrders,
  page,
  setPage,
  totalPages,
  setSelectedOrder,
}) {
  const getStatusBadge = (status) => {
    const label = status?.replace(/_/g, ' ') || 'active';
    const styles = {
      unfulfilled: 'bg-[#f5f5f3] text-[#0a0a0a] border-black/15',
      packed: 'bg-blue-50 text-blue-800 border-blue-200',
      shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      delivered: 'bg-[#0e0e0e] text-white border-[#0e0e0e]',
      paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      cod_pending: 'bg-amber-50 text-amber-800 border-amber-200',
      review_required: 'bg-red-50 text-red-800 border-red-200',
      partially_refunded: 'bg-purple-50 text-purple-800 border-purple-200',
      refunded: 'bg-[#f5f5f3] text-[#6e6e6e] border-black/10',
      cancelled: 'bg-red-50 text-red-700 border-red-200',
      pending: 'bg-[#f5f5f3] text-[#6e6e6e] border-black/10',
    };
    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[11px] font-semibold uppercase tracking-[0.06em] ${styles[status] || styles.pending}`}>
        {label}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="search"
          placeholder="Search by Order Ref or Product..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:flex-1 h-11 min-h-[44px] shrink-0 px-4 rounded-full bg-[#f5f5f3] border border-transparent text-[13.5px] max-md:text-[16px] text-[#0a0a0a] placeholder-[#6e6e6e] focus:bg-white focus:border-[#0a0a0a] focus:outline-none transition-colors"
        />

        <div className="grid grid-cols-2 sm:flex gap-2.5">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter orders by status"
            className="h-11 px-4 rounded-full bg-[#f5f5f3] border border-transparent text-[13px] max-md:text-[16px] text-[#0a0a0a] focus:bg-white focus:border-[#0a0a0a] focus:outline-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="unfulfilled">Processing</option>
            <option value="packed">Packed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cod_pending">COD Pending</option>
            <option value="pending">Pending Payment</option>
            <option value="review_required">Review Required</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={filterTime}
            onChange={(e) => setFilterTime(e.target.value)}
            aria-label="Filter orders by time"
            className="h-11 px-4 rounded-full bg-[#f5f5f3] border border-transparent text-[13px] max-md:text-[16px] text-[#0a0a0a] focus:bg-white focus:border-[#0a0a0a] focus:outline-none cursor-pointer"
          >
            <option value="all">All Time</option>
            <option value="30days">Last 30 Days</option>
            <option value="6months">Last 6 Months</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-stone border border-dashed border-ink/15">
            <span className="text-[13px] text-ink-muted">No orders found matching your filters.</span>
          </div>
        ) : (
          paginatedOrders.map((order) => (
            <div
              key={order._id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedOrder(order)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedOrder(order);
                }
              }}
              className="p-5 rounded-2xl bg-paper border border-ink/10 hover:border-ink/35 hover:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.12)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                <div>
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
                    Order Ref
                  </span>
                  <strong className="text-[14px] font-semibold text-ink tabular-nums">{order.orderRef}</strong>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
                    Date
                  </span>
                  <span className="text-[13px] text-ink-muted tabular-nums">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
                    Total
                  </span>
                  <strong className="text-[16px] font-semibold text-ink tabular-nums">
                    {money(order.total)}
                  </strong>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-[0.1em] text-ink-muted font-semibold block mb-1">
                    Status
                  </span>
                  <div>{getStatusBadge(order.status || order.paymentStatus)}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink shrink-0">
                <span>View Receipt</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-ink/10 text-[12px] text-ink-muted">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="px-4 py-2 rounded-[54px] border border-ink/20 text-ink font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-bone disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            ← Previous
          </button>
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            className="px-4 py-2 rounded-[54px] border border-ink/20 text-ink font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-bone disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
