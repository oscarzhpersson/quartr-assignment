import { Fragment } from "react";
import type { CompanyFilingsResponse } from "@repo/types";

export function Pagination({
  data,
  onPageChange,
}: {
  data: CompanyFilingsResponse;
  onPageChange: (page: number) => void;
}) {
  const { page, pageSize, total } = data;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const pages = [...new Set([1, start, start + 1, start + 2, totalPages])]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav
      aria-label="Filings pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 py-5"
    >
      <p className="text-sm tabular-nums text-zinc-500">
        {total === 0
          ? "0 filings"
          : `${((page - 1) * pageSize + 1).toLocaleString()}–${Math.min(page * pageSize, total).toLocaleString()} of ${total.toLocaleString()} filings`}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="pagination-button px-3"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        {pages.map((value, index) => (
          <Fragment key={value}>
            {index > 0 && value - pages[index - 1] > 1 && (
              <span aria-hidden="true" className="px-1 text-zinc-400">
                …
              </span>
            )}
            <button
              type="button"
              aria-label={`Page ${value}`}
              aria-current={page === value ? "page" : undefined}
              onClick={() => onPageChange(value)}
              className={
                page === value
                  ? "pagination-button border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700"
                  : "pagination-button"
              }
            >
              {value}
            </button>
          </Fragment>
        ))}
        <button
          type="button"
          className="pagination-button px-3"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
