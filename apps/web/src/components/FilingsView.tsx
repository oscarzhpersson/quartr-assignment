import { useEffect, useRef, useState } from "react";
import type { CompanyFilingsResponse } from "@repo/types";
import { fetchFilings } from "../lib/api";
import { FilingsTable } from "./FilingsTable";
import { FilingsSkeleton } from "./FilingsSkeleton";
import { Icon } from "./Icon";
import { Pagination } from "./Pagination";

const commonForms = ["10-K", "10-Q", "8-K", "20-F", "6-K", "4"];

export function FilingsView() {
  const [query, setQuery] = useState("");
  const [ticker, setTicker] = useState("");
  const [form, setForm] = useState("");
  const [sort, setSort] = useState<"asc" | "desc">("desc");
  const [data, setData] = useState<CompanyFilingsResponse | null>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const pendingRequest = useRef<AbortController | null>(null);
  const isLoading = status === "loading";
  const forms = [
    ...new Set([
      ...commonForms,
      ...(data?.items.map((filing) => filing.form) ?? []),
      ...(form ? [form] : []),
    ]),
  ];

  useEffect(() => () => pendingRequest.current?.abort(), []);

  async function search(
    searchTicker: string,
    page: number,
    selectedForm = form,
    selectedSort = sort,
  ) {
    pendingRequest.current?.abort();
    const controller = new AbortController();
    pendingRequest.current = controller;
    setTicker(searchTicker);
    setError(null);
    setStatus("loading");

    try {
      const result = await fetchFilings(searchTicker, {
        page,
        form: selectedForm,
        sort: selectedSort,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setData(result);
      setStatus("success");
    } catch (cause: unknown) {
      if (controller.signal.aborted) return;
      setError(
        cause instanceof TypeError
          ? "Could not reach the server. Please try again."
          : cause instanceof Error
            ? cause.message
            : "Could not load filings. Please try again.",
      );
      setStatus("error");
    }
  }

  function submitSearch() {
    const nextTicker = query.trim().toUpperCase();
    if (!nextTicker) {
      setError("Enter a company ticker to search.");
      return;
    }
    setQuery(nextTicker);
    void search(nextTicker, 1);
  }

  function changeForm(nextForm: string) {
    setForm(nextForm);
    if (ticker) void search(ticker, 1, nextForm);
  }

  function changeSort() {
    const nextSort = sort === "desc" ? "asc" : "desc";
    setSort(nextSort);
    if (ticker) void search(ticker, 1, form, nextSort);
  }

  return (
    <div className="flex min-h-[calc(100dvh-8.5rem)] flex-col">
      <div
        className={
          status === "idle"
            ? "flex flex-1 items-center justify-center pb-20"
            : "pb-8 pt-2"
        }
      >
        <div className={status === "idle" ? "w-full max-w-2xl" : "w-full"}>
          <div className={status === "idle" ? "mb-8 text-center" : "mb-6"}>
            {status === "idle" && (
              <span className="mb-5 inline-flex size-14 items-center justify-center rounded-2xl border border-zinc-100 bg-zinc-100 text-zinc-500">
                <Icon name="filings" className="size-6" />
              </span>
            )}
            <h1
              className={
                status === "idle"
                  ? "text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl"
                  : "text-2xl font-semibold tracking-tight text-zinc-950"
              }
            >
              {status === "idle"
                ? "Explore company filings"
                : "Company filings"}
            </h1>
          </div>

          <label htmlFor="ticker-search" className="sr-only">
            Company ticker
          </label>
          <div
            className={`flex items-center gap-3 rounded-2xl border bg-zinc-100/80 px-5 transition-colors focus-within:bg-white focus-within:ring-4 ${error ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100" : "border-transparent focus-within:border-blue-400 focus-within:ring-blue-100/70"}`}
          >
            <Icon name="search" className="size-5 shrink-0 text-zinc-400" />
            <input
              id="ticker-search"
              type="search"
              placeholder="Search by ticker, e.g. AAPL"
              value={query}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "search-error" : "search-hint"}
              className="h-14 min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400"
              onChange={(event) => {
                setQuery(event.target.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  submitSearch();
                }
              }}
            />
          </div>
          {error && (
            <p
              id="search-error"
              role="alert"
              className="mt-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <div
            role="group"
            aria-label="Filter by form type"
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            <span className="mr-1 text-sm text-zinc-500">Form type</span>
            {["", ...forms].map((value) => (
              <button
                key={value}
                type="button"
                disabled={isLoading}
                aria-pressed={form === value}
                onClick={() => changeForm(value)}
                className={
                  form === value
                    ? "filter-chip border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100"
                    : "filter-chip"
                }
              >
                {value || "All forms"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {status !== "idle" && (
        <div className="flex flex-1 flex-col" aria-busy={isLoading}>
          <div className="flex-1">
            {isLoading && <FilingsSkeleton />}
            {status === "success" && data && (
              <FilingsTable data={data} sort={sort} onSortChange={changeSort} />
            )}
          </div>
          {status === "success" && data && (
            <div className="mt-8">
              <Pagination
                data={data}
                onPageChange={(page) => {
                  void search(ticker, page);
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
