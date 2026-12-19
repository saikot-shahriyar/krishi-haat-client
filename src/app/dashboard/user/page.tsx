"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiError, getAuthToken, getMyOverview } from "@/lib/api";
import type { UserOverview } from "@/types/api";

function Stat({ label, value }: { label: string; value: string }) {
  return <Card><CardContent className="p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold text-foreground">{value}</p></CardContent></Card>;
}

export default function UserOverviewPage() {
  const [data, setData] = useState<UserOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() { await Promise.resolve(); setError(null);
    try { const token = await getAuthToken(); setData(await getMyOverview(token)); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load overview."); }
    finally { setLoading(false); }
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Buyer Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Overview</h1><p className="mt-2 text-sm text-muted">Track your pre-orders, active deliveries, and spending.</p></div>
      <Button variant="outline" onClick={() => void load()} disabled={loading}>Refresh</Button>
    </div>
    {loading && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load overview</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => void load()}>Try again</Button></CardContent></Card>}
    {data && !loading && <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Orders" value={String(data.totalOrders)} />
        <Stat label="Active Orders" value={String(data.activeOrders)} />
        <Stat label="Total Kg Purchased" value={`${data.totalKgPurchased} kg`} />
        <Stat label="Total Spent (BDT)" value={`৳${data.totalSpent.toLocaleString("en-BD")}`} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard/user/orders" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">View My Orders</Link>
        <Link href="/dashboard/user/payments" className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-muted">Payment History</Link>
      </div>
    </>}
  </div>;
}
