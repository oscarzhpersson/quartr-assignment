import type { CompanyFilingsResponse } from "@repo/types";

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

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message =
      body &&
      typeof body === "object" &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : "Could not load filings. Please try again.";
    throw new Error(message);
  }

  return (await response.json()) as CompanyFilingsResponse;
}
