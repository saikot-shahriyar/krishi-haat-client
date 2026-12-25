"use client";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAdminBatches, getAuthToken } from "@/lib/api";
import type { Batch } from "@/types/api";

export default function AdminBatchesPage() {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (s: string, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const t = await getAuthToken();
      const res = await getAdminBatches(t, { status: s || undefined, page: p, limit: 9 });
      const nextTotalPages = Math.max(1, Number(res.totalPages || 1));
      if (p > nextTotalPages && Number(res.total || 0) > 0) {
        setPage(nextTotalPages);
        return;
      }
      setBatches(res.data.batches);
      setTotalPages(nextTotalPages);
      setPage(Number(res.page || p));
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load batches.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(status, page); },[status, page, load]);

  const fmtDate=(v:string)=>{const d=new Date(v); return Number.isNaN(d.getTime())?"—":d.toLocaleDateString("en-BD");};

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Admin Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">All Batches</h1><p className="mt-2 text-sm text-muted">Read-only view of all batches on the platform.</p></div>
      <Button variant="outline" onClick={()=>{ void load(status, page); }} disabled={loading}>Refresh</Button>
    </div>
    <div className="flex items-center gap-2"><label className="text-sm text-muted">Status:</label><select className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm" value={status} onChange={e=>{ setStatus(e.target.value); setPage(1); }}><option value="">All</option><option value="open">Open</option><option value="dispatched">Dispatched</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></div>
    {loading && <div className="h-40 animate-pulse rounded-xl border border-border bg-surface-muted" />}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load batches</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={()=>{ void load(status, page); }}>Try again</Button></CardContent></Card>}
    {!loading && !error && <div className="overflow-hidden rounded-xl border border-border bg-surface"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
      <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Operator</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Harvest Date</th><th className="px-4 py-3">Sold/Total Kg</th><th className="px-4 py-3">Status</th></tr></thead>
      <tbody className="divide-y divide-border">{batches.map(b=>{ const sold=Math.max(0,(b.totalKg||0)-(b.availableKg||0)); return <tr key={b._id}><td className="px-4 py-4 font-medium text-foreground">{b.title}</td><td className="px-4 py-4 text-muted"><div>{b.operatorName || "—"}</div><div className="text-xs">{b.operatorEmail}</div></td><td className="px-4 py-4 text-muted">{b.cropName}</td><td className="px-4 py-4 text-muted">{fmtDate(b.harvestDate)}</td><td className="px-4 py-4 text-muted">{sold} / {b.totalKg} kg</td><td className="px-4 py-4"><Badge variant={b.status==="open"?"success":b.status==="dispatched"?"info":b.status==="delivered"?"outline":"danger"}>{b.status}</Badge></td></tr>;})}</tbody>
    </table></div>{batches.length===0 && <p className="p-6 text-sm text-muted">No batches found.</p>}</div>}
    {!loading && !error && batches.length>0 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />}
  </div>;
}
