import express from "express";
import type { CompanyFilingsSummary } from "@repo/types";
import { createCompanyFilingsSummary } from "./summary.js";
import { createFilingsResponse } from "./filings.js";
import { parsePagination } from "./pagination.js";
import { CompanyNotFoundError, fetchCompanySubmissions } from "./sec.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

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
    const [{ company, submissions }] = await fetchCompanySubmissions([
      req.params.ticker,
    ]);

    const result = createFilingsResponse(company, submissions.filings.recent, {
      ...pagination,
      form: form?.trim().toUpperCase(),
      sort,
    });

    res.json(result);
  } catch (error: unknown) {
    if (error instanceof CompanyNotFoundError) {
      res.status(404).json({ error: "Company ticker not found" });
      return;
    }

    console.error("An error has occured fetching filings: ", error);

    res.status(502).json({
      error: "Could not retrieve submissions from SEC",
    });
  }
});

app.get("/filings/summary", async (req, res) => {
  try {
    const rawTickers = req.query.tickers;

    if (typeof rawTickers !== "string") {
      res.status(400).json({ error: "Provide tickers" });
      return;
    }

    const tickers = rawTickers.split(",").map((ticker) => ticker.trim());

    if (tickers.some((ticker) => ticker.length === 0)) {
      res.status(400).json({ error: "Tickers must not be empty" });
      return;
    }
    const results = await fetchCompanySubmissions(tickers);
    const now = new Date();
    const summaries: CompanyFilingsSummary[] = results.map(
      ({ company, submissions }) =>
        createCompanyFilingsSummary(company, submissions.filings.recent, now),
    );

    res.json(summaries);
  } catch (error: unknown) {
    console.error("An error has occured summaries: ", error);

    res.status(502).json({
      error: "Could not retrieve submissions from SEC",
    });
  }
});

app.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
