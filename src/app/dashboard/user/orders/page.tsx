"use client";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAuthToken, getMyOrdersFiltered } from "@/lib/api";
import type { Order } from "@/types/api";

const FILTERS = ["All","confirmed","dispatched","delivered","cancelled","failed"] as const;
type Filter = typeof FILTERS[number];
const label = (s: string) => s === "All" ? "All" : s.charAt(0).toUpperCase() + s.slice(1);
const fmtDate = (v: string) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-BD", { year:"numeric", month:"short", day:"numeric" }); };
const fmtBdt = (n: number) => `৳${Number(n||0).toLocaleString("en-BD")}`;
function orderBadge(status: string): "success"|"warning"|"danger"|"info"|"outline" {
  if (status === "delivered" || status === "confirmed") return "success";
  if (status === "dispatched" || status === "pending") return "info";
  if (status === "cancelled" || status === "failed") return "danger";
  return "outline";
}
function payBadge(status: string): "success"|"warning"|"danger"|"outline" {
  if (status === "paid") return "success";
  if (status === "refund_pending") return "warning";
  return "danger";
}

export default function MyOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(f: Filter) {
    await Promise.resolve(); setError(null);
    try { const token = await getAuthToken(); setOrders(await getMyOrdersFiltered(token, f === "All" ? undefined : f)); }
    catch (e) { const message = e instanceof ApiError ? e.message : "Failed to load orders."; setError(message); showToast(message, "error"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(filter); }, [filter]);

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Buyer Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">My Orders</h1><p className="mt-2 text-sm text-muted">Track your harvest pre-orders and delivery status.</p></div>
      <Button variant="outline" onClick={() => { setLoading(true); void load(filter); }} disabled={loading}>Refresh</Button>
    </div>
    <div className="flex flex-wrap gap-2">{FILTERS.map(f => <button key={f} type="button" onClick={()=>{ setLoading(true); setFilter(f); }} className={`rounded-full px-3 py-1.5 text-sm font-medium border ${filter===f?"bg-primary text-primary-foreground border-primary":"border-border text-muted hover:bg-surface-muted"}`}>{label(f)}</button>)}</div>
    {loading && <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-20 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load orders</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => { setLoading(true); void load(filter); }}>Try again</Button></CardContent></Card>}
    {!loading && !error && orders.length === 0 && <Card><CardContent className="p-8 text-center"><h2 className="text-lg font-semibold text-foreground">No orders found</h2><p className="mt-2 text-sm text-muted">No orders match this filter yet.</p></CardContent></Card>}
    {!loading && !error && orders.length > 0 && <>
      <div className="hidden overflow-hidden rounded-xl border border-border bg-surface md:block"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
        <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Farm</th><th className="px-4 py-3">Kg</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Harvest Date</th><th className="px-4 py-3">Order Status</th><th className="px-4 py-3">Payment</th></tr></thead>
        <tbody className="divide-y divide-border">{orders.map(o => <tr key={o._id}>
          <td className="px-4 py-4"><div className="flex items-center gap-3">{o.image ? <img src={o.image} alt="" className="size-12 rounded-md object-cover border border-border" /> : <div className="size-12 rounded-md bg-surface-muted border border-border" />}<div><p className="font-medium text-foreground">{o.batchTitle || o.cropName}</p><p className="text-xs text-muted">{o.cropName}</p></div></div></td>
          <td className="px-4 py-4 text-muted">{o.farmName || "—"}</td>
          <td className="px-4 py-4 text-muted">{o.quantityKg} kg</td>
          <td className="px-4 py-4 font-medium text-foreground">{fmtBdt(o.totalAmount)}</td>
          <td className="px-4 py-4 text-muted">{fmtDate(o.harvestDate)}</td>
          <td className="px-4 py-4"><Badge variant={orderBadge(o.status)}>{label(o.status)}</Badge></td>
          <td className="px-4 py-4"><Badge variant={payBadge(o.paymentStatus)}>{o.paymentStatus === "refund_pending" ? "Refund Pending" : label(o.paymentStatus)}</Badge></td>
        </tr>)}</tbody>
      </table></div></div>
      <div className="space-y-3 md:hidden">{orders.map(o => <Card key={o._id}><CardContent className="p-4 space-y-3">
        <div className="flex gap-3">{o.image ? <img src={o.image} alt="" className="size-16 rounded-md object-cover border border-border" /> : <div className="size-16 rounded-md bg-surface-muted border border-border" />}<div className="min-w-0"><p className="font-semibold text-foreground">{o.batchTitle || o.cropName}</p><p className="text-sm text-muted">{o.farmName || "—"}</p><div className="mt-2 flex flex-wrap gap-2"><Badge variant={orderBadge(o.status)}>{label(o.status)}</Badge><Badge variant={payBadge(o.paymentStatus)}>{o.paymentStatus === "refund_pending" ? "Refund Pending" : label(o.paymentStatus)}</Badge></div></div></div>
        <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-muted">Kg</dt><dd className="text-foreground">{o.quantityKg} kg</dd></div><div><dt className="text-muted">Total</dt><dd className="text-foreground">{fmtBdt(o.totalAmount)}</dd></div><div><dt className="text-muted">Harvest</dt><dd className="text-foreground">{fmtDate(o.harvestDate)}</dd></div></dl>
      </CardContent></Card>)}</div>
    </>}
  </div>;
}
