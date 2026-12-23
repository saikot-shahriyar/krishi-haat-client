import Link from "next/link";
import { Suspense } from "react";
import { BatchCard } from "@/components/batches/batch-card";
import { FadeIn } from "@/components/motion/fade-in";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getBatches } from "@/lib/api";
import type { Batch } from "@/types/api";

const steps = [
  {
    title: "Choose a Harvest",
    description: "Browse open batches by crop, district, and harvest date to find what fits your needs.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
        <path d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M16.2 16.2 21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Pre-order in kg",
    description: "Select the quantity you need and place your pre-order before the harvest is gone.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
        <path d="M7 7h14l-1.2 7.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.6L5.1 4.8A1.8 1.8 0 0 0 3.3 3.5H2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9.5 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM17.5 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: "Pay Securely",
    description: "Complete payment through a trusted gateway with clear pricing and order details.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
        <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 9h18M7 15h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Get It Delivered After Harvest",
    description: "Operators harvest and dispatch your order so fresh produce reaches you as planned.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
        <path d="M3 7h11v8H3V7Zm11 2h3l3 3v3h-6V9Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M7.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
      </svg>
    ),
  },
];

const benefits = [
  {
    title: "Fairer prices",
    description: "Buy closer to the source and understand what you pay for before harvest.",
  },
  {
    title: "Fresh from the field",
    description: "Pre-order produce tied to real harvest batches, not anonymous inventory.",
  },
  {
    title: "Trusted local operators",
    description: "See farm names, districts, harvest dates, and available stock upfront.",
  },
];

