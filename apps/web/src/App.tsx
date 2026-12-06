import { useEffect, useState } from "react";
import { FilingsView } from "./components/FilingsView";
import { SummaryView } from "./components/SummaryView";
import { Icon } from "./components/Icon";

type View = "filings" | "summary";
const views = [
  { type: "filings", label: "Company filings", icon: "filings" },
  { type: "summary", label: "Filings summary", icon: "summary" },
] as const;

function readView(): View {
  return new URLSearchParams(window.location.search).get("type") === "summary"
    ? "summary"
    : "filings";
}

function viewUrl(type: View) {
  const url = new URL(window.location.href);
  url.searchParams.set("type", type);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function App() {
  const [view, setView] = useState<View>(readView);

  useEffect(() => {
    window.history.replaceState(null, "", viewUrl(readView()));
    const onPopState = () => setView(readView());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = `${view === "filings" ? "Company filings" : "Filings summary"} | SEC Explorer`;
  }, [view]);

  return (
    <div className="min-h-dvh bg-zinc-100 font-sans text-zinc-900">
      <aside className="z-10 flex flex-col gap-1 p-3 md:fixed md:inset-y-0 md:w-56">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-lg font-semibold text-white">
            Q
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">SEC Explorer</p>
          </div>
        </div>
        <nav
          aria-label="Main navigation"
          className="mt-4 flex gap-1 md:mt-7 md:flex-col"
        >
          {views.map((item) => (
            <a
              key={item.type}
              href={viewUrl(item.type)}
              aria-current={view === item.type ? "page" : undefined}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                if (view === item.type) return;
                window.history.pushState(null, "", viewUrl(item.type));
                setView(item.type);
              }}
              className={`flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${view === item.type ? "bg-white text-blue-700 shadow-sm ring-1 ring-zinc-200/50" : "text-zinc-500 hover:bg-white/70 hover:text-zinc-900"}`}
            >
              <Icon name={item.icon} className="size-4.5 shrink-0" />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-zinc-200 px-2 pt-4 md:block">
          <p className="text-sm text-zinc-500">Public company data</p>
          <p className="mt-1 text-sm text-zinc-400">Sourced from SEC EDGAR</p>
        </div>
      </aside>

      <main className="min-w-0 p-2 md:ml-56 md:p-3 md:pl-0">
        <div className="min-h-[calc(100dvh-1.5rem)] rounded-2xl border border-zinc-200/70 bg-white px-4 py-4 shadow-sm sm:px-5">
          <div className="mx-auto max-w-6xl">
            <div hidden={view !== "filings"}>
              <FilingsView />
            </div>
            <div hidden={view !== "summary"}>
              <SummaryView />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
