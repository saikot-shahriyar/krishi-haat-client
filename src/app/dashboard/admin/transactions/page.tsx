"use client";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAdminPayments, getAuthToken } from "@/lib/api";
import type { PaymentRecord } from "@/types/api";

export default function AdminTransactionsPage() {
  const { showToast } = useToast();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);

  const load = useCallback(async (s: string, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const t = await getAuthToken();
      const res = await getAdminPayments(t, { status: s || undefined, page: p, limit: 9 });
      const nextTotalPages = Math.max(1, Number(res.totalPages || 1));
      if (p > nextTotalPages && Number(res.total || 0) > 0) {
        setPage(nextTotalPages);
        return;
      }
      setPayments(res.data.payments);
      setTotalValidRevenue(Number(res.data.totalValidRevenue || 0));
      setTotalPages(nextTotalPages);
      setPage(Number(res.page || p));
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load transactions.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(status, page); },[status, page, load]);

  const fmtDate=(v:string)=>{const d=new Date(v); return Number.isNaN(d.getTime())?"—":d.toLocaleString("en-BD");};

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Admin Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Transactions</h1><p className="mt-2 text-sm text-muted">Review payment records across the platform.</p></div>
      <Button variant="outline" onClick={()=>{ void load(status, page); }} disabled={loading}>Refresh</Button>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm text-muted">Status:</label>
      <select className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm" value={status} onChange={e=>{ setStatus(e.target.value); setPage(1); }}><option value="">All</option><option value="VALID">VALID</option><option value="FAILED">FAILED</option><option value="CANCELLED">CANCELLED</option></select>
      <div className="sm:ml-auto text-sm text-muted">Total valid revenue: <span className="font-semibold text-foreground">৳{totalValidRevenue.toLocaleString("en-BD")}</span></div>
    </div>
    {loading && <div className="h-40 animate-pulse rounded-xl border border-border bg-surface-muted" />}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load transactions</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={()=>{ void load(status, page); }}>Try again</Button></CardContent></Card>}
    {!loading && !error && <div className="overflow-hidden rounded-xl border border-border bg-surface"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
      <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Transaction ID</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Operator</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th></tr></thead>
      <tbody className="divide-y divide-border">{payments.map(p=>(<tr key={p._id}>
        <td className="px-4 py-4 font-mono text-xs text-foreground break-all">{p.tranId}</td>
        <td className="px-4 py-4 text-muted">{p.buyerEmail}</td>
        <td className="px-4 py-4 text-muted">{p.operatorEmail}</td>
        <td className="px-4 py-4 text-muted">{p.cropName}</td>
        <td className="px-4 py-4 font-medium text-foreground">৳{Number(p.amount||0).toLocaleString("en-BD")}</td>
        <td className="px-4 py-4 text-muted">{p.cardType || "Online payment"}</td>
        <td className="px-4 py-4"><Badge variant={p.status==="VALID"?"success":p.status==="FAILED"?"danger":"warning"}>{p.status}</Badge></td>
        <td className="px-4 py-4 text-muted">{fmtDate(p.createdAt)}</td>
      </tr>))}</tbody>
    </table></div>{payments.length===0 && <p className="p-6 text-sm text-muted">No transactions found.</p>}</div>}
    {!loading && !error && payments.length>0 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />}
  </div>;
}