async function getLatestOpenBatches(): Promise<{ batches: Batch[]; error: string | null }> {
  try {
    const response = await getBatches({ page: 1, limit: 9, sort: "newest" });
    const batches = (response.data?.batches ?? [])
      .filter((batch) => batch.status === "open" && batch.availableKg > 0)
      .slice(0, 6);
    return { batches, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load latest harvests.";
    return { batches: [], error: message };
  }
}

function LatestHarvestsFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading latest harvests" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="h-full overflow-hidden">
          <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
          <CardContent className="space-y-3 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />
            <div className="mt-4 h-10 w-full animate-pulse rounded-md bg-surface-muted" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function LatestHarvests() {
  const { batches, error } = await getLatestOpenBatches();

  if (error) {
    return (
      <Card className="p-6 sm:p-8">
        <p className="text-sm font-semibold text-danger">Could not load latest harvests</p>
        <p className="mt-2 text-sm leading-6 text-muted">{error}</p>
        <div className="mt-5">
          <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            Browse Harvests
          </Link>
        </div>
      </Card>
    );
  }

  if (batches.length === 0) {
    return (
      <Card className="px-6 py-12 text-center">
        <h3 className="text-xl font-bold text-foreground">No open harvests right now</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          New harvest batches will appear here when operators list available stock. You can still explore the marketplace.
        </p>
        <div className="mt-6">
          <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            View All Harvests
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {batches.map((batch) => (
        <StaggerItem key={batch._id} className="h-full">
          <BatchCard batch={batch} />
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="overflow-hidden border-b border-border bg-gradient-to-b from-primary-soft/60 via-background to-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-20">
          <FadeIn className="max-w-2xl">
            <Badge variant="default" className="mb-4">Farm-to-home pre-order platform</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Fresh harvests,{" "}
              <span className="text-primary">pre-ordered directly</span> from farms.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted sm:text-lg">
              KrishiHaat connects buyers with trusted agricultural operators across Bangladesh. Reserve seasonal produce in kilograms, pay securely, and receive it after harvest.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/batches"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Browse Harvests
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-border-strong bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Sell Your Harvest
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />Open harvest batches</span>
              <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />Secure pre-order payments</span>
              <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />Trusted farm operators</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.1} className="relative">
            <div className="relative mx-auto max-w-xl rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="absolute -right-4 -top-4 hidden rounded-2xl bg-accent-soft px-4 py-3 text-sm font-semibold text-warning shadow-sm sm:block">
                Seasonal &amp; local
              </div>
              <svg viewBox="0 0 520 420" className="h-auto w-full" role="img" aria-label="Illustration of farmland, crops, and a harvest basket">
                <defs>
                  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#eaf5ec" />
                    <stop offset="100%" stopColor="#f7f9f5" />
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="520" height="420" rx="24" fill="url(#sky)" />
                <circle cx="430" cy="92" r="42" fill="#fff1c9" />
                <path d="M0 270C70 250 120 250 180 268C250 290 300 300 360 286C410 274 460 280 520 300V420H0V270Z" fill="#dcebd8" />
                <path d="M0 320C80 300 150 305 220 322C300 342 360 346 430 330C465 322 495 325 520 332V420H0V320Z" fill="#bfd7ba" />
                <g stroke="#7ea77a" strokeWidth="2" strokeLinecap="round">
                  <path d="M80 332c30-50 70-50 100 0" fill="none" />
                  <path d="M190 340c30-50 70-50 100 0" fill="none" />
                  <path d="M300 332c30-50 70-50 100 0" fill="none" />
                  <path d="M410 340c25-42 60-42 85 0" fill="none" />
                </g>
                <g>
                  <path d="M250 320V220" stroke="#6b8f5f" strokeWidth="10" strokeLinecap="round" />
                  <path d="M250 255c-55 0-78-28-78-72 45 0 78 18 78 72Z" fill="#7fb07a" />
                  <path d="M252 235c0-50 28-78 78-78 0 48-26 78-78 78Z" fill="#4f8f5b" />
                  <path d="M250 286c-42 0-62-20-62-56 36 0 62 14 62 56Z" fill="#8ec289" />
                  <path d="M252 276c0-40 22-62 62-62 0 40-22 62-62 62Z" fill="#5ea06a" />
                </g>
                <g>
                  <path d="M120 365h280" stroke="#9a7a55" strokeWidth="10" strokeLinecap="round" />
                  <path d="M160 365l28-78h144l28 78" fill="#d8b07a" stroke="#b07a45" strokeWidth="6" strokeLinejoin="round" />
                  <path d="M205 287l-18 78M260 287v78M315 287l18 78" stroke="#b07a45" strokeWidth="4" />
                  <ellipse cx="260" cy="255" rx="92" ry="28" fill="#f0c98a" stroke="#b07a45" strokeWidth="6" />
                  <circle cx="225" cy="245" r="16" fill="#e07a5f" />
                  <circle cx="255" cy="238" r="16" fill="#f2a65a" />
                  <circle cx="285" cy="242" r="16" fill="#e07a5f" />
                  <circle cx="305" cy="252" r="14" fill="#7fb07a" />
                  <circle cx="210" cy="258" r="14" fill="#7fb07a" />
                </g>
                <g fill="#4f8f5b">
                  <path d="M84 170c18-24 40-24 58 0-18 24-40 24-58 0Z" />
                  <path d="M392 170c18-24 40-24 58 0-18 24-40 24-58 0Z" />
                </g>
              </svg>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-surface-muted p-3">
                  <p className="text-lg font-bold text-foreground">6+</p>
                  <p className="text-xs text-muted">Crop categories</p>
                </div>
                <div className="rounded-xl bg-surface-muted p-3">
                  <p className="text-lg font-bold text-foreground">Kg</p>
                  <p className="text-xs text-muted">Pre-order by quantity</p>
                </div>
                <div className="rounded-xl bg-surface-muted p-3">
                  <p className="text-lg font-bold text-foreground">BD</p>
                  <p className="text-xs text-muted">Across districts</p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Latest Harvests */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <ScrollReveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Latest harvests</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Fresh batches open for pre-order</h2>
              <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
                Discover recently listed open harvests with available stock from operators across the country.
              </p>
            </div>
            <Link href="/batches" className="inline-flex min-h-11 items-center justify-center self-start rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">
              View All Harvests
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-8">
          <Suspense fallback={<LatestHarvestsFallback />}>
            <LatestHarvests />
          </Suspense>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <ScrollReveal className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">How KrishiHaat works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">From farm listing to your doorstep</h2>
            <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
              A simple pre-order flow that helps buyers plan ahead and helps operators sell harvests with confidence.
            </p>
          </ScrollReveal>

          <StaggerContainer className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => (
              <StaggerItem key={step.title} className="h-full">
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                        {step.icon}
                      </span>
                      <span className="text-sm font-bold text-primary/60">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-foreground">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Why buy direct */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <ScrollReveal>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Why buy directly</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">A better way to source fresh produce</h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
              KrishiHaat makes harvest buying more transparent. You see the crop, farm, district, price, and availability before you commit.
            </p>
            <div className="mt-8">
              <Link href="/about" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">
                Learn about KrishiHaat
              </Link>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid gap-4">
            {benefits.map((benefit) => (
              <StaggerItem key={benefit.title}>
                <Card>
                  <CardContent className="flex gap-4 p-5">
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" className="size-5"><path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground">{benefit.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted">{benefit.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </main>
  );
}
