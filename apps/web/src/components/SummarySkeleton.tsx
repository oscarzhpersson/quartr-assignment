export function SummarySkeleton({ companies }: { companies: number }) {
  const columns = Array.from(
    { length: Math.max(1, Math.min(companies, 6)) },
    (_, index) => index,
  );

  return (
    <section
      role="status"
      aria-label="Loading company summaries"
      className="surface overflow-hidden"
    >
      <span className="sr-only">
        Loading summaries for {companies}{" "}
        {companies === 1 ? "company" : "companies"}.
      </span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="space-y-3 border-b border-zinc-100 p-6">
          <div className="h-5 w-40 rounded-lg bg-zinc-200" />
          <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50">
              <tr>
                <th className="min-w-44 px-6 py-4">
                  <div className="h-4 w-16 rounded bg-zinc-200" />
                </th>
                {columns.map((column) => (
                  <th key={column} className="min-w-52 px-5 py-4">
                    <div className="ml-auto h-4 w-32 rounded bg-zinc-200" />
                    <div className="mt-3 ml-auto h-3 w-16 rounded bg-zinc-100" />
                    <div className="mt-2 ml-auto h-3 w-24 rounded bg-zinc-100" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row} className="border-t border-zinc-100">
                  <td className="px-6 py-4">
                    <div className="h-4 w-20 rounded bg-zinc-100" />
                  </td>
                  {columns.map((column) => (
                    <td key={column} className="px-5 py-4">
                      <div className="ml-auto h-4 w-12 rounded bg-zinc-100" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
