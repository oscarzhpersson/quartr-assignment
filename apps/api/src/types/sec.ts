/**
 * Minimal projections of SEC JSON, not complete schemas or runtime validation.
 * These types belong at the backend's upstream boundary.
 */

/** An entry in https://www.sec.gov/files/company_tickers.json. */
export interface SecCompanyTicker {
  /** Numeric CIK; leading zeros must be added for the submissions endpoint. */
  cik_str: number;
  ticker: string;
  title: string;
}

/** SEC keys this object by numeric strings; it is not an array. */
export type SecCompanyTickersResponse = Record<string, SecCompanyTicker>;

/**
 * Only the filing columns the app needs. The same index in each array describes
 * one filing. Historical submissions files expose these columns at their root.
 */
export interface SecFilingColumns {
  accessionNumber: string[];
  filingDate: string[];
  form: string[];
  primaryDocument: string[];
}

/** A reference to an additional file under data.sec.gov/submissions/. */
export interface SecSubmissionsFile {
  name: string;
  filingCount: number;
  filingFrom: string;
  filingTo: string;
}

/** Fields used from data.sec.gov/submissions/CIK##########.json. */
export interface SecSubmissionsResponse {
  cik: string;
  name: string;
  tickers: string[];
  filings: {
    recent: SecFilingColumns;
    files: SecSubmissionsFile[];
  };
}
