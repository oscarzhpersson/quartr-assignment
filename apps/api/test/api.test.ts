import assert from "node:assert/strict";
import type { CompanyFilingsResponse } from "@repo/types";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import test, { type TestContext } from "node:test";
import { app } from "../src/app.js";
import { company, now, submissions, tickers } from "./fixtures.js";

// Keep the real fetch for localhost; only the app's calls to the SEC are mocked.
const clientFetch = globalThis.fetch;

async function startApi(t: TestContext, upstreamStatus = 200) {
  t.mock.timers.enable({ apis: ["Date"], now });
  const upstream = t.mock.method(
    globalThis,
    "fetch",
    async (input: string | URL | Request) => {
      const url = input.toString();
      if (url === "https://www.sec.gov/files/company_tickers.json") {
        return Response.json(tickers);
      }
      const match =
        /^https:\/\/data\.sec\.gov\/submissions\/CIK(\d{10})\.json$/.exec(url);
      assert.ok(match, `Unexpected upstream request: ${url}`);
      return upstreamStatus === 200
        ? Response.json(submissions(match[1]))
        : new Response("Unavailable", { status: upstreamStatus });
    },
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  return {
    request: (path: string) => clientFetch(`http://127.0.0.1:${port}${path}`),
    upstream,
  };
}

test("filings endpoint returns the frontend response shape with filtering and pagination", async (t) => {
  const { request } = await startApi(t);
  const response = await request(
    "/companies/aapl/filings?form=10-k&page=2&pageSize=1&sort=desc",
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    company,
    items: [
      {
        accessionNumber: "0000320193-25-000020",
        filingDate: "2025-11-01",
        form: "10-K",
        documentUrl:
          "https://www.sec.gov/Archives/edgar/data/320193/000032019325000020/annual.htm",
      },
    ],
    page: 2,
    pageSize: 1,
    total: 2,
  });
  const defaults = (await (
    await request("/companies/AAPL/filings")
  ).json()) as CompanyFilingsResponse;
  assert.equal(defaults.page, 1);
  assert.equal(defaults.pageSize, 25);
  assert.equal(defaults.items[0].filingDate, "2026-05-01");
});

test("filings endpoint rejects invalid query parameters before contacting the SEC", async (t) => {
  const { request, upstream } = await startApi(t);
  for (const query of [
    "page=0",
    "page=1.5",
    "pageSize=101",
    "pageSize=-1",
    "page=1&page=2",
    "sort=invalid",
    "form=8-K&form=10-K",
  ]) {
    assert.equal(
      (await request(`/companies/AAPL/filings?${query}`)).status,
      400,
      query,
    );
  }
  assert.equal(upstream.mock.callCount(), 0);
});

test("summary endpoint returns one summary per unique ticker", async (t) => {
  const { request } = await startApi(t);
  const response = await request("/filings/summary?tickers=aapl,GOOGL,AAPL");
  assert.equal(response.status, 200);
  const summary = {
    filingsByForm: { "8-K": 1, "10-Q": 1, "10-K/A": 1, "10-K": 1 },
    latest10KDate: "2026-02-01",
  };
  assert.deepEqual(await response.json(), [
    { company, ...summary },
    {
      company: { cik: "0001652044", name: "Alphabet Inc.", ticker: "GOOGL" },
      ...summary,
    },
  ]);
});

test("summary endpoint rejects missing, empty, and repeated ticker parameters", async (t) => {
  const { request, upstream } = await startApi(t);
  for (const query of [
    "",
    "?tickers=",
    "?tickers=AAPL,,GOOGL",
    "?tickers=AAPL&tickers=GOOGL",
  ]) {
    assert.equal(
      (await request(`/filings/summary${query}`)).status,
      400,
      query,
    );
  }
  assert.equal(upstream.mock.callCount(), 0);
});

test("filings endpoint returns 404 for an unknown ticker", async (t) => {
  const { request } = await startApi(t);
  const response = await request("/companies/UNKNOWN/filings");
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    error: "Company ticker not found",
  });
});

test("both endpoints return an error response when SEC submissions are unavailable", async (t) => {
  const { request } = await startApi(t, 503);
  t.mock.method(console, "error", () => {});
  for (const path of [
    "/companies/AAPL/filings",
    "/filings/summary?tickers=AAPL",
  ]) {
    const response = await request(path);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      error: "Could not retrieve submissions from SEC",
    });
  }
});
