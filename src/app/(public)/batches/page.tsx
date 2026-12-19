import type { Metadata } from "next";
import { Suspense } from "react";
import { BatchesListing } from "./batches-listing";

export const metadata: Metadata = {
  title: "Harvest Batches",
  description: "Browse open harvest batches from trusted agricultural operators across Bangladesh.",
};

function BatchesFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading harvest batches">
      <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-surface">
            <div className="aspect-[4/3] bg-surface-muted" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-20 rounded bg-surface-muted" />
              <div className="h-5 w-3/4 rounded bg-surface-muted" />
              <div className="h-4 w-1/2 rounded bg-surface-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BatchesPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Harvest Marketplace</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Browse Harvest Batches</h1>
        <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
          Explore open harvest batches from trusted operators. Search by crop or title, filter by category and district, and find the right harvest for your needs.
        </p>
      </div>

      <div className="mt-8">
        <Suspense fallback={<BatchesFallback />}>
          <BatchesListing />
        </Suspense>
      </div>
    </section>
  );
}
