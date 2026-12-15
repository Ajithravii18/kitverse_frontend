import React, { useState, useEffect } from 'react';
import { money } from '../format.js';

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('revenue-desc');

  useEffect(() => {
    fetch('/api/admin/reports/sales')
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'Failed to load report data');
        return data;
      })
      .then((data) => {
        setReport(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setReport(null);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-6 text-[13px] text-ink-muted">
        <div className="w-5 h-5 rounded-full border-2 border-ink border-t-transparent animate-spin" />
        <span>Calculating financial ledgers &amp; unit profitability…</span>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
        {error || 'Failed to load report data (Requires Super Admin privileges).'}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-ink/10">
        <div>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
            Financial Audit &amp; Ledger
          </span>
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-ink leading-none mt-1">
            Sales &amp; Profitability
          </h1>
        </div>
        <span className="text-[13px] text-ink-muted tabular-nums">
          Gross Ledger: <strong className="text-ink">{money(report.totals?.totalGross || 0)}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Gross Revenue</span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-ink my-2 tabular-nums leading-none">
            {money(report.totals?.totalGross || 0)}
          </div>
          <span className="text-xs text-ink-muted">Total Matchday Sales</span>
        </div>

        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Promo Discounts</span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-ink my-2 tabular-nums leading-none">
            −{money(report.totals?.totalDiscounts || 0)}
          </div>
          <span className="text-xs text-ink-muted">Vouchers Redeemed</span>
        </div>

        <div className="rounded-2xl bg-paper p-6 border border-ink/10 flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Refunds Issued</span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-red-700 my-2 tabular-nums leading-none">
            −{money(report.totals?.totalRefunds || 0)}
          </div>
          <span className="text-xs text-ink-muted">Returned Orders</span>
        </div>

        <div className="rounded-2xl bg-ink text-bone p-6 border border-ink flex flex-col justify-between">
          <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">
            Net Profit (After COGS)
          </span>
          <div className="text-[32px] font-semibold tracking-[-0.03em] text-bone my-2 tabular-nums leading-none">
            {report.profit === null ? 'Unavailable' : money(report.profit || 0)}
          </div>
          <span className="text-xs text-ink-muted tabular-nums">
            COGS: {money(report.totals?.totalCost || 0)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-paper border border-ink/10 overflow-hidden">
        <div className="p-4 border-b border-ink/10 bg-stone flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            Product Performance Breakdown
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search product slug..."
              className="h-10 px-4 rounded-full bg-paper border border-ink/15 text-[13px] focus:border-ink focus:outline-none w-56"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="h-10 px-3.5 rounded-full bg-paper border border-ink/15 text-[12px] focus:border-ink focus:outline-none cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="revenue-desc">Revenue (High to Low)</option>
              <option value="revenue-asc">Revenue (Low to High)</option>
              <option value="qty-desc">Units Sold (High to Low)</option>
              <option value="qty-asc">Units Sold (Low to High)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] min-w-[700px]">
            <thead>
              <tr className="bg-ink text-bone text-xs uppercase tracking-[0.1em]">
                <th className="py-3.5 px-5 font-semibold">Product SKU</th>
                <th className="py-3.5 px-4 text-center font-semibold">Units Sold</th>
                <th className="py-3.5 px-4 text-right font-semibold">Gross Revenue</th>
                <th className="py-3.5 px-4 text-right font-semibold">Est. COGS</th>
                <th className="py-3.5 px-5 text-right font-semibold">Gross Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.08]">
              {report.sales
                ?.filter((s) => (s._id?.slug || '').toLowerCase().includes(searchTerm.toLowerCase()))
                .sort((a, b) => {
                  if (sortBy === 'revenue-desc') return b.grossLineRevenue - a.grossLineRevenue;
                  if (sortBy === 'revenue-asc') return a.grossLineRevenue - b.grossLineRevenue;
                  if (sortBy === 'qty-desc') return b.qty - a.qty;
                  if (sortBy === 'qty-asc') return a.qty - b.qty;
                  return 0;
                })
                .map((s, i) => {
                  const margin = s.grossLineRevenue - s.cost;
                  return (
                    <tr key={i} className="hover:bg-stone transition-colors">
                      <td className="py-3.5 px-5">
                        <strong className="font-semibold text-ink block">{s._id.slug}</strong>
                        <span className="text-xs text-ink-muted uppercase">{s._id.productType || 'Jersey'}</span>
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium tabular-nums">{s.qty} units</td>
                      <td className="py-3.5 px-4 text-right font-semibold tabular-nums text-ink">
                        {money(s.grossLineRevenue)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-ink-muted tabular-nums">{money(s.cost)}</td>
                      <td className="py-3.5 px-5 text-right font-semibold text-green-800 tabular-nums">
                        {money(margin)}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
