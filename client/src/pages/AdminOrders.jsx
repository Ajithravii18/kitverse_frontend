import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { money } from '../format.js';
import AdminPagination from '../components/admin/AdminPagination.jsx';

const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const datetime = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const generateIdempotency = () => 'ref-' + Date.now() + Math.random().toString(36).slice(2);

const PAYMENT_BADGE = {
  paid: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cod_pending: 'bg-amber-50 text-amber-800 border-amber-200',
  pending: 'bg-stone text-ink-muted border-ink/10',
  review_required: 'bg-red-50 text-red-800 border-red-200',
  partially_refunded: 'bg-purple-50 text-purple-800 border-purple-200',
  refunded: 'bg-stone text-ink-muted border-ink/15',
  cancelled: 'bg-stone text-ink-muted border-ink/10',
};

const FULFILMENT_BADGE = {
  unfulfilled: 'bg-amber-50 text-amber-800 border-amber-200',
  packed: 'bg-blue-50 text-blue-800 border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  legacy_fulfilled: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-red-50 text-red-800 border-red-200',
};

const STEPS = ['unfulfilled', 'packed', 'shipped', 'delivered'];

export default function AdminOrders() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [liveSync, setLiveSync] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const [shipData, setShipData] = useState({ courier: '', trackingNumber: '', trackingUrl: '' });
  const [refundData, setRefundData] = useState({ amount: '', reason: '' });
  const [refundKey, setRefundKey] = useState(generateIdempotency());
  const [returnData, setReturnData] = useState({ slug: '', size: '', qty: '1', reason: '', exchangeForSize: '' });

  useEffect(() => {
    const paramStatus = searchParams.get('status');
    if (paramStatus) setStatusFilter(paramStatus);
  }, [searchParams]);

  const fetchOrders = ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    return fetch('/api/admin/orders')
      .then((r) => {
        if (!r.ok) throw new Error('Data refresh failed');
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data.orders)) throw new Error('Invalid orders response');
        setOrders(data.orders);
        setSelectedOrder((current) => {
          if (!current) return null;
          return data.orders.find((o) => o._id === current._id) || null;
        });
        setLastSyncedAt(new Date());
        if (!silent) setLoading(false);
        setError(null);
      })
      .catch((err) => {
        if (!silent) {
          setError('Lost connection to server. Controls locked to prevent stale actions.');
          setOrders([]);
          setSelectedOrder(null);
          setLoading(false);
        }
        throw err;
      });
  };

  useEffect(() => {
    fetchOrders().catch(() => {});
  }, []);

  useEffect(() => {
    if (!liveSync) return undefined;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible' && !busy) {
        fetchOrders({ silent: true }).catch(() => {});
      }
    }, 15000);
    return () => clearInterval(id);
  }, [liveSync, busy]);

  const getSavedKey = (orderId) => {
    if (!orderId) return generateIdempotency();
    let key = sessionStorage.getItem(`refundKey_${orderId}`);
    if (!key) {
      key = generateIdempotency();
      sessionStorage.setItem(`refundKey_${orderId}`, key);
    }
    return key;
  };

  useEffect(() => {
    setShipData({ courier: '', trackingNumber: '', trackingUrl: '' });
    setRefundData({ amount: '', reason: '' });
    setReturnData({ slug: '', size: '', qty: '1', reason: '', exchangeForSize: '' });
    if (selectedOrder?._id) {
      setRefundKey(getSavedKey(selectedOrder._id));
    }
  }, [selectedOrder?._id]);

  useEffect(() => {
    if (!selectedOrder) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) setSelectedOrder(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedOrder, busy]);

  const handleAction = async (action, payload, onSuccess) => {
    if (busy || !selectedOrder) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder._id}/${action}`, {
        method: action.includes('/return/') ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      if (onSuccess) onSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      try {
        await fetchOrders();
      } catch (err) {}
      setBusy(false);
    }
  };

  const handleShip = (e) => {
    e.preventDefault();
    handleAction('ship', shipData, () => setShipData({ courier: '', trackingNumber: '', trackingUrl: '' }));
  };

  const handleDeliver = () => {
    if (confirm('Mark this order as delivered?')) {
      handleAction('deliver', {});
    }
  };

  const handleRefund = (e) => {
    e.preventDefault();
    if (confirm(`Confirm refund of ₹${refundData.amount}?`)) {
      handleAction(
        'refund',
        {
          amount: Math.round(parseFloat(refundData.amount) * 100),
          reason: refundData.reason,
          idempotencyKey: refundKey,
        },
        () => {
          setRefundData({ amount: '', reason: '' });
          const newKey = generateIdempotency();
          setRefundKey(newKey);
          sessionStorage.setItem(`refundKey_${selectedOrder._id}`, newKey);
        }
      );
    }
  };

  const handleReconcile = () => handleAction('reconcile', {});
  const handleAutoDispatch = () => handleAction('dispatch-auto', {});
  const handlePack = () => handleAction('pack', {}, () => {});
  const handleCancel = () => {
    if (window.confirm('Cancel this unpaid reservation and restore its stock?')) handleAction('cancel', {});
  };

  const handleReturnRequest = (e) => {
    e.preventDefault();
    handleAction(
      'return',
      {
        slug: returnData.slug,
        size: returnData.size,
        qty: Number(returnData.qty),
        reason: returnData.reason,
        exchangeForSize: returnData.exchangeForSize || undefined,
      },
      () => setReturnData({ slug: '', size: '', qty: '1', reason: '', exchangeForSize: '' })
    );
  };

  const handleReturnProcess = (returnId, status) => {
    handleAction(`return/${returnId}`, { status }, {});
  };

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, sortBy, pageSize]);

  const filteredOrders = useMemo(
    () =>
      orders
        .filter((o) => {
          const q = searchTerm.trim().toLowerCase();
          const fullName = `${o.customer?.firstName || ''} ${o.customer?.lastName || ''}`.toLowerCase();
          const matchesSearch =
            !q ||
            (o.orderRef || '').toLowerCase().includes(q) ||
            (o.customer?.email || '').toLowerCase().includes(q) ||
            fullName.includes(q);
          const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'needs_dispatch'
              ? ['paid', 'cod_pending'].includes(o.paymentStatus) &&
                ['unfulfilled', 'packed'].includes(o.fulfilmentStatus)
              : o.fulfilmentStatus === statusFilter || o.paymentStatus === statusFilter);
          return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
          if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
          if (sortBy === 'total-desc') return (b.total || 0) - (a.total || 0);
          if (sortBy === 'total-asc') return (a.total || 0) - (b.total || 0);
          return new Date(b.createdAt) - new Date(a.createdAt);
        }),
    [orders, searchTerm, statusFilter, sortBy]
  );

  const pagedOrders = useMemo(
    () => filteredOrders.slice((page - 1) * pageSize, page * pageSize),
    [filteredOrders, page, pageSize]
  );

  const statusCounts = useMemo(
    () => ({
      all: orders.length,
      needsDispatch: orders.filter(
        (o) => ['paid', 'cod_pending'].includes(o.paymentStatus) && ['unfulfilled', 'packed'].includes(o.fulfilmentStatus)
      ).length,
      shipped: orders.filter((o) => o.fulfilmentStatus === 'shipped').length,
      delivered: orders.filter((o) => o.fulfilmentStatus === 'delivered').length,
      review: orders.filter((o) => o.paymentStatus === 'review_required').length,
    }),
    [orders]
  );

  const exportOrders = () => {
    const rows = [
      ['Order', 'Date', 'Customer', 'Email', 'Payment', 'Fulfilment', 'Total'],
      ...filteredOrders.map((o) => [
        o.orderRef,
        date(o.createdAt),
        `${o.customer?.firstName || ''} ${o.customer?.lastName || ''}`.trim(),
        o.customer?.email || '',
        o.paymentStatus,
        o.fulfilmentStatus,
        (o.total / 100).toFixed(2),
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `kitverse-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeStepIdx = selectedOrder ? STEPS.indexOf(selectedOrder.fulfilmentStatus) : -1;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-ink/10">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Fulfilment &amp; Logistics
          </span>
          <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
            Order Operations
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setLiveSync((v) => !v)}
            title="Toggle 15-second automatic queue sync"
            className={`h-9 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              liveSync
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-ink/15 bg-paper text-ink-muted'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${liveSync ? 'bg-emerald-500 animate-pulse' : 'bg-ink/30'}`} />
            {liveSync ? 'Live Sync (15s)' : 'Auto-Sync Paused'}
            {lastSyncedAt && (
              <span className="text-[11px] font-normal opacity-75 tabular-nums hidden sm:inline">
                · {lastSyncedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={exportOrders}
            disabled={filteredOrders.length === 0}
            className="h-9 px-4 rounded-full border border-ink/15 bg-paper hover:bg-stone text-[12px] font-semibold text-ink transition-colors disabled:opacity-40 cursor-pointer"
          >
            Export CSV ({filteredOrders.length})
          </button>
          <button
            type="button"
            onClick={() => fetchOrders()}
            className="h-9 px-4 rounded-full bg-ink text-bone text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Sync Now ↻
          </button>
        </div>
      </div>

      {/* Interactive KPI Filter Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { key: 'all', label: 'All Orders', count: statusCounts.all, accent: 'text-ink' },
          { key: 'needs_dispatch', label: 'Needs Dispatch', count: statusCounts.needsDispatch, accent: 'text-amber-700' },
          { key: 'shipped', label: 'In Transit', count: statusCounts.shipped, accent: 'text-indigo-700' },
          { key: 'delivered', label: 'Delivered', count: statusCounts.delivered, accent: 'text-emerald-700' },
          { key: 'review_required', label: 'Payment Review', count: statusCounts.review, accent: 'text-red-700' },
        ].map((kpi) => {
          const active = statusFilter === kpi.key;
          return (
            <button
              key={kpi.key}
              type="button"
              onClick={() => setStatusFilter(kpi.key)}
              className={`rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-ink text-bone border-ink shadow-sm'
                  : 'bg-paper text-ink border-ink/10 hover:border-ink/30'
              }`}
            >
              <span className={`block text-[11px] uppercase tracking-[0.1em] font-semibold ${active ? 'text-bone/70' : 'text-ink-muted'}`}>
                {kpi.label}
              </span>
              <strong className={`block text-[22px] font-semibold tabular-nums mt-0.5 leading-tight ${active ? 'text-bone' : kpi.accent}`}>
                {kpi.count}
              </strong>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-800 border border-red-200 flex items-center justify-between text-[13px]">
          <span>{error}</span>
          <button type="button" onClick={fetchOrders} className="font-semibold underline cursor-pointer">
            Retry Sync
          </button>
        </div>
      )}

      {/* Full-Width Order List */}
      <div className="rounded-2xl bg-paper border border-ink/10 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-ink/10 bg-stone/60 flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="search"
            placeholder="Search order ref, customer name, or email…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 h-10 px-4 rounded-full bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="h-10 px-4 rounded-full bg-paper border border-ink/15 text-[12.5px] font-medium focus:border-ink focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="needs_dispatch">Needs Dispatch</option>
              <option value="paid">Paid</option>
              <option value="review_required">Review Required</option>
              <option value="cod_pending">COD Pending</option>
              <option value="pending">Pending Payment</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="refunded">Refunded</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort orders"
              className="h-10 px-4 rounded-full bg-paper border border-ink/15 text-[12.5px] font-medium focus:border-ink focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="total-desc">Total (High–Low)</option>
              <option value="total-asc">Total (Low–High)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-ink text-bone text-xs uppercase tracking-[0.1em]">
                <th className="py-3.5 px-5 font-semibold">Order Ref</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold">Date</th>
                <th className="py-3.5 px-4 font-semibold">Items</th>
                <th className="py-3.5 px-4 font-semibold">Payment</th>
                <th className="py-3.5 px-4 font-semibold">Fulfilment</th>
                <th className="py-3.5 px-4 font-semibold text-right">Total</th>
                <th className="py-3.5 px-5 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.08] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-10 text-center text-ink-muted">
                    Loading orders…
                  </td>
                </tr>
              ) : pagedOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-10 text-center text-ink-muted">
                    No orders match the current filters.
                  </td>
                </tr>
              ) : (
                pagedOrders.map((o) => {
                  const itemCount = (o.lines || []).reduce((n, l) => n + (l.qty || 0), 0);
                  const isSelected = selectedOrder?._id === o._id;
                  return (
                    <tr
                      key={o._id}
                      onClick={() => {
                        if (!busy) setSelectedOrder(o);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-stone' : 'hover:bg-stone/70'
                      }`}
                    >
                      <td className="py-3.5 px-5 font-semibold text-ink tabular-nums">{o.orderRef}</td>
                      <td className="py-3.5 px-4">
                        <strong className="font-medium text-ink block">
                          {o.customer?.firstName} {o.customer?.lastName}
                        </strong>
                        <span className="text-xs text-ink-muted">
                          {o.customer?.email} · {o.customer?.city || 'India'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted tabular-nums whitespace-nowrap">
                        {date(o.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-ink-muted tabular-nums">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold uppercase tracking-wide ${
                            PAYMENT_BADGE[o.paymentStatus] || 'bg-stone text-ink border-ink/10'
                          }`}
                        >
                          {o.paymentStatus?.replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold uppercase tracking-wide ${
                            FULFILMENT_BADGE[o.fulfilmentStatus] || 'bg-stone text-ink border-ink/10'
                          }`}
                        >
                          {o.fulfilmentStatus?.replaceAll('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-ink tabular-nums">
                        {money(o.total)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!busy) setSelectedOrder(o);
                          }}
                          className="h-8 px-3.5 rounded-full bg-ink text-bone text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          Manage →
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination
          page={page}
          totalItems={filteredOrders.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>

      {/* Order Detail Popup Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) setSelectedOrder(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${selectedOrder.orderRef}`}
            className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-paper border border-ink/15 p-5 sm:p-7 shadow-2xl flex flex-col gap-5"
          >
            {/* Order Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink/10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
                    {datetime(selectedOrder.createdAt)}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold uppercase ${
                      PAYMENT_BADGE[selectedOrder.paymentStatus] || 'bg-stone text-ink border-ink/10'
                    }`}
                  >
                    {selectedOrder.paymentStatus?.replaceAll('_', ' ')}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold uppercase ${
                      FULFILMENT_BADGE[selectedOrder.fulfilmentStatus] || 'bg-stone text-ink border-ink/10'
                    }`}
                  >
                    {selectedOrder.fulfilmentStatus?.replaceAll('_', ' ')}
                  </span>
                </div>
                <h2 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] text-ink tabular-nums mt-1">
                  {selectedOrder.orderRef}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReconcile}
                  disabled={busy}
                  className="h-9 px-4 rounded-full bg-ink text-bone text-xs font-semibold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
                >
                  Reconcile Sync ↻
                </button>
                {selectedOrder.paymentStatus === 'pending' && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={busy}
                    className="h-9 px-4 rounded-full border border-red-200 bg-red-50 text-red-800 text-xs font-semibold hover:bg-red-100 transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Cancel Reservation
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                  className="w-9 h-9 rounded-full border border-ink/15 bg-stone hover:bg-ink hover:text-bone text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

              {/* Fulfilment Progress Stepper */}
              {activeStepIdx >= 0 && (
                <div className="grid grid-cols-4 gap-2 p-3 rounded-xl bg-stone/60 border border-ink/[0.08]">
                  {STEPS.map((step, idx) => {
                    const done = idx <= activeStepIdx;
                    return (
                      <div key={step} className="flex flex-col gap-1.5">
                        <div className={`h-1.5 rounded-full ${done ? 'bg-ink' : 'bg-ink/15'}`} />
                        <span className={`text-[11px] uppercase tracking-wider font-semibold ${done ? 'text-ink' : 'text-ink-muted'}`}>
                          {idx + 1}. {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recipient & Financial Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-stone/60 border border-ink/[0.08] flex flex-col gap-1 text-[13px]">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-ink-muted font-semibold mb-0.5">
                    Recipient &amp; Address
                  </span>
                  <strong className="text-[14px] text-ink">
                    {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                  </strong>
                  <a href={`mailto:${selectedOrder.customer.email}`} className="text-ink-muted hover:text-ink underline-offset-2 hover:underline">
                    {selectedOrder.customer.email}
                  </a>
                  <a href={`tel:${selectedOrder.customer.phone}`} className="text-ink-muted hover:text-ink tabular-nums">
                    {selectedOrder.customer.phone}
                  </a>
                  <span className="text-ink-muted mt-1 leading-snug">
                    {selectedOrder.customer.streetAddress}
                    {selectedOrder.customer.apartment ? `, ${selectedOrder.customer.apartment}` : ''},{' '}
                    {selectedOrder.customer.city}, {selectedOrder.customer.state}{' '}
                    {selectedOrder.customer.postcode || ''}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-stone/60 border border-ink/[0.08] flex flex-col justify-between gap-1.5 text-[13px]">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-ink-muted font-semibold">
                    Payment &amp; Ledger
                  </span>
                  <div className="flex flex-col gap-1">
                    {selectedOrder.subtotal !== undefined && (
                      <div className="flex justify-between text-ink-muted">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{money(selectedOrder.subtotal)}</span>
                      </div>
                    )}
                    {selectedOrder.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount</span>
                        <span className="tabular-nums">−{money(selectedOrder.discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-baseline pt-1 border-t border-ink/10">
                      <span className="font-semibold text-ink">Total</span>
                      <strong className="text-[20px] font-semibold text-ink tabular-nums">
                        {money(selectedOrder.total)}
                      </strong>
                    </div>
                  </div>
                  <div className="flex justify-between text-[12px] text-ink-muted pt-1">
                    <span>Provider ID</span>
                    <span className="truncate max-w-[160px] tabular-nums font-mono">
                      {selectedOrder.paymentId || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="rounded-xl border border-ink/10 overflow-hidden">
                <div className="px-4 py-2.5 bg-ink text-bone text-[11px] uppercase tracking-[0.1em] font-semibold flex justify-between">
                  <span>Order Items ({selectedOrder.lines.length})</span>
                  <span>Qty &amp; Amount</span>
                </div>
                <div className="divide-y divide-ink/[0.08]">
                  {selectedOrder.lines.map((l, i) => (
                    <div key={i} className="px-4 py-3 flex justify-between items-center text-[13px]">
                      <div>
                        <strong className="font-semibold text-ink block">{l.name}</strong>
                        <span className="text-xs text-ink-muted">
                          Size {l.size} · {money(l.price)} each
                        </span>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-xs block text-ink-muted">× {l.qty}</span>
                        <span className="font-semibold text-ink">{money(l.price * l.qty)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dispatch Controls */}
              {['paid', 'cod_pending'].includes(selectedOrder.paymentStatus) &&
                selectedOrder.fulfilmentStatus !== 'shipped' &&
                selectedOrder.fulfilmentStatus !== 'delivered' && (
                  <form
                    onSubmit={handleShip}
                    className="p-5 rounded-xl bg-stone/60 border border-ink/10 flex flex-col gap-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-xs uppercase tracking-[0.12em] text-ink font-semibold block">
                          Fulfill &amp; Dispatch Package
                        </span>
                        <span className="text-[12px] text-ink-muted">
                          Pack order, generate Shiprocket AWB, or enter manual tracking.
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedOrder.fulfilmentStatus === 'unfulfilled' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={handlePack}
                            className="h-9 px-4 rounded-full border border-ink/20 bg-paper text-xs font-semibold text-ink hover:bg-stone transition-colors cursor-pointer"
                          >
                            Mark Packed
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleAutoDispatch}
                          className="h-9 px-4 rounded-full bg-ink text-bone text-xs font-semibold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
                        >
                          {busy ? 'Creating AWB…' : 'Auto-Create Shipment →'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <input
                        type="text"
                        placeholder="Courier Name (e.g. Blue Dart)"
                        required
                        value={shipData.courier}
                        onChange={(e) => setShipData({ ...shipData, courier: e.target.value })}
                        className="h-10 px-3.5 rounded-xl bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="AWB / Tracking Number"
                        required
                        value={shipData.trackingNumber}
                        onChange={(e) => setShipData({ ...shipData, trackingNumber: e.target.value })}
                        className="h-10 px-3.5 rounded-xl bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="Courier Tracking URL (Optional)"
                      value={shipData.trackingUrl}
                      onChange={(e) => setShipData({ ...shipData, trackingUrl: e.target.value })}
                      className="h-10 px-3.5 rounded-xl bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none"
                    />
                    <button
                      disabled={busy}
                      type="submit"
                      className="h-10 rounded-full bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
                    >
                      {busy ? 'Processing…' : 'Mark as Shipped →'}
                    </button>
                  </form>
                )}

              {/* Dispatched Consignment */}
              {selectedOrder.shipping?.trackingNumber && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col gap-2 text-[13px]">
                  <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-emerald-200">
                    <span className="text-xs uppercase tracking-[0.12em] font-semibold text-emerald-800">
                      Dispatched Consignment
                    </span>
                    {selectedOrder.fulfilmentStatus === 'shipped' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAction('sync-tracking', {})}
                          className="h-8 px-3.5 rounded-full border border-emerald-800 text-emerald-800 hover:bg-emerald-800/10 text-xs font-semibold uppercase cursor-pointer"
                        >
                          Sync Shiprocket ↻
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleDeliver}
                          className="h-8 px-3.5 rounded-full bg-emerald-800 hover:bg-emerald-900 text-bone text-xs font-semibold uppercase cursor-pointer"
                        >
                          Mark Delivered ✓
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-800">Courier</span>
                    <strong className="text-emerald-950">{selectedOrder.shipping.courier}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-800">AWB</span>
                    <a
                      href={selectedOrder.shipping.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-900 underline font-semibold tabular-nums"
                    >
                      {selectedOrder.shipping.trackingNumber} ↗
                    </a>
                  </div>
                  <span className="text-xs text-emerald-700">
                    Dispatched at {datetime(selectedOrder.shipping.dispatchedAt)}
                  </span>
                </div>
              )}

              {/* Returns & Exchanges */}
              {['shipped', 'delivered', 'legacy_fulfilled'].includes(selectedOrder.fulfilmentStatus) && (
                <div className="rounded-xl border border-ink/10 bg-paper p-4 flex flex-col gap-3">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
                    Returns &amp; Exchanges
                  </span>
                  <form onSubmit={handleReturnRequest} className="grid grid-cols-2 lg:grid-cols-5 gap-2 items-end">
                    <label className="text-[12px]">
                      <span className="block text-ink-muted mb-1">Item</span>
                      <select
                        required
                        value={returnData.slug}
                        onChange={(e) =>
                          setReturnData({
                            ...returnData,
                            slug: e.target.value,
                            size: selectedOrder.lines.find((l) => l.slug === e.target.value)?.size || '',
                          })
                        }
                        className="h-9 w-full px-2 border border-ink/15 rounded-lg bg-paper"
                      >
                        <option value="">Choose</option>
                        {selectedOrder.lines?.map((l, j) => (
                          <option key={j} value={l.slug}>
                            {l.name} — {l.size}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[12px]">
                      <span className="block text-ink-muted mb-1">Size</span>
                      <select
                        required
                        value={returnData.size}
                        onChange={(e) => setReturnData({ ...returnData, size: e.target.value })}
                        className="h-9 w-full px-2 border border-ink/15 rounded-lg bg-paper"
                      >
                        <option value="">Size</option>
                        {selectedOrder.lines
                          ?.filter((l) => l.slug === returnData.slug)
                          .map((l) => (
                            <option key={l.size} value={l.size}>
                              {l.size}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="text-[12px]">
                      <span className="block text-ink-muted mb-1">Qty</span>
                      <input
                        type="number"
                        min="1"
                        value={returnData.qty}
                        onChange={(e) => setReturnData({ ...returnData, qty: e.target.value })}
                        className="h-9 w-full border border-ink/15 rounded-lg px-2"
                      />
                    </label>
                    <label className="text-[12px]">
                      <span className="block text-ink-muted mb-1">Reason</span>
                      <input
                        required
                        placeholder="Reason"
                        value={returnData.reason}
                        onChange={(e) => setReturnData({ ...returnData, reason: e.target.value })}
                        className="h-9 w-full border border-ink/15 rounded-lg px-2"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="h-9 rounded-lg bg-ink text-bone text-[12px] font-semibold cursor-pointer"
                    >
                      Request Return
                    </button>
                  </form>
                  {(selectedOrder.returns || []).map((ret) => (
                    <div key={ret._id} className="border-t border-ink/10 pt-3 flex flex-wrap justify-between items-center gap-2 text-[12px]">
                      <div>
                        <strong>
                          {ret.slug} · {ret.size}
                        </strong>
                        <span className="block text-ink-muted">
                          {ret.reason} · Qty {ret.qty}
                        </span>
                      </div>
                      {ret.status === 'requested' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleReturnProcess(ret._id, 'approved')}
                            className="h-8 px-3 border border-ink/20 rounded-lg font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReturnProcess(ret._id, 'rejected')}
                            className="h-8 px-3 rounded-lg text-red-700 font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {ret.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleReturnProcess(ret._id, 'inspected')}
                          className="h-8 px-3 border border-ink/20 rounded-lg font-semibold cursor-pointer"
                        >
                          Mark Inspected
                        </button>
                      )}
                      {ret.status === 'inspected' && (
                        <button
                          type="button"
                          onClick={() => handleReturnProcess(ret._id, 'restocked')}
                          className="h-8 px-3 bg-ink text-bone rounded-lg font-semibold cursor-pointer"
                        >
                          Restock
                        </button>
                      )}
                      {['rejected', 'restocked'].includes(ret.status) && (
                        <strong className="uppercase">{ret.status}</strong>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Refund Console */}
              {['paid', 'review_required', 'partially_refunded'].includes(selectedOrder.paymentStatus) && (
                <div className="p-4 rounded-xl bg-red-50/70 border border-red-200 flex flex-col gap-3">
                  <span className="text-xs uppercase tracking-[0.12em] text-red-800 font-semibold">
                    Refund Console
                  </span>

                  {selectedOrder.refunds && selectedOrder.refunds.length > 0 && (
                    <div className="divide-y divide-red-200">
                      {selectedOrder.refunds.map((r, i) => (
                        <div key={i} className="py-2 flex justify-between items-center text-[13px]">
                          <div>
                            <strong className="text-red-800 tabular-nums">{money(r.amount)}</strong> — {r.reason}
                            <span className="text-xs text-ink-muted block">
                              Ref: {r.providerRefundId || 'Processing…'}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-xs font-semibold uppercase">
                            {r.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleRefund} className="flex flex-col sm:flex-row gap-2.5 items-end pt-2 border-t border-red-200">
                    <label className="w-full sm:w-1/3 flex flex-col gap-1">
                      <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                        Amount (₹)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        max={selectedOrder.total / 100}
                        required
                        placeholder="0.00"
                        value={refundData.amount}
                        onChange={(e) => setRefundData({ ...refundData, amount: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-paper border border-ink/15 text-[13px] tabular-nums"
                      />
                    </label>
                    <label className="w-full sm:flex-1 flex flex-col gap-1">
                      <span className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                        Reason
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Customer cancelled"
                        value={refundData.reason}
                        onChange={(e) => setRefundData({ ...refundData, reason: e.target.value })}
                        className="h-10 px-3 rounded-xl bg-paper border border-ink/15 text-[13px]"
                      />
                    </label>
                    <button
                      disabled={busy}
                      type="submit"
                      className="h-10 px-5 rounded-full bg-red-700 hover:bg-red-800 text-bone text-xs font-semibold uppercase tracking-[0.06em] transition-colors shrink-0 cursor-pointer"
                    >
                      Issue Refund
                    </button>
                  </form>
                </div>
              )}

              {/* Activity Timeline */}
              {Array.isArray(selectedOrder.activityHistory) && selectedOrder.activityHistory.length > 0 && (
                <div className="rounded-xl border border-ink/10 bg-paper p-4">
                  <span className="block text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold mb-2.5">
                    Order Timeline
                  </span>
                  <div className="flex flex-col gap-2">
                    {[...selectedOrder.activityHistory]
                      .reverse()
                      .slice(0, 8)
                      .map((event, i) => (
                        <div key={i} className="flex justify-between gap-3 text-[12px]">
                          <span className="font-medium text-ink capitalize">
                            {event.action.replaceAll('_', ' ')}
                          </span>
                          <span className="text-ink-muted tabular-nums">{datetime(event.timestamp)}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
