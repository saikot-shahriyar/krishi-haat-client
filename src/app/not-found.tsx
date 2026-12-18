import Link from "next/link";
import { Button } from "@/components/ui/button";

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
          <Button asChild={undefined} onClick={() => (window.location.href = "/")}>
            Go to homepage
          </Button>
        </div>
        <Link href="/batches" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
          Explore harvest batches
        </Link>
      </div>
    </main>
  );
}
