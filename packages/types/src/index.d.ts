export interface Company {
  /** CIK padded to ten digits, including leading zeros. */
  cik: string;
  name: string;
  /** The requested ticker; multiple tickers can resolve to the same company. */
  ticker: string;
}

/** A single filing after converting the SEC's parallel arrays into rows. */
export interface Filing {
  accessionNumber: string;
  /** Filing date in YYYY-MM-DD format. */
  filingDate: string;
  /** An open string to support all SEC form types, including amendments. */
  form: string;
  documentUrl: string;
}

/** GET /companies/:ticker/filings. */
export interface CompanyFilingsResponse {
  company: Company;
  items: Filing[];
  /** One-based page number. */
  page: number;
  pageSize: number;
  /** Matching filings after filtering, before pagination. */
  total: number;
}

export interface CompanyFilingsSummary {
  company: Company;
  /** Counts over the last twelve months; absent form types have zero filings. */
  filingsByForm: Partial<Record<string, number>>;
  /** Latest exact 10-K filing date across history; null if none exists. */
  latest10KDate: string | null;
}
