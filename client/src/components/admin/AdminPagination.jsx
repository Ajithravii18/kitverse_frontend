import React from 'react';

export default function AdminPagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [8, 15, 30],
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  if (totalItems === 0) return null;

  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-ink/10 bg-stone/40 text-[12px]">
      <div className="flex items-center gap-3">
        <span className="text-ink-muted tabular-nums">
          Showing <strong className="text-ink">{start}–{end}</strong> of <strong className="text-ink">{totalItems}</strong>
        </span>
        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Items per page"
            className="h-7 px-2 rounded-md border border-ink/15 bg-paper text-ink text-[11px] font-medium cursor-pointer"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>{opt} / page</option>
            ))}
          </select>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="h-8 px-3 rounded-lg border border-ink/15 bg-paper text-ink font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          ← Prev
        </button>
        <span className="px-2.5 text-ink-muted tabular-nums">
          Page <strong className="text-ink">{safePage}</strong> / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="h-8 px-3 rounded-lg border border-ink/15 bg-paper text-ink font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
