import express from "express";
import { createFilingsResponse } from "./filings.js";
import { parsePagination } from "./pagination.js";
import { findCompanyByTicker, SEC_HEADERS } from "./sec.js";
import type { SecSubmissionsResponse } from "./types/sec.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

const SEC_BASE_URL = "https://data.sec.gov/submissions/";

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/companies/:ticker/filings", async (req, res) => {
  const pagination = parsePagination(req.query.page, req.query.pageSize);
  const { form, sort = "desc" } = req.query;

  if (
    !pagination ||
    (form !== undefined && typeof form !== "string") ||
    (sort !== "asc" && sort !== "desc")
  ) {
    res.status(400).json({
      error:
        "Use positive integer page and pageSize values (pageSize max 100), a single form, and sort=asc or desc",
    });
    return;
  }

  try {
    const company = await findCompanyByTicker(req.params.ticker);

    if (!company) {
      res.status(404).json({ error: "Company ticker not found" });
      return;
    }

    const response = await fetch(`${SEC_BASE_URL}CIK${company.cik}.json`, {
      headers: SEC_HEADERS,
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`SEC returned HTTP ${response.status}`);
    }

    const data = (await response.json()) as SecSubmissionsResponse;

    const result = createFilingsResponse(company, data.filings.recent, {
      ...pagination,
      form: form?.trim().toUpperCase(),
      sort,
    });

    res.json(result);
  } catch (error: unknown) {
    console.error("An error has occured fetching filings: ", error);

    res.status(502).json({
      error: "Could not retrieve submissions from SEC",
    });
  }
});

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
