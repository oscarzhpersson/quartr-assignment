import type { Company, CompanyFilingsResponse, Filing } from "@repo/types";
import type { SecFilingColumns } from "./types/sec.js";
import { paginate } from "./pagination.js";

export function createFilingsResponse(
  company: Company,
  columns: SecFilingColumns,
  options: {
    page: number;
    pageSize: number;
    form?: string;
    sort: "asc" | "desc";
  },
): CompanyFilingsResponse {
  const { accessionNumber, filingDate, form, primaryDocument } = columns;
  const arrays = [accessionNumber, filingDate, form, primaryDocument];

  if (
    !arrays.every(Array.isArray) ||
    !arrays.every((column) => column.length === accessionNumber.length)
  ) {
    throw new Error("SEC filing columns are missing or have different lengths");
  }

  // Archive paths use the unpadded company CIK and an accession without dashes.
  const archiveBase = `https://www.sec.gov/Archives/edgar/data/${company.cik.replace(/^0+/, "")}`;
  const filings: Filing[] = accessionNumber.map((accession, index) => {
    if (!arrays.every((column) => typeof column[index] === "string")) {
      throw new Error("SEC filing columns contain an invalid value");
    }

    const documentPath = primaryDocument[index]
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    return {
      accessionNumber: accession,
      filingDate: filingDate[index],
      form: form[index],
      documentUrl: `${archiveBase}/${accession.replaceAll("-", "")}/${documentPath}`,
    };
  });

  const filtered = options.form
    ? filings.filter((filing) => filing.form === options.form)
    : filings;

  // SEC dates are YYYY-MM-DD strings, so lexical order is chronological order.
  filtered.sort((a, b) =>
    options.sort === "asc"
      ? a.filingDate.localeCompare(b.filingDate)
      : b.filingDate.localeCompare(a.filingDate),
  );

  return {
    company,
    ...paginate(filtered, options),
  };
}
