import React from 'react';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);

  return pages;
}

export function ShopPagination({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [12, 24, 48],
}) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);
  const pageNumbers = getPageNumbers(safePage, totalPages);

  return (
    <nav
      aria-label="Shop pagination"
      className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-black/[0.08] bg-white px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[12.5px] text-[#6e6e6e] tabular-nums">
          Showing <strong className="font-semibold text-[#0a0a0a]">{start}–{end}</strong> of{' '}
          <strong className="font-semibold text-[#0a0a0a]">{totalItems}</strong>
        </span>

        {onPageSizeChange && (
          <label className="flex items-center gap-1.5">
            <span className="sr-only">Items per page</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Items per page"
              className="h-8 rounded-full border border-black/[0.1] bg-[#fafafa] px-3 text-[12px] font-medium text-[#0a0a0a] focus:border-[#0a0a0a] focus:outline-none cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / page
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
            className="inline-flex h-9 max-md:min-h-[40px] items-center justify-center rounded-full border border-black/[0.1] bg-white px-3.5 text-[12px] font-medium text-[#0a0a0a] transition-colors hover:bg-black/[0.04] disabled:opacity-35 disabled:hover:bg-white cursor-pointer disabled:cursor-default"
          >
            ← Prev
          </button>

          <div className="flex items-center gap-1">
            {pageNumbers.map((item) => {
              if (typeof item !== 'number') {
                return (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="px-1.5 text-[12px] text-[#6e6e6e] select-none"
                  >
                    …
                  </span>
                );
              }
              const active = item === safePage;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-label={`Page ${item}`}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex h-9 w-9 max-md:min-h-[40px] max-md:min-w-[40px] items-center justify-center rounded-full text-[12px] font-medium tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0e0e0e] text-white'
                      : 'border border-black/[0.1] bg-white text-[#0a0a0a] hover:bg-black/[0.04]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
            className="inline-flex h-9 max-md:min-h-[40px] items-center justify-center rounded-full border border-black/[0.1] bg-white px-3.5 text-[12px] font-medium text-[#0a0a0a] transition-colors hover:bg-black/[0.04] disabled:opacity-35 disabled:hover:bg-white cursor-pointer disabled:cursor-default"
          >
            Next →
          </button>
        </div>
      )}
    </nav>
  );
}

export default ShopPagination;
