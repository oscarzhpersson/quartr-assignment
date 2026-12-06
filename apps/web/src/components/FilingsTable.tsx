import type { CompanyFilingsResponse } from "@repo/types";

export function FilingsTable({
  data,
  sort = "desc",
  onSortChange,
}: {
  data: CompanyFilingsResponse;
  sort?: "asc" | "desc";
  onSortChange?: () => void;
}) {
  return (
    <section
      aria-labelledby="filings-heading"
      className="surface overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 px-6 py-5">
        <div>
          <h2 id="filings-heading" className="text-lg font-semibold">
            Filings
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            {data.company.name} · {data.company.ticker} · CIK {data.company.cik}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm tabular-nums text-zinc-500">
            Page {data.page} · {data.items.length} of {data.total} filings
          </p>
          {onSortChange && (
            <button
              type="button"
              onClick={onSortChange}
              aria-label={`Sort by ${sort === "desc" ? "oldest" : "newest"} filing date first`}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {sort === "desc" ? "Newest first" : "Oldest first"}
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">Filings for {data.company.name}</caption>
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
            <tr>
              <th
                scope="col"
                aria-sort={sort === "desc" ? "descending" : "ascending"}
                className="px-6 py-3 font-medium"
              >
                Filing date
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Form type
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Accession number
              </th>
              <th scope="col" className="px-6 py-3 text-right font-medium">
                Document
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {data.items.map((filing) => (
              <tr key={filing.accessionNumber} className="hover:bg-zinc-50">
                <td className="whitespace-nowrap px-6 py-4 tabular-nums">
                  <time dateTime={filing.filingDate}>{filing.filingDate}</time>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-block whitespace-nowrap rounded-md bg-zinc-100 px-2 py-1 font-medium text-zinc-700">
                    {filing.form}
                  </span>
                </td>
                <th
                  scope="row"
                  className="whitespace-nowrap px-6 py-4 font-mono font-normal text-zinc-600"
                >
                  {filing.accessionNumber}
                </th>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  {filing.documentUrl ? (
                    <a
                      href={filing.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-blue-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
                    >
                      View document
                      <span className="sr-only">
                        {" "}
                        for {filing.accessionNumber} (opens in a new tab)
                      </span>
                    </a>
                  ) : (
                    <span className="text-zinc-400">Unavailable</span>
                  )}
                </td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-10 text-center text-zinc-500"
                >
                  No filings match this search. Try another form type.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
