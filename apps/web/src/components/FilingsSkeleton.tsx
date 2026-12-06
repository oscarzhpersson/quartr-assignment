export function FilingsSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading filings"
      className="surface overflow-hidden"
    >
      <span className="sr-only">Loading company filings.</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="space-y-3 border-b border-zinc-100 p-6">
          <div className="h-5 w-44 rounded-lg bg-zinc-200" />
          <div className="h-4 w-64 max-w-full rounded-lg bg-zinc-100" />
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[40rem]">
            <div className="grid grid-cols-4 gap-8 bg-zinc-50 px-6 py-4">
              {[0, 1, 2, 3].map((column) => (
                <div key={column} className="h-3 w-20 rounded bg-zinc-200" />
              ))}
            </div>
            {[0, 1, 2, 3, 4, 5, 6].map((row) => (
              <div
                key={row}
                className="grid grid-cols-4 gap-8 border-t border-zinc-100 px-6 py-5"
              >
                <div className="h-4 w-24 rounded bg-zinc-100" />
                <div className="h-5 w-14 rounded-md bg-zinc-100" />
                <div className="h-4 w-32 rounded bg-zinc-100" />
                <div className="ml-auto h-4 w-20 rounded bg-zinc-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
