import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-primary-soft" aria-hidden="true">
          <svg viewBox="0 0 96 96" className="size-20" fill="none">
            <path d="M48 78V42" stroke="#216b3b" strokeWidth="5" strokeLinecap="round"/>
            <path d="M47 54C25 54 17 42 17 25c18 0 30 8 30 29Z" fill="#70a878"/>
            <path d="M49 45c0-18 11-29 30-29 0 18-10 29-30 29Z" fill="#398653"/>
            <path d="M25 78h46" stroke="#216b3b" strokeWidth="5" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="mt-6 text-sm font-bold tracking-[0.2em] text-primary">404 · PAGE NOT FOUND</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">This harvest path ends here.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">The page may have moved, or the address may be incorrect. Let&apos;s get you back to KrishiHaat.</p>
        <div className="mt-7"><Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Back to Home</Link></div>
        <Link href="/batches" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">Explore harvest batches</Link>
      </div>
    </main>
  );
}
