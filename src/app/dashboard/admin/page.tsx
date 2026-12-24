"use client";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAdminAnalytics, getAdminStats, getAuthToken } from "@/lib/api";
import type { AdminAnalytics, AdminStats } from "@/types/api";

function Stat({ label, value }: { label: string; value: string }) {
  return <Card><CardContent className="p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold text-foreground">{value}</p></CardContent></Card>;
}

export default function AdminOverviewPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() { await Promise.resolve(); setError(null);
    try {
      const token = await getAuthToken();
      const [s, a] = await Promise.all([getAdminStats(token), getAdminAnalytics(token)]);
      setStats(s); setAnalytics(a);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load admin dashboard.";
      setError(message);
      showToast(message, "error");
    }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  const maxRevenue = Math.max(1, ...(analytics?.revenueByCategory.map(x => x.totalRevenue) || [1]));

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Admin Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Overview & Analytics</h1><p className="mt-2 text-sm text-muted">Monitor platform activity, users, batches, and revenue.</p></div>
      <Button variant="outline" onClick={() => void load()} disabled={loading}>Refresh</Button>
    </div>
    {loading && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load dashboard</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => void load()}>Try again</Button></CardContent></Card>}

    {!loading && !error && stats && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="Total Users" value={String(stats.totalUsers)} />
      <Stat label="Total Operators" value={`${stats.totalOperators} (${stats.pendingOperators} pending)`} />
      <Stat label="Total Batches" value={String(stats.totalBatches)} />
      <Stat label="Total Revenue (BDT)" value={`৳${stats.totalRevenue.toLocaleString("en-BD")}`} />
    </div>}

    {!loading && !error && analytics && <div className="grid gap-6 lg:grid-cols-2">
      <Card><CardContent className="p-6">
        <h2 className="text-lg font-semibold text-foreground">Revenue by Crop Category</h2>
        <p className="mt-1 text-sm text-muted">Based on valid payment records.</p>
        {analytics.revenueByCategory.length === 0 ? <p className="mt-6 text-sm text-muted">No revenue data yet.</p> : <div className="mt-6 space-y-4">
          {analytics.revenueByCategory.map(item => (
            <div key={item.category}>
              <div className="flex items-center justify-between gap-4 text-sm"><span className="font-medium text-foreground">{item.category}</span><span className="text-muted">৳{item.totalRevenue.toLocaleString("en-BD")} ({item.totalTransactions})</span></div>
              <div className="mt-2 h-3 rounded-full bg-surface-muted overflow-hidden"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, (item.totalRevenue / maxRevenue) * 100)}%` }} /></div>
            </div>
          ))}
        </div>}
      </CardContent></Card>

      <Card><CardContent className="p-6">
        <h2 className="text-lg font-semibold text-foreground">Orders per Month</h2>
        <p className="mt-1 text-sm text-muted">Order volume and amount by month.</p>
        {analytics.ordersPerMonth.length === 0 ? <p className="mt-6 text-sm text-muted">No order data yet.</p> : <div className="mt-6 overflow-x-auto"><table className="min-w-full text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wide text-muted"><th className="py-2 pr-4">Month</th><th className="py-2 pr-4">Orders</th><th className="py-2">Amount (BDT)</th></tr></thead>
          <tbody className="divide-y divide-border">
            {analytics.ordersPerMonth.map((m) => (
              <tr key={`${m.year}-${m.month}`}><td className="py-2 pr-4 text-foreground">{m.year}-{String(m.month).padStart(2,"0")}</td><td className="py-2 pr-4 text-muted">{m.totalOrders}</td><td className="py-2 text-muted">৳{m.totalAmount.toLocaleString("en-BD")}</td></tr>
            ))}
          </tbody>
        </table></div>}
      </CardContent></Card>
    </div>}
  </div>;
}
