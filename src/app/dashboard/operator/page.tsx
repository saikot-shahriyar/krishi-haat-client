"use client";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAuthToken, getMyProfile, getOperatorStats } from "@/lib/api";
import type { OperatorStats, ProfileUser } from "@/types/api";

function Stat({ label, value }: { label: string; value: string }) {
  return <Card><CardContent className="p-5"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-2xl font-bold text-foreground">{value}</p></CardContent></Card>;
}

export default function OperatorOverviewPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() { await Promise.resolve(); setError(null);
    try {
      const token = await getAuthToken();
      const [s, p] = await Promise.all([getOperatorStats(token), getMyProfile(token)]);
      setStats(s); setProfile(p);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load dashboard.";
      setError(message);
      showToast(message, "error");
    }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  const verified = profile?.isVerified === true;

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Operator Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Overview</h1><p className="mt-2 text-sm text-muted">Manage your harvest batches and track sales.</p></div>
      <Button variant="outline" onClick={() => void load()} disabled={loading}>Refresh</Button>
    </div>
    {loading && <div className="space-y-4"><div className="h-20 animate-pulse rounded-xl border border-border bg-surface-muted" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div></div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load overview</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => void load()}>Try again</Button></CardContent></Card>}
    {!loading && !error && profile && !verified && <Card className="border-warning/30 bg-warning-soft/30"><CardContent className="p-5"><p className="font-semibold text-foreground">Operator verification pending</p><p className="mt-2 text-sm text-muted">Your operator account is not verified yet. You can view your dashboard, but batch creation and batch management actions are unavailable until an admin verifies your account.</p></CardContent></Card>}
    {!loading && !error && stats && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="Total Batches" value={String(stats.totalBatches)} />
      <Stat label="Open Batches" value={String(stats.openBatches)} />
      <Stat label="Total Kg Sold" value={`${stats.totalKgSold} kg`} />
      <Stat label="Total Revenue (BDT)" value={`৳${stats.totalRevenue.toLocaleString("en-BD")}`} />
    </div>}
  </div>;
}
