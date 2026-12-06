import type { CompanyFilingsSummary } from "@repo/types";

export function FilingsSummaryTable({
  data,
}: {
  data: CompanyFilingsSummary[];
}) {
  const forms = [
    ...new Set(data.flatMap((summary) => Object.keys(summary.filingsByForm))),
  ].sort();

  return (
    <section
      aria-labelledby="summary-heading"
      className="surface overflow-hidden"
    >
      <div className="border-b border-zinc-200 px-6 py-5">
        <h2 id="summary-heading" className="text-lg font-semibold">
          Filings summary
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Filing counts by form type over the last 12 months.
        </p>
      </div>
      <div
        className="overflow-x-auto"
        role="region"
        aria-label="Company summary comparison"
        tabIndex={0}
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            Compare filing types and latest 10-K dates across companies
          </caption>
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-44 bg-zinc-50 px-6 py-4 font-medium"
              >
                Metric
              </th>
              {data.map((summary) => (
                <th
                  key={summary.company.ticker}
                  scope="col"
                  className="min-w-52 px-5 py-4 text-right align-top font-normal"
                >
                  <span className="block font-semibold text-zinc-900">
                    {summary.company.name}
                  </span>
                  <span className="mt-1 flex flex-col items-end gap-0.5 text-xs leading-4 text-zinc-500">
                    <span>{summary.company.ticker}</span>
                    <span className="whitespace-nowrap">
                      CIK {summary.company.cik}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {data.length > 0 && (
              <tr className="group hover:bg-zinc-50">
                <th
                  scope="row"
                  className="sticky left-0 z-10 whitespace-nowrap bg-white px-6 py-4 font-medium text-zinc-600 group-hover:bg-zinc-50"
                >
                  Latest 10-K date
                </th>
                {data.map((summary) => (
                  <td
                    key={summary.company.ticker}
                    className="whitespace-nowrap px-5 py-4 text-right tabular-nums"
                  >
                    {summary.latest10KDate ? (
                      <time dateTime={summary.latest10KDate}>
                        {summary.latest10KDate}
                      </time>
                    ) : (
                      <span className="text-zinc-500">Not found</span>
                    )}
                  </td>
                ))}
              </tr>
            )}
            {forms.map((form) => (
              <tr key={form} className="group hover:bg-zinc-50">
                <th
                  scope="row"
                  className="sticky left-0 z-10 whitespace-nowrap bg-white px-6 py-4 font-medium text-zinc-600 group-hover:bg-zinc-50"
                >
                  {form}
                </th>
                {data.map((summary) => (
                  <td
                    key={summary.company.ticker}
                    className="px-5 py-4 text-right tabular-nums"
                  >
                    {summary.filingsByForm[form] ?? 0}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={1}
                  className="px-6 py-10 text-center text-zinc-500"
                >
                  No company summaries to display.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
