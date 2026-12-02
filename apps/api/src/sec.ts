import type { Company } from "@repo/types";
import type { SecCompanyTickersResponse } from "./types/sec.js";

export const SEC_HEADERS = {
  "User-Agent": "OscarQuartrAssessment your-email@example.com",
  Accept: "application/json",
};

const COMPANY_TICKERS_URL = "https://www.sec.gov/files/company_tickers.json";
const CACHE_TTL_MS = 24 * 60 * 60 * 1_000;

// Cache the promise too, so simultaneous lookups share a single SEC request.
let companyIndex: Promise<Map<string, Company>> | undefined;
let cacheExpiresAt = 0;

async function fetchCompanyIndex(): Promise<Map<string, Company>> {
  const response = await fetch(COMPANY_TICKERS_URL, {
    headers: SEC_HEADERS,
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`SEC ticker lookup returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as SecCompanyTickersResponse;
  const companies = new Map<string, Company>();

  for (const entry of Object.values(data)) {
    const ticker = entry.ticker.toUpperCase();
    companies.set(ticker, {
      cik: String(entry.cik_str).padStart(10, "0"),
      name: entry.title,
      ticker,
    });
  }

  return companies;
}

export async function findCompanyByTicker(
  ticker: string,
): Promise<Company | undefined> {
  const normalizedTicker = ticker.trim().toUpperCase();

  if (!normalizedTicker) {
    return undefined;
  }

  if (!companyIndex || Date.now() >= cacheExpiresAt) {
    cacheExpiresAt = Date.now() + CACHE_TTL_MS;
    companyIndex = fetchCompanyIndex().catch((error: unknown) => {
      // A failed download must not poison subsequent lookups.
      companyIndex = undefined;
      throw error;
    });
  }

  const companies = await companyIndex;
  return companies.get(normalizedTicker);
}
