import assert from "node:assert/strict";
import test from "node:test";
import { createCompanyFilingsSummary } from "../src/summary.js";
import { company, filings, now } from "./fixtures.js";

test("counts all exact form types within the inclusive last twelve calendar months", () => {
  const result = createCompanyFilingsSummary(
    company,
    {
      ...filings,
      form: ["8-K", "8-K", "4", "10-K/A", "10-Q"],
      filingDate: [
        "2025-12-06",
        "2025-12-05",
        "2026-01-01",
        "2026-12-06",
        "2026-12-07",
      ],
    },
    now,
  );
  assert.deepEqual(result.filingsByForm, { "8-K": 1, "4": 1, "10-K/A": 1 });
  assert.equal(result.latest10KDate, null);
});

test("finds the newest exact 10-K independently of the count window and input order", () => {
  const result = createCompanyFilingsSummary(
    company,
    {
      ...filings,
      form: ["10-K", "10-K/A", "10-K", "20-F", "10-K"],
      filingDate: [
        "2024-06-01",
        "2026-06-01",
        "2025-02-01",
        "2026-01-01",
        "2023-01-01",
      ],
    },
    now,
  );
  assert.equal(result.latest10KDate, "2025-02-01");
  assert.deepEqual(result.filingsByForm, { "10-K/A": 1, "20-F": 1 });
});

test("returns empty counts and a null latest 10-K when there are no filings", () => {
  assert.deepEqual(
    createCompanyFilingsSummary(
      company,
      {
        accessionNumber: [],
        filingDate: [],
        form: [],
        primaryDocument: [],
      },
      now,
    ),
    { company, filingsByForm: {}, latest10KDate: null },
  );
});

test("uses UTC dates and clamps a leap-day cutoff to February 28", () => {
  const result = createCompanyFilingsSummary(
    company,
    {
      ...filings,
      form: ["8-K", "8-K", "8-K", "8-K"],
      filingDate: ["2027-02-27", "2027-02-28", "2028-02-29", "2028-03-01"],
    },
    new Date("2028-03-01T00:30:00+01:00"),
  );
  assert.deepEqual(result.filingsByForm, { "8-K": 2 });
});
