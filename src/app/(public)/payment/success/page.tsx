"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { getMyOrders, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, getSafeNextPath, isAuthRole } from "@/lib/auth-routing";
import type { Order } from "@/types/api";

function formatBdt(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value);
}

function formatKg(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not-found" }
  | { status: "ready"; order: Order };

function SuccessContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tranId = (searchParams.get("tranId") ?? "").trim();
  const orderId = (searchParams.get("orderId") ?? "").trim();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const redirectStartedRef = useRef(false);
  const toastShownRef = useRef<string | null>(null);
  const [state, setState] = useState<LoadState>({ status: "loading" });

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

      if (!tranId && !orderId) {
        setState({ status: "not-found" });
        return;
      }

      try {
        const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
        const token = tokenResult.data?.token;
        if (tokenResult.error || typeof token !== "string" || !token.trim()) {
          if (cancelled) return;
          setState({ status: "error", message: "Could not verify your session. Please sign in and check My Orders." });
          return;
        }

        const orders = await getMyOrders(token);
        if (cancelled) return;

        const order = orders.find((item) => (tranId && item.tranId === tranId) || (orderId && item._id === orderId));
        if (!order) {
          setState({ status: "not-found" });
          return;
        }

        setState({ status: "ready", order });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof ApiError ? error.message : "Could not load order details.";
        setState({ status: "error", message });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [isAuthorizedUser, tranId, orderId]);

  useEffect(() => {
    if (state.status === "loading") return;

    let key = "";
    let message = "";
    let kind: "success" | "error" | "info" = "info";

    if (state.status === "error" || state.status === "not-found") {
      key = `payment-success:${state.status}:${tranId}:${orderId}`;
      message = "Could not confirm order details yet. Please check My Orders.";
      kind = "error";
    } else {
      const confirmed = state.order.status === "confirmed" && state.order.paymentStatus === "paid";
      const refundPending = state.order.paymentStatus === "refund_pending";
      key = `payment-success:ready:${state.order._id}:${state.order.status}:${state.order.paymentStatus}`;
      if (confirmed) {
        message = "Payment successful. Your pre-order is confirmed.";
        kind = "success";
      } else if (refundPending) {
        message = "Payment received, but the order needs review (refund pending).";
        kind = "error";
      } else {
        message = "Order is not confirmed yet. Please check My Orders for the latest status.";
        kind = "error";
      }
    }

    if (!key || toastShownRef.current === key) return;
    toastShownRef.current = key;
    showToast(message, kind);
  }, [state, showToast, tranId, orderId]);

  if (isPending || !isAuthorizedUser) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="p-8 text-center">
          <p className="text-sm text-muted" role="status" aria-live="polite">Checking your account…</p>
        </CardContent>
      </Card>
    );
  }

  if (state.status === "loading") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="p-8 text-center">
          <p className="text-sm text-muted" aria-busy="true">Checking your order details…</p>
        </CardContent>
      </Card>
    );
  }

  if (state.status === "error" || state.status === "not-found") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="p-8 text-center">
          <p className="text-sm font-semibold text-warning">Order confirmation pending</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">We couldn&apos;t confirm the order details yet.</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {state.status === "error"
              ? state.message
              : "We couldn’t find a matching order for this reference. If you completed payment, check My Orders for the authoritative status."}
          </p>
          <p className="mt-3 text-xs text-muted">This page is not proof of successful payment.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/user/orders" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Go to My Orders</Link>
            <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">Browse batches</Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { order } = state;
  const confirmed = order.status === "confirmed" && order.paymentStatus === "paid";
  const refundPending = order.paymentStatus === "refund_pending";

  if (!confirmed) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="p-8 text-center">
          <p className={`text-sm font-semibold ${refundPending ? "text-warning" : "text-warning"}`}>Payment status needs attention</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">
            {refundPending ? "Payment received, but order needs review" : "Order is not confirmed yet"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {refundPending
              ? "The order record shows a refund-pending state. Please check My Orders for the latest authoritative status."
              : "The authoritative order record does not show a confirmed paid order. Please check My Orders for the latest status."}
          </p>
          <div className="mt-6 rounded-xl border border-border bg-surface-muted p-4 text-left text-sm">
            <p><span className="text-muted">Transaction ID:</span> <span className="font-medium text-foreground">{order.tranId}</span></p>
            <p className="mt-2"><span className="text-muted">Order status:</span> <span className="font-medium text-foreground">{order.status}</span></p>
            <p className="mt-2"><span className="text-muted">Payment status:</span> <span className="font-medium text-foreground">{order.paymentStatus}</span></p>
          </div>
          <div className="mt-6">
            <Link href="/dashboard/user/orders" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Go to My Orders</Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="p-8">
        <div className="text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="size-8"><path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <p className="mt-5 text-sm font-semibold text-success">Payment successful</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Your pre-order is confirmed</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Your payment was validated and the order was confirmed. You can track it from your dashboard.
          </p>
        </div>

        <dl className="mt-8 grid gap-4 rounded-xl border border-border bg-surface-muted p-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Batch</dt>
            <dd className="mt-1 font-medium text-foreground">{order.batchTitle}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Crop</dt>
            <dd className="mt-1 font-medium text-foreground">{order.cropName}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Ordered quantity</dt>
            <dd className="mt-1 font-medium text-foreground">{formatKg(order.quantityKg)} kg</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Total amount</dt>
            <dd className="mt-1 font-medium text-foreground">৳{formatBdt(order.totalAmount)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm text-muted">Transaction ID</dt>
            <dd className="mt-1 break-all font-medium text-foreground">{order.tranId}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/dashboard/user/orders" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Go to My Orders</Link>
          <Link href="/batches" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-foreground hover:bg-surface-muted">Browse more harvests</Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentSuccessPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<Card className="mx-auto max-w-2xl"><CardContent className="p-8 text-center"><p className="text-sm text-muted">Loading…</p></CardContent></Card>}>
        <SuccessContent />
      </Suspense>
    </section>
  );
}
