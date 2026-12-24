"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { getMyOrders } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, getSafeNextPath, isAuthRole } from "@/lib/auth-routing";

function friendlyReason(reason: string | null): string {
  switch (reason) {
    case "stock_unavailable_refund_pending":
      return "Payment was validated, but the batch no longer had enough stock. The order was not completed and a refund is pending.";
    case "validation_failed":
      return "The payment could not be validated. No successful order payment was completed.";
    case "order_not_payable":
      return "This order could not be paid in its current state.";
    case "order_state_conflict":
      return "The order could not be completed because of a state conflict. Please check your orders for the latest status.";
    case "payment_failed":
      return "The payment did not complete successfully. Your order was not paid.";
    case "refund_pending":
      return "This payment is marked for refund review. Please check your orders for the latest status.";
    default:
      return "The payment did not complete successfully. Your order was not paid.";
  }
}

function FailContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const tranId = (searchParams.get("tranId") ?? "").trim();
  const orderId = (searchParams.get("orderId") ?? "").trim();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const redirectStartedRef = useRef(false);
  const toastShownRef = useRef<string | null>(null);
  const [batchId, setBatchId] = useState<string | null>(null);

  const role = (session?.user as { role?: unknown } | undefined)?.role;
  const isAuthorizedUser = !isPending && !!session?.user && role === "user";
  const search = searchParams.toString();
  const currentPath = `${pathname}${search ? `?${search}` : ""}`;
  const safeNext = getSafeNextPath(currentPath) ?? pathname;

  useEffect(() => {
    if (isPending || redirectStartedRef.current) return;

    if (!session?.user) {
      redirectStartedRef.current = true;
      router.replace(`/login?next=${encodeURIComponent(safeNext)}`);
      return;
    }

    if (role === "operator" || role === "admin") {
      redirectStartedRef.current = true;
      router.replace(getDashboardPathForRole(role));
      return;
    }

    if (!isAuthRole(role) || role !== "user") {
      redirectStartedRef.current = true;
      router.replace(`/login?next=${encodeURIComponent(safeNext)}`);
    }
  }, [isPending, session?.user, role, router, safeNext]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isAuthorizedUser) return;
      if (!tranId && !orderId) return;

      try {
        const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
        const token = tokenResult.data?.token;
        if (tokenResult.error || typeof token !== "string" || !token.trim()) return;
        const orders = await getMyOrders(token);
        if (cancelled) return;
        const order = orders.find((item) => (tranId && item.tranId === tranId) || (orderId && item._id === orderId));
        if (!cancelled) setBatchId(order?.batchId ?? null);
      } catch {
        // Best-effort lookup only; fallback link remains available.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAuthorizedUser, tranId, orderId]);

  useEffect(() => {
    if (!isAuthorizedUser) return;
    const key = `payment-fail:${reason ?? ""}:${tranId}:${orderId}`;
    if (toastShownRef.current === key) return;
    toastShownRef.current = key;
    showToast("Payment failed. No successful payment was completed.", "error");
  }, [isAuthorizedUser, reason, tranId, orderId, showToast]);

  if (isPending || !isAuthorizedUser) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="p-8 text-center">
          <p className="text-sm text-muted" role="status" aria-live="polite">Checking your account…</p>
        </CardContent>
      </Card>
    );
  }

  const backHref = batchId ? `/batches/${encodeURIComponent(batchId)}` : "/batches";
  const backLabel = batchId ? "Return to batch" : "Browse batches";

  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="p-8 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-danger-soft text-danger" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="size-8"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </div>
        <p className="mt-5 text-sm font-semibold text-danger">Payment failed</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Payment was not completed</h1>
        <p className="mt-3 text-sm leading-6 text-muted">{friendlyReason(reason)}</p>
        {tranId ? (
          <p className="mt-4 text-xs text-muted">Reference: <span className="font-medium text-foreground break-all">{tranId}</span></p>
        ) : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={backHref} className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            {backLabel}
          </Link>
          <Link href="/dashboard/user/orders" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">
            My Orders
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentFailPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<Card className="mx-auto max-w-2xl"><CardContent className="p-8 text-center"><p className="text-sm text-muted">Loading…</p></CardContent></Card>}>
        <FailContent />
      </Suspense>
    </section>
  );
}
