import type { Company } from "@repo/types";
import type {
  SecCompanyTickersResponse,
  SecFilingColumns,
  SecSubmissionsResponse,
} from "../src/types/sec.js";

// Synthetic SEC-shaped data; counts and dates are not live company information.
export const now = new Date("2026-12-06T12:00:00Z");
export const company: Company = {
  cik: "0000320193",
  name: "Apple Inc.",
  ticker: "AAPL",
};

export const filings: SecFilingColumns = {
  accessionNumber: [
    "0001193125-26-000010",
    "0000320193-25-000020",
    "0000320193-26-000030",
    "0000320193-26-000040",
    "0000320193-26-000050",
  ],
  filingDate: [
    "2026-03-10",
    "2025-11-01",
    "2026-05-01",
    "2026-01-01",
    "2026-02-01",
  ],
  form: ["8-K", "10-K", "10-Q", "10-K/A", "10-K"],
  primaryDocument: [
    "xslF345X06/filing one.xml",
    "annual.htm",
    "quarter.htm",
    "amended.htm",
    "annual2.htm",
  ],
};

export const tickers: SecCompanyTickersResponse = {
  "0": { cik_str: 320193, ticker: "AAPL", title: "Apple Inc." },
  "1": { cik_str: 1652044, ticker: "GOOGL", title: "Alphabet Inc." },
};

export function submissions(cik: string): SecSubmissionsResponse {
  const entry = Object.values(tickers).find(
    (item) => String(item.cik_str).padStart(10, "0") === cik,
  );
  if (!entry) throw new Error(`Unexpected test CIK: ${cik}`);
  return {
    cik,
    name: entry.title,
    tickers: [entry.ticker],
    filings: { recent: structuredClone(filings), files: [] },
  };
}
