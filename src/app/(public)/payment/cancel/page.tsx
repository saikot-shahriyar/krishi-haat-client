"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getMyOrders } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

function CancelContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") ?? "").trim();
  const orderId = (searchParams.get("orderId") ?? "").trim();
  const { data: session, isPending } = authClient.useSession();
  const [batchId, setBatchId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (isPending) return;
      if (!session?.user || (!tranId && !orderId)) return;

      try {
        const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
        const token = tokenResult.data?.token;
        if (tokenResult.error || typeof token !== "string" || !token.trim()) return;
        const orders = await getMyOrders(token);
        if (cancelled) return;
        const order = orders.find((item) => (tranId && item.tranId === tranId) || (orderId && item._id === orderId));
        setBatchId(order?.batchId ?? null);
      } catch {
        // Best-effort lookup only; fallback link remains available.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user, tranId, orderId]);

  const backHref = batchId ? `/batches/${encodeURIComponent(batchId)}` : "/batches";
  const backLabel = batchId ? "Return to batch" : "Browse batches";

  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="p-8 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-warning-soft text-warning" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="size-8"><path d="M12 8v5m0 3h.01M10.3 4.5l-7.4 12.8A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.7l-7.4-12.8a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <p className="mt-5 text-sm font-semibold text-warning">Payment cancelled</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">You cancelled the payment</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The payment process was cancelled and no successful payment was completed. If you still want this harvest, you can return to the batch and try again.
        </p>
        {tranId ? (
          <p className="mt-4 text-xs text-muted">Reference: <span className="font-medium text-foreground break-all">{tranId}</span></p>
        ) : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={backHref} className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            {backLabel}
          </Link>
          {batchId ? (
            <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">
              Browse batches
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentCancelPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<Card className="mx-auto max-w-2xl"><CardContent className="p-8 text-center"><p className="text-sm text-muted">Loading…</p></CardContent></Card>}>
        <CancelContent />
      </Suspense>
    </section>
  );
}
