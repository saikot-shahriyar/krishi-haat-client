import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how KrishiHaat connects buyers with verified farmer groups through harvest pre-orders, secure payment, and transparent fulfillment.",
};

const workflowSteps = [
  {
    title: "Register with the right role",
    description:
      "Buyers register as Users, and farmer groups register as Operators. Public registration is limited to these two roles.",
  },
  {
    title: "Admin verifies and prepares the platform",
    description:
      "Admins verify Operators and manage the crop list so harvest batches are created against approved crop information.",
  },
  {
    title: "Verified Operators create Harvest Batches",
    description:
      "After verification, Operators list harvest batches with crop, quantity, price, district, and harvest details.",
  },
  {
    title: "Buyers pre-order in kilograms",
    description:
      "Buyers browse open batches and place pre-orders for the quantity they need, based on available stock and minimum order rules.",
  },
  {
    title: "Pay securely through SSLCommerz",
    description:
      "Orders are submitted through the platform’s secure payment flow using SSLCommerz.",
  },
  {
    title: "Validated payment confirms the order",
    description:
      "After payment is validated by the server, the order is confirmed and available stock is reduced safely.",
  },
  {
    title: "Operators fulfill the harvest",
    description:
      "Operators update batch status through the permitted fulfillment stages so buyers can follow progress after harvest.",
  },
];

const stakeholders = [
  {
    role: "User (Buyer)",
    description:
      "Browses harvest batches, places pre-orders, pays securely, tracks orders, and views payment history.",
    points: ["Browse open harvests", "Pre-order in kg", "Track orders and payments"],
  },
  {
    role: "Operator",
    description:
      "Creates and manages harvest batches and handles orders for their own batches after admin verification.",
    points: ["Manage own batches", "Review batch orders", "Update fulfillment status"],
  },
  {
    role: "Admin",
    description:
      "Oversees platform operations by managing crops and users, verifying Operators, and monitoring batches, transactions, and analytics.",
    points: ["Verify Operators", "Manage crops and users", "Monitor platform activity"],
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="overflow-hidden border-b border-border bg-gradient-to-b from-primary-soft/50 via-background to-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-20">
          <FadeIn className="max-w-2xl">
            <Badge variant="default" className="mb-4">About KrishiHaat</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              Connecting farms and buyers through trusted harvest pre-orders.
            </h1>
            <p className="mt-5 text-base leading-8 text-muted sm:text-lg">
              KrishiHaat is a farm-to-home harvest pre-order platform that connects buyers directly with verified farmer groups. It makes it easier to discover upcoming harvests, reserve produce in kilograms, and complete payments with confidence.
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
                Join KrishiHaat
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <svg viewBox="0 0 480 360" className="h-auto w-full" role="img" aria-label="Illustration showing farmers, crops, and buyers connected through KrishiHaat">
                <defs>
                  <linearGradient id="aboutSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#edf6ee" />
                    <stop offset="100%" stopColor="#f7f9f5" />
                  </linearGradient>
                </defs>
                <rect width="480" height="360" rx="24" fill="url(#aboutSky)" />
                <circle cx="400" cy="76" r="34" fill="#fff1c9" />
                <path d="M0 250c55-20 110-18 165 0 70 24 120 24 185 4 45-16 90-15 130 2v104H0V250Z" fill="#d7e8d2" />
                <path d="M0 300c60-18 120-14 180 4 68 20 120 18 180 0 42-13 84-12 120 2v54H0v-60Z" fill="#bcd4b6" />
                <g stroke="#7ea77a" strokeWidth="2.2" strokeLinecap="round" fill="none">
                  <path d="M70 304c28-44 62-44 90 0" />
                  <path d="M185 312c28-44 62-44 90 0" />
                  <path d="M300 304c28-44 62-44 90 0" />
                </g>
                <g>
                  <path d="M238 286V196" stroke="#6b8f5f" strokeWidth="9" strokeLinecap="round" />
                  <path d="M238 228c-48 0-68-24-68-62 40 0 68 16 68 62Z" fill="#7fb07a" />
                  <path d="M240 212c0-44 24-68 68-68 0 42-24 68-68 68Z" fill="#4f8f5b" />
                </g>
                <g transform="translate(92 150)">
                  <circle cx="30" cy="28" r="18" fill="#f2dcc4" />
                  <path d="M8 108c0-30 10-46 30-46s30 16 30 46" fill="#4f8f5b" />
                  <path d="M30 48v18M18 76l12 10 12-10" stroke="#6b5b4b" strokeWidth="4" strokeLinecap="round" />
                </g>
                <g transform="translate(318 148)">
                  <circle cx="30" cy="28" r="18" fill="#f2dcc4" />
                  <path d="M8 108c0-30 10-46 30-46s30 16 30 46" fill="#398653" />
                  <path d="M30 48v18M18 76l12 10 12-10" stroke="#6b5b4b" strokeWidth="4" strokeLinecap="round" />
                </g>
                <g stroke="#216b3b" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 8">
                  <path d="M150 214c28-24 58-24 86 0" fill="none" />
                  <path d="M244 214c28-24 58-24 86 0" fill="none" />
                </g>
              </svg>
              <p className="mt-4 text-sm leading-6 text-muted">
                KrishiHaat brings farmers, buyers, and platform oversight into one clear pre-order workflow.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <ScrollReveal>
            <Card className="h-full">
              <CardContent className="p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">The problem</p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Traditional trade can leave both sides behind</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  In many traditional supply chains, middlemen can reduce farmers&apos; earnings while increasing the final cost for buyers. Farmers may also struggle to predict demand before harvest, making planning and pricing harder.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>

          <ScrollReveal delay={0.05}>
            <Card className="h-full border-primary/20 bg-primary-soft/30">
              <CardContent className="p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">The KrishiHaat approach</p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Pre-orders create clarity before harvest</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  With KrishiHaat, buyers can pre-order fresh produce directly from the source. Farmers and operator groups gain clearer demand signals and receive payment before harvest, while buyers get transparent batch details and a direct connection to the harvest.
                </p>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <ScrollReveal className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">How the platform works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">A clear workflow from listing to fulfillment</h2>
            <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
              Every step is designed to keep harvest listings, orders, and payments transparent for buyers, operators, and admins.
            </p>
          </ScrollReveal>

          <StaggerContainer className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {workflowSteps.map((step, index) => (
              <StaggerItem key={step.title} className="h-full">
                <Card className="h-full">
                  <CardContent className="p-6">
                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
                      {index + 1}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-foreground">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <ScrollReveal className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Who uses KrishiHaat</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Three roles, one connected platform</h2>
          <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
            Each role has clear responsibilities so buyers can order confidently, operators can manage harvests, and admins can keep the platform trustworthy.
          </p>
        </ScrollReveal>

        <StaggerContainer className="mt-10 grid gap-6 lg:grid-cols-3">
          {stakeholders.map((item) => (
            <StaggerItem key={item.role} className="h-full">
              <Card className="h-full">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-foreground">{item.role}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
                  <ul className="mt-5 space-y-3">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-sm text-foreground">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" className="size-3.5"><path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <ScrollReveal className="mt-10">
          <div className="rounded-2xl border border-border bg-primary-soft/30 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
            <div>
              <h2 className="text-xl font-bold text-foreground">Ready to explore fresh harvests?</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Browse open batches or create an account to join the KrishiHaat marketplace.</p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:mt-0 sm:flex-row">
              <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Browse Batches</Link>
              <Link href="/register" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">Create Account</Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
