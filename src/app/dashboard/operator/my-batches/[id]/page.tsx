"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAuthToken, getBatchOrders } from "@/lib/api";
import type { BatchOrdersSummary, Order } from "@/types/api";

function fmtBdt(n:number){ return `৳${Number(n||0).toLocaleString("en-BD")}`; }
function label(s:string){ return s==="refund_pending"?"Refund Pending": s.charAt(0).toUpperCase()+s.slice(1); }
function orderVariant(s:string):"success"|"warning"|"danger"|"info"|"outline"{ if(s==="confirmed"||s==="delivered") return "success"; if(s==="dispatched"||s==="pending") return "info"; if(s==="failed"||s==="cancelled") return "danger"; return "outline"; }
function payVariant(s:string):"success"|"warning"|"danger"|"outline"{ if(s==="paid") return "success"; if(s==="refund_pending") return "warning"; return "danger"; }

export default function BatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : "";
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<BatchOrdersSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(){
    if(!id) return;
    await Promise.resolve();
    setError(null);
    try{ const t=await getAuthToken(); const res = await getBatchOrders(t, id); setOrders(res.orders); setSummary(res.summary); }
    catch(e){ const message = e instanceof ApiError ? e.message : "Failed to load batch orders."; setError(message); showToast(message, "error"); }
    finally{ setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(); }, [id]);

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Operator Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Batch Orders</h1><p className="mt-2 text-sm text-muted">Review orders placed for this batch.</p></div>
      <div className="flex gap-2"><Link href="/dashboard/operator/my-batches" className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-surface-muted">Back to My Batches</Link><Button variant="outline" onClick={()=>void load()} disabled={loading}>Refresh</Button></div>
    </div>

    {loading && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load batch orders</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={()=>void load()}>Try again</Button></CardContent></Card>}

    {!loading && !error && summary && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card><CardContent className="p-5"><p className="text-sm text-muted">Total Orders</p><p className="mt-2 text-2xl font-bold text-foreground">{summary.totalOrders}</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted">Total Kg Sold</p><p className="mt-2 text-2xl font-bold text-foreground">{summary.totalKgSold} kg</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted">Kg Left</p><p className="mt-2 text-2xl font-bold text-foreground">{summary.kgLeft} kg</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted">Revenue (BDT)</p><p className="mt-2 text-2xl font-bold text-foreground">{fmtBdt(summary.revenue)}</p></CardContent></Card>
    </div>}

    {!loading && !error && orders.length===0 && <Card><CardContent className="p-8 text-center"><h2 className="text-lg font-semibold text-foreground">No orders for this batch yet</h2><p className="mt-2 text-sm text-muted">Orders will appear here when buyers place them.</p></CardContent></Card>}

    {!loading && !error && orders.length>0 && <div className="overflow-hidden rounded-xl border border-border bg-surface"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
      <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Delivery</th><th className="px-4 py-3">Kg</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Order Status</th><th className="px-4 py-3">Payment</th></tr></thead>
      <tbody className="divide-y divide-border">{orders.map(o => <tr key={o._id}>
        <td className="px-4 py-4"><p className="font-medium text-foreground">{o.buyerName}</p><p className="text-xs text-muted">{o.buyerEmail}</p></td>
        <td className="px-4 py-4 text-muted">{o.buyerPhone}</td>
        <td className="px-4 py-4 text-muted">{o.deliveryDistrict}{o.deliveryAddress ? `, ${o.deliveryAddress}` : ""}</td>
        <td className="px-4 py-4 text-muted">{o.quantityKg} kg</td>
        <td className="px-4 py-4 font-medium text-foreground">{fmtBdt(o.totalAmount)}</td>
        <td className="px-4 py-4"><Badge variant={orderVariant(o.status)}>{label(o.status)}</Badge></td>
        <td className="px-4 py-4"><Badge variant={payVariant(o.paymentStatus)}>{label(o.paymentStatus)}</Badge></td>
      </tr>)}</tbody>
    </table></div></div>}
  </div>;
}
