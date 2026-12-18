export default function Loading() {
  return (
    <main
      aria-label="Loading page"
      aria-busy="true"
      className="mx-auto w-full max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="h-8 w-48 rounded-md bg-surface-muted" />
      <div className="mt-4 h-4 w-72 max-w-full rounded bg-surface-muted" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-xl border border-border bg-surface p-5">
            <div className="h-36 rounded-lg bg-surface-muted" />
            <div className="mt-4 h-5 w-3/4 rounded bg-surface-muted" />
            <div className="mt-3 h-4 w-1/2 rounded bg-surface-muted" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading content. Please wait.</span>
    </main>
  );
}
