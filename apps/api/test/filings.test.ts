import assert from "node:assert/strict";
import test from "node:test";
import { createFilingsResponse } from "../src/filings.js";
import { company, filings } from "./fixtures.js";

const options = { page: 1, pageSize: 25, sort: "desc" } as const;

test("maps filing rows and constructs archive URLs with the company CIK", () => {
  const result = createFilingsResponse(company, filings, options);
  assert.deepEqual(result.company, company);
  assert.equal(result.total, 5);
  assert.deepEqual(result.items[1], {
    accessionNumber: "0001193125-26-000010",
    filingDate: "2026-03-10",
    form: "8-K",
    documentUrl:
      "https://www.sec.gov/Archives/edgar/data/320193/000119312526000010/xslF345X06/filing%20one.xml",
  });
});

test("filters exact forms and sorts before paginating; total includes all matches", () => {
  const result = createFilingsResponse(company, filings, {
    page: 2,
    pageSize: 1,
    form: "10-K",
    sort: "desc",
  });
  assert.equal(result.total, 2);
  assert.equal(result.page, 2);
  assert.equal(result.pageSize, 1);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].filingDate, "2025-11-01");
  const ascending = createFilingsResponse(company, filings, {
    page: 1,
    pageSize: 1,
    form: "10-K",
    sort: "asc",
  });
  assert.equal(ascending.items[0].filingDate, "2025-11-01");
});

test("returns empty items for unmatched forms and pages beyond the results", () => {
  const noMatches = createFilingsResponse(company, filings, {
    ...options,
    form: "6-K",
  });
  assert.deepEqual(noMatches.items, []);
  assert.equal(noMatches.total, 0);
  const beyond = createFilingsResponse(company, filings, {
    ...options,
    page: 10,
  });
  assert.deepEqual(beyond.items, []);
  assert.equal(beyond.total, 5);
});

test("rejects mismatched upstream columns instead of pairing incorrect data", () => {
  assert.throws(
    () => createFilingsResponse(company, { ...filings, form: [] }, options),
    /different lengths/,
  );
});
