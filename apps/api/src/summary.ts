import type { Company, CompanyFilingsSummary } from "@repo/types";
import type { SecFilingColumns } from "./types/sec.js";

export function createCompanyFilingsSummary(
  company: Company,
  columns: SecFilingColumns,
  now = new Date(),
): CompanyFilingsSummary {
  const { form, filingDate } = columns;

  if (
    !Array.isArray(form) ||
    !Array.isArray(filingDate) ||
    form.length !== filingDate.length
  ) {
    throw new Error(
      "SEC summary columns are missing or have different lengths",
    );
  }

  const today = now.toISOString().slice(0, 10);
  const cutoff = new Date(now);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
  // Clamp February 29 to February 28 when the preceding year is not a leap year.
  if (cutoff.getUTCMonth() !== now.getUTCMonth()) {
    cutoff.setUTCDate(0);
  }
  const from = cutoff.toISOString().slice(0, 10);

  const counts = new Map<string, number>();
  let latest10KDate: string | null = null;

  for (let index = 0; index < form.length; index++) {
    const formType = form[index];
    const date = filingDate[index];

    if (typeof formType !== "string" || typeof date !== "string") {
      throw new Error("SEC summary columns contain an invalid value");
    }

    if (date > today) {
      continue;
    }

    if (
      formType === "10-K" &&
      (latest10KDate === null || date > latest10KDate)
    ) {
      latest10KDate = date;
    }

    if (date >= from) {
      counts.set(formType, (counts.get(formType) ?? 0) + 1);
    }
  }

  return {
    company,
    filingsByForm: Object.fromEntries(counts),
    latest10KDate,
  };
}
