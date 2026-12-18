import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <p className="text-sm font-bold tracking-[0.2em] text-primary">404 · PAGE NOT FOUND</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          This harvest path ends here.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
          The page may have moved, or the address may be incorrect. Let's get you back to KrishiHaat.
        </p>
        <div className="mt-7">
          <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Go to homepage
          </Link>
        </div>
        <Link href="/batches" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
          Explore harvest batches
        </Link>
      </div>
    </main>
  );
}
