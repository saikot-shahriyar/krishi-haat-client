import type { Metadata } from "next";
import Image from "next/image";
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
          <StaggerContainer inView={false} delayChildren={0.04} staggerChildren={0.1} className="max-w-2xl">
            <StaggerItem y={16}>
              <Badge variant="default" className="mb-4">About KrishiHaat</Badge>
            </StaggerItem>
            <StaggerItem y={24}>
              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                Connecting farms and buyers through trusted harvest pre-orders.
              </h1>
            </StaggerItem>
            <StaggerItem y={22}>
              <p className="mt-5 text-base leading-8 text-muted sm:text-lg">
                KrishiHaat is a farm-to-home harvest pre-order platform that connects buyers directly with verified farmer groups. It makes it easier to discover upcoming harvests, reserve produce in kilograms, and complete payments with confidence.
              </p>
            </StaggerItem>
            <StaggerItem y={20}>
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
            </StaggerItem>
          </StaggerContainer>

          <FadeIn delay={0.2} y={24} scale={0.95} duration={0.65}>
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-muted">
                <Image
                  src="/about-farmers.png"
                  alt="Farmers and buyers connected through KrishiHaat harvest pre-orders"
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">
                KrishiHaat brings farmers, buyers, and platform oversight into one clear pre-order workflow.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <StaggerContainer className="grid gap-8 lg:grid-cols-2" staggerChildren={0.12}>
          <StaggerItem className="h-full">
            <Card className="h-full">
              <CardContent className="p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">The problem</p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Traditional trade can leave both sides behind</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  In many traditional supply chains, middlemen can reduce farmers&apos; earnings while increasing the final cost for buyers. Farmers may also struggle to predict demand before harvest, making planning and pricing harder.
                </p>
              </CardContent>
            </Card>
          </StaggerItem>

          <StaggerItem className="h-full">
            <Card className="h-full border-primary/20 bg-primary-soft/30">
              <CardContent className="p-6 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">The KrishiHaat approach</p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Pre-orders create clarity before harvest</h2>
                <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
                  With KrishiHaat, buyers can pre-order fresh produce directly from the source. Farmers and operator groups gain clearer demand signals and receive payment before harvest, while buyers get transparent batch details and a direct connection to the harvest.
                </p>
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerContainer>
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
