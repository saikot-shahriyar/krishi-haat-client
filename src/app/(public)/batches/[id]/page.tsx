import Link from "next/link";
import { Suspense } from "react";
import { SafeImage } from "@/components/ui/safe-image";
import { notFound } from "next/navigation";
import { FadeIn } from "@/components/motion/fade-in";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { PreOrderAction } from "@/components/batches/pre-order-action";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getBatchById, ApiError } from "@/lib/api";
import type { Batch } from "@/types/api";

function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatKg(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatPrice(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value);
}

function getAvailabilityPercent(batch: Batch): number {
  if (!Number.isFinite(batch.totalKg) || batch.totalKg <= 0) return 0;
  const ratio = (Number.isFinite(batch.availableKg) ? batch.availableKg : 0) / batch.totalKg;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

function getStatusBadge(status: Batch["status"]) {
  switch (status) {
    case "open":
      return { label: "Open", variant: "success" as const };
    case "dispatched":
      return { label: "Dispatched", variant: "info" as const };
    case "delivered":
      return { label: "Delivered", variant: "default" as const };
    case "cancelled":
      return { label: "Cancelled", variant: "danger" as const };
  }
}

type PageProps = {
  params: Promise<{ id: string }>;
};

function BatchDetailsFallback() {
  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
      aria-busy="true"
      aria-label="Loading harvest batch details"
    >
      <div className="mb-6 h-5 w-44 animate-pulse rounded bg-surface-muted" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="aspect-[4/3] w-full animate-pulse bg-surface-muted" />
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-24 animate-pulse rounded bg-surface-muted" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />
          </div>

          <Card>
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-surface-muted" />
                  <div className="h-9 w-32 animate-pulse rounded bg-surface-muted" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-surface-muted" />
                  <div className="h-4 w-32 animate-pulse rounded bg-surface-muted" />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-full animate-pulse rounded-full bg-surface-muted" />
                <div className="h-3 w-52 max-w-full animate-pulse rounded bg-surface-muted" />
              </div>

              <div className="mt-6 border-t border-border pt-6">
                <div className="h-12 w-40 max-w-full animate-pulse rounded-md bg-surface-muted" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Card key={index} className="h-full">
            <CardContent className="space-y-4 p-5 sm:p-6">
              <div className="h-5 w-40 animate-pulse rounded bg-surface-muted" />
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, itemIndex) => (
                  <div key={itemIndex} className="space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-surface-muted" />
                    <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export default function BatchDetailsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<BatchDetailsFallback />}>
      <BatchDetails params={params} />
    </Suspense>
  );
}

async function BatchDetails({ params }: PageProps) {
  const { id } = await params;
  const batchId = typeof id === "string" ? id.trim() : "";

  if (!batchId) {
    notFound();
  }

  let batch: Batch;
  try {
    batch = await getBatchById(batchId);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      notFound();
    }

    const message = error instanceof Error ? error.message : "Could not load this harvest batch.";
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-danger">Could not load batch</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">This harvest batch is unavailable right now.</h1>
          <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={`/batches/${encodeURIComponent(batchId)}`} className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              Try again
            </Link>
            <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">
              Back to batches
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const soldOut = batch.availableKg <= 0;
  const availabilityPercent = getAvailabilityPercent(batch);
  const statusBadge = getStatusBadge(batch.status);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-6">
        <Link href="/batches" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <span aria-hidden="true">←</span> Back to harvest batches
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <FadeIn>
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-surface-muted">
              <SafeImage
                src={batch.image}
                alt={batch.title}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <Badge variant="info">{batch.category}</Badge>
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                {soldOut ? <Badge variant="danger">Sold Out</Badge> : null}
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.05}>
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">{batch.cropName}</p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{batch.title}</h1>
              <p className="mt-4 text-sm leading-7 text-muted sm:text-base">{batch.description}</p>
            </div>

            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">Price per kg</p>
                    <p className="mt-1 text-3xl font-bold text-foreground">৳{formatPrice(batch.pricePerKg)}</p>
                  </div>
                  <div className="text-sm text-muted">
                    <p>Delivery charge: <span className="font-semibold text-foreground">৳{formatPrice(batch.deliveryCharge)}</span></p>
                    <p className="mt-1">Minimum order: <span className="font-semibold text-foreground">{formatKg(batch.minOrderKg)} kg</span></p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <p className="font-medium text-foreground">Availability</p>
                    <p className="text-muted">
                      <span className="font-semibold text-foreground">{formatKg(batch.availableKg)}</span> of {formatKg(batch.totalKg)} kg available
                    </p>
                  </div>
                  <div
                    className="mt-3 h-3 w-full overflow-hidden rounded-full bg-surface-muted"
                    role="progressbar"
                    aria-label="Batch availability"
                    aria-valuenow={availabilityPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`h-full rounded-full transition-all ${soldOut ? "bg-danger" : "bg-primary"}`}
                      style={{ width: `${availabilityPercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted">{availabilityPercent}% of total quantity still available.</p>
                </div>

                <div className="mt-6 border-t border-border pt-6">
                  <PreOrderAction
                    batchId={batch._id}
                    minOrderKg={batch.minOrderKg}
                    status={batch.status}
                    availableKg={batch.availableKg}
                    harvestDate={batch.harvestDate}
                    pricePerKg={batch.pricePerKg}
                    deliveryCharge={batch.deliveryCharge}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </FadeIn>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <ScrollReveal>
          <Card className="h-full">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">Harvest details</h2>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted">Crop name</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.cropName}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Category</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.category}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">District</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.district}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Harvest date</dt>
                  <dd className="mt-1 font-medium text-foreground">{formatHarvestDate(batch.harvestDate)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Minimum order quantity</dt>
                  <dd className="mt-1 font-medium text-foreground">{formatKg(batch.minOrderKg)} kg</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Delivery charge</dt>
                  <dd className="mt-1 font-medium text-foreground">৳{formatPrice(batch.deliveryCharge)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <Card className="h-full">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-lg font-bold text-foreground">Operator summary</h2>
              <p className="mt-2 text-sm leading-6 text-muted">This harvest is listed by a KrishiHaat operator.</p>
              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="text-sm text-muted">Farm name</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.farmName || "Not provided"}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Operator name</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.operatorName}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">District</dt>
                  <dd className="mt-1 font-medium text-foreground">{batch.district}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  );
}
