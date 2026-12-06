import { useEffect, useRef, useState } from "react";
import type { CompanyFilingsSummary } from "@repo/types";
import { fetchFilingsSummary } from "../lib/api";
import { FilingsSummaryTable } from "./FilingsSummaryTable";
import { SummarySkeleton } from "./SummarySkeleton";
import { Icon } from "./Icon";

export function SummaryView() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<CompanyFilingsSummary[] | null>(null);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [requestedCount, setRequestedCount] = useState(0);
  const pendingRequest = useRef<AbortController | null>(null);
  const isLoading = status === "loading";

  useEffect(() => () => pendingRequest.current?.abort(), []);

  async function submitSearch() {
    const tickers = [
      ...new Set(query.split(",").map((ticker) => ticker.trim().toUpperCase())),
    ];
    if (tickers.some((ticker) => ticker.length === 0)) {
      setError("Enter one or more tickers, separated by commas.");
      return;
    }

    pendingRequest.current?.abort();
    const controller = new AbortController();
    pendingRequest.current = controller;
    setQuery(tickers.join(", "));
    setRequestedCount(tickers.length);
    setError(null);
    setStatus("loading");

    try {
      const summaries = await fetchFilingsSummary(tickers, controller.signal);
      if (controller.signal.aborted) return;
      setData(summaries);
      setStatus("success");
    } catch (cause: unknown) {
      if (controller.signal.aborted) return;
      setError(
        cause instanceof TypeError
          ? "Could not reach the server. Please try again."
          : cause instanceof Error
            ? cause.message
            : "Could not load summaries. Please try again.",
      );
      setStatus("error");
    }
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
                <Icon name="summary" className="size-6" />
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
                ? "Compare company filings"
                : "Filings summary"}
            </h1>
          </div>
          <label htmlFor="summary-search" className="sr-only">
            Company tickers
          </label>
          <div
            className={`flex items-center gap-3 rounded-2xl border bg-zinc-100/80 px-5 transition-colors focus-within:bg-white focus-within:ring-4 ${error ? "border-red-300 focus-within:border-red-400 focus-within:ring-red-100" : "border-transparent focus-within:border-blue-400 focus-within:ring-blue-100/70"}`}
          >
            <Icon name="search" className="size-5 shrink-0 text-zinc-400" />
            <input
              id="summary-search"
              type="search"
              placeholder="Search tickers, e.g. AAPL, SPOT, JPM"
              value={query}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? "summary-search-error" : "summary-search-hint"
              }
              className="h-14 min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400"
              onChange={(event) => {
                setQuery(event.target.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void submitSearch();
                }
              }}
            />
          </div>
          {error ? (
            <p
              id="summary-search-error"
              role="alert"
              className="mt-3 text-sm text-red-600"
            >
              {error}
            </p>
          ) : (
            <p id="summary-search-hint" className="mt-3 text-sm text-zinc-500">
              Separate tickers with commas and press Enter to compare.
            </p>
          )}
        </div>
      </div>
      {status !== "idle" && (
        <div className="flex-1" aria-busy={isLoading}>
          {isLoading && <SummarySkeleton companies={requestedCount} />}
          {status === "success" && data && <FilingsSummaryTable data={data} />}
        </div>
      )}
    </div>
  );
}
