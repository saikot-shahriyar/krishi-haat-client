"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getMyPayments } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { PaymentRecord, PaymentRecordStatus } from "@/types/api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; payments: PaymentRecord[] };

function formatBdt(amount: number): string {
  if (!Number.isFinite(amount)) return "৳0";
  return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amount)}`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function statusVariant(status: PaymentRecordStatus): "success" | "danger" | "warning" {
  if (status === "VALID") return "success";
  if (status === "FAILED") return "danger";
  return "warning";
}

function statusLabel(status: PaymentRecordStatus): string {
  if (status === "VALID") return "Valid";
  if (status === "FAILED") return "Failed";
  return "Cancelled";
}

function paymentMethodLabel(cardType?: string): string {
  const value = cardType?.trim();
  return value ? value : "Online payment";
}

function PaymentsSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading payment history">
      <div className="hidden overflow-hidden rounded-xl border border-border md:block">
        <div className="border-b border-border bg-surface-muted px-4 py-3">
          <div className="h-4 w-48 animate-pulse rounded bg-border/60" />
        </div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="grid grid-cols-6 gap-4 border-b border-border px-4 py-4 last:border-b-0">
            {[0, 1, 2, 3, 4, 5].map((j) => (
              <div key={j} className="h-4 animate-pulse rounded bg-border/60" />
            ))}
          </div>
        ))}
      </div>
      <div className="space-y-3 md:hidden">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-border bg-surface p-4">
            <div className="h-4 w-32 animate-pulse rounded bg-border/60" />
            <div className="mt-3 h-4 w-48 animate-pulse rounded bg-border/60" />
            <div className="mt-2 h-4 w-40 animate-pulse rounded bg-border/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BuyerPaymentsPage() {
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending || !session?.user) return;
    let cancelled = false;

    void (async () => {
      try {
        const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
        const token = tokenResult.data?.token;
        if (tokenResult.error || typeof token !== "string" || !token.trim()) {
          throw new ApiError("Your session could not be verified. Please sign in again.", 401);
        }

        const payments = await getMyPayments(token);
        if (!cancelled) setState({ status: "ready", payments });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof ApiError ? error.message : "Could not load payment history.";
        setState({ status: "error", message });
        showToast(message, "error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user, reloadKey, showToast]);

  function handleRefresh() {
    setState({ status: "loading" });
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Buyer Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Payment History</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Review your SSLCommerz payment attempts and transaction records for your pre-orders.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={state.status === "loading"}
        >
          Refresh
        </Button>
      </div>

      {state.status === "loading" ? <PaymentsSkeleton /> : null}

      {state.status === "error" ? (
        <Card className="border-danger/20">
          <CardContent className="p-6">
            <p className="text-sm font-semibold text-danger">Could not load payment history</p>
            <p className="mt-2 text-sm leading-6 text-muted">{state.message}</p>
            <div className="mt-4">
              <Button type="button" onClick={handleRefresh}>
                Try again
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {state.status === "ready" && state.payments.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center sm:p-10">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="size-7">
                <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9Z" stroke="currentColor" strokeWidth="1.6" />
                <path d="M3 10h18M7 14h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">No payments yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              When you place and pay for a harvest pre-order, your transaction records will appear here.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {state.status === "ready" && state.payments.length > 0 ? (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border bg-surface md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-left text-sm">
                <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Batch / Crop</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Amount (BDT)</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Transaction ID</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Payment Method</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Transaction Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {state.payments.map((payment) => (
                    <tr key={payment._id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">{payment.cropName || "—"}</p>
                        <p className="mt-1 text-xs text-muted">Order ref: {payment.orderId || "—"}</p>
                      </td>
                      <td className="px-4 py-4 font-medium text-foreground">{formatBdt(payment.amount)}</td>
                      <td className="px-4 py-4">
                        <span className="break-all font-mono text-xs text-foreground sm:text-sm">{payment.tranId}</span>
                      </td>
                      <td className="px-4 py-4 text-muted">{paymentMethodLabel(payment.cardType)}</td>
                      <td className="px-4 py-4">
                        <Badge variant={statusVariant(payment.status)} aria-label={`Payment status: ${statusLabel(payment.status)}`}>
                          {payment.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-muted">{formatDate(payment.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden" aria-label="Payment history cards">
            {state.payments.map((payment) => (
              <Card key={payment._id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{payment.cropName || "Payment record"}</p>
                      <p className="mt-1 text-xs text-muted">Order ref: {payment.orderId || "—"}</p>
                    </div>
                    <Badge variant={statusVariant(payment.status)} aria-label={`Payment status: ${statusLabel(payment.status)}`}>
                      {payment.status}
                    </Badge>
                  </div>

                  <dl className="mt-4 space-y-2 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-muted">Amount (BDT)</dt>
                      <dd className="font-medium text-foreground">{formatBdt(payment.amount)}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-muted">Payment method</dt>
                      <dd className="text-right text-foreground">{paymentMethodLabel(payment.cardType)}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-muted">Transaction date</dt>
                      <dd className="text-right text-foreground">{formatDate(payment.createdAt)}</dd>
                    </div>
                    <div className="border-t border-border pt-2">
                      <dt className="text-muted">Transaction ID</dt>
                      <dd className="mt-1 break-all font-mono text-xs text-foreground">{payment.tranId}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
