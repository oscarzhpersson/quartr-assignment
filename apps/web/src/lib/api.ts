import type {
  CompanyFilingsResponse,
  CompanyFilingsSummary,
} from "@repo/types";

export async function fetchFilings(
  ticker: string,
  options: {
    page: number;
    form: string;
    sort: "asc" | "desc";
    signal: AbortSignal;
  },
): Promise<CompanyFilingsResponse> {
  const query = new URLSearchParams({
    page: String(options.page),
    pageSize: "25",
    sort: options.sort,
  });
  if (options.form) query.set("form", options.form);

  const response = await fetch(
    `/companies/${encodeURIComponent(ticker)}/filings?${query}`,
    {
      headers: { Accept: "application/json" },
      signal: options.signal,
    },
  );

  return readResponse<CompanyFilingsResponse>(
    response,
    "Could not load filings. Please try again.",
  );
}

export async function fetchFilingsSummary(
  tickers: readonly string[],
  signal: AbortSignal,
): Promise<CompanyFilingsSummary[]> {
  const query = new URLSearchParams({ tickers: tickers.join(",") });
  const response = await fetch(`/filings/summary?${query}`, {
    headers: { Accept: "application/json" },
    signal,
  });
  return readResponse<CompanyFilingsSummary[]>(
    response,
    "Could not load summaries. Please try again.",
  );
}

async function readResponse<T>(
  response: Response,
  fallback: string,
): Promise<T> {
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      body &&
      typeof body === "object" &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : fallback;
    throw new Error(message);
  }
  return (await response.json()) as T;
}
