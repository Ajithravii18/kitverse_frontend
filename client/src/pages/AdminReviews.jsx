import React, { useState, useEffect } from 'react';
import AdminPagination from '../components/admin/AdminPagination.jsx';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchReviews = () => {
    setLoading(true);
    setError(null);
    fetch('/api/admin/reviews')
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'Unable to load reviews.');
        return data;
      })
      .then((data) => {
        setReviews(data.reviews || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.generatedDiscount) {
        alert(`Review approved! Automatically generated voucher reward code: ${data.generatedDiscount}`);
      }
      fetchReviews();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = reviews.filter((r) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      ((r.productId && r.productId.name) || '').toLowerCase().includes(searchLower) ||
      ((r.userId && r.userId.email) || '').toLowerCase().includes(searchLower) ||
      (r.text || '').toLowerCase().includes(searchLower);
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-ink/10">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Moderation &amp; Testimonials
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
            Product Reviews
          </h1>
        </div>
        <span className="text-[13px] text-ink-muted tabular-nums">
          Pending Moderation: <strong className="text-ink">{reviews.filter((r) => r.status === 'pending').length}</strong>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by product, reviewer email, or review text..."
          className="h-11 px-4 rounded-xl bg-paper border border-ink/15 text-[13px] flex-1 focus:border-ink focus:outline-none"
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
        />
        <select
          className="h-11 px-4 rounded-xl bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none cursor-pointer"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Only</option>
          <option value="approved">Approved Only</option>
          <option value="rejected">Rejected Only</option>
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-800 text-[13px] border border-red-200 flex justify-between items-center">
          <span>{error}</span>
          <button type="button" onClick={fetchReviews} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-[13px] text-ink-muted">Loading customer reviews…</div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.slice((page - 1) * pageSize, page * pageSize).map((r) => (
            <div
              key={r._id}
              className="p-5 rounded-2xl bg-paper border border-ink/10 flex flex-col md:flex-row justify-between md:items-center gap-4"
            >
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <strong className="text-[15px] font-semibold text-ink">
                    {r.productId?.name || 'Archived Kit'}
                  </strong>
                  <span className="text-[12px] text-ink-muted">· {r.userId?.email}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-ink text-[13px] tracking-wider">
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">({r.rating}/5)</span>
                </div>

                <p className="text-[13px] text-ink-muted leading-relaxed italic bg-stone p-3.5 rounded-xl mt-1">
                  &ldquo;{r.text}&rdquo;
                </p>

                <div className="mt-1">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] ${
                      r.status === 'approved'
                        ? 'bg-ink text-bone'
                        : r.status === 'rejected'
                          ? 'bg-red-50 text-red-800 border border-red-200'
                          : 'bg-stone text-ink-muted border border-ink/10'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {r.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleUpdate(r._id, 'approved')}
                    className="h-10 px-4 rounded-[54px] bg-ink hover:bg-ink text-bone text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Approve (+₹150 Reward)
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => handleUpdate(r._id, 'rejected')}
                    className="h-10 px-4 rounded-[54px] border border-ink/20 bg-paper hover:bg-red-50 hover:border-red-200 hover:text-red-800 text-ink text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
          {!filtered.length && (
            <div className="p-12 text-center text-[13px] text-ink-muted rounded-2xl bg-paper border border-ink/10">
              No reviews found.
            </div>
          )}
          <div className="rounded-2xl bg-paper border border-ink/10 overflow-hidden">
            <AdminPagination
              page={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
