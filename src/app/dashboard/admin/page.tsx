"use client";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAdminAnalytics, getAdminStats, getAuthToken } from "@/lib/api";
import type { AdminAnalytics, AdminStats } from "@/types/api";

function Stat({ label, value }: { label: string; value: string }) {
  return <Card><CardContent className="p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold text-foreground">{value}</p></CardContent></Card>;
}

function formatBdt(value: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD")}`;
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

  const revenueData = (analytics?.revenueByCategory || []).map((item) => ({
    category: item.category,
    totalRevenue: Number(item.totalRevenue || 0),
    totalTransactions: Number(item.totalTransactions || 0),
  }));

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
      <Stat label="Total Revenue (BDT)" value={formatBdt(stats.totalRevenue)} />
    </div>}

    {!loading && !error && analytics && <div className="grid gap-6 lg:grid-cols-2">
      <Card><CardContent className="p-6">
        <h2 className="text-lg font-semibold text-foreground">Revenue by Crop Category</h2>
        <p className="mt-1 text-sm text-muted">Based on valid payment records.</p>
        {revenueData.length === 0 ? <p className="mt-6 text-sm text-muted">No revenue data yet.</p> : (
          <>
            <div className="mt-6 h-72 w-full" role="img" aria-label="Bar chart showing revenue by crop category in BDT">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 12 }} interval={0} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `৳${Number(value).toLocaleString("en-BD")}`} width={90} />
                  <Tooltip
                    formatter={(value: number | string, name: string, item) => {
                      if (name === "totalRevenue") {
                        const tx = (item?.payload as { totalTransactions?: number } | undefined)?.totalTransactions ?? 0;
                        return [`${formatBdt(Number(value))} (${tx} transactions)`, "Revenue"];
                      }
                      return [value, name];
                    }}
                    labelFormatter={(label) => `Category: ${label}`}
                  />
                  <Bar dataKey="totalRevenue" name="totalRevenue" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="sr-only">
              <table>
                <caption>Revenue by crop category</caption>
                <thead><tr><th>Category</th><th>Revenue (BDT)</th><th>Transactions</th></tr></thead>
                <tbody>
                  {revenueData.map((item) => (
                    <tr key={item.category}><td>{item.category}</td><td>{item.totalRevenue}</td><td>{item.totalTransactions}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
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
