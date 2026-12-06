export function Icon({
  name,
  className = "size-5",
}: {
  name: "search" | "filings" | "summary";
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {name === "search" && (
        <>
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </>
      )}
      {name === "filings" && (
        <>
          <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
          <path d="M14 3v6h6M8 13h8M8 17h5" />
        </>
      )}
      {name === "summary" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M8 16v-4m4 4V8m4 8v-6" />
        </>
      )}
    </svg>
  );
}
