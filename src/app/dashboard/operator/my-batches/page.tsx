"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, deleteBatch, getAuthToken, getMyBatches, updateBatch, updateBatchStatus } from "@/lib/api";
import type { Batch } from "@/types/api";

function fmtDate(v:string){const d=new Date(v);return Number.isNaN(d.getTime())?"—":d.toLocaleDateString("en-BD",{year:"numeric",month:"short",day:"numeric"});} 
function statusVariant(s:string):"success"|"warning"|"danger"|"info"|"outline"{if(s==="open")return"success"; if(s==="dispatched")return"info"; if(s==="delivered")return"outline"; return"danger";}

type EditState = { id:string; title:string; description:string; image:string; district:string; harvestDate:string; totalKg:string; pricePerKg:string; minOrderKg:string; deliveryCharge:string; soldKg:number } | null;

export default function MyBatchesPage() {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{type:"delete"|"cancel"; batch:Batch} | null>(null);
  const [edit, setEdit] = useState<EditState>(null);

  const load = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const t = await getAuthToken();
      const res = await getMyBatches(t, { page: targetPage, limit: 9 });
      const nextTotalPages = Math.max(1, Number(res.totalPages || 1));
      if (targetPage > nextTotalPages && res.total > 0) {
        setPage(nextTotalPages);
        return;
      }
      setBatches(res.data.batches);
      setTotalPages(nextTotalPages);
      setPage(Number(res.page || targetPage));
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load batches.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(page); },[page, load]);

  async function doStatus(batch:Batch, status:"dispatched"|"delivered"|"cancelled"){
    setBusyId(batch._id);
    try{ const t=await getAuthToken(); await updateBatchStatus(t,batch._id,status); showToast(`Batch marked as ${status}.`,"success"); setConfirm(null); await load(page); }
    catch(e){ showToast(e instanceof ApiError?e.message:"Status update failed.","error"); }
    finally{ setBusyId(null); }
  }
  async function doDelete(batch:Batch){
    setBusyId(batch._id);
    try{ const t=await getAuthToken(); await deleteBatch(t,batch._id); showToast("Batch deleted.","success"); setConfirm(null); await load(page); }
    catch(e){ showToast(e instanceof ApiError?e.message:"Delete failed.","error"); }
    finally{ setBusyId(null); }
  }
  function openEdit(b:Batch){
    const soldKg = Math.max(0,(b.totalKg||0)-(b.availableKg||0));
    setEdit({ id:b._id, title:b.title, description:b.description, image:b.image, district:b.district, harvestDate:b.harvestDate?.slice(0,10)||"", totalKg:String(b.totalKg), pricePerKg:String(b.pricePerKg), minOrderKg:String(b.minOrderKg), deliveryCharge:String(b.deliveryCharge), soldKg });
  }
  async function saveEdit(){
    if(!edit) return;
    if(!edit.image.trim() || !/^https?:\/\/.+/i.test(edit.image.trim())) { showToast("Image URL must be a valid http(s) URL.","error"); return; }
    const totalKg=Number(edit.totalKg); const pricePerKg=Number(edit.pricePerKg); const minOrderKg=Number(edit.minOrderKg); const deliveryCharge=Number(edit.deliveryCharge);
    if([totalKg,pricePerKg,minOrderKg,deliveryCharge].some(n=>!Number.isFinite(n) || n<=0) || !Number.isInteger(minOrderKg)) { showToast("Please enter valid positive numbers.","error"); return; }
    if(totalKg < edit.soldKg){ showToast(`Total kg cannot be lower than already sold kg (${edit.soldKg} kg).`,"error"); return; }
    if(minOrderKg > totalKg){ showToast("Minimum order kg cannot be greater than total kg.","error"); return; }
    setBusyId(edit.id);
    try{ const t=await getAuthToken(); await updateBatch(t,edit.id,{ title:edit.title.trim(), description:edit.description.trim(), image:edit.image.trim(), district:edit.district.trim(), harvestDate:edit.harvestDate, totalKg, pricePerKg, minOrderKg, deliveryCharge }); showToast("Batch updated.","success"); setEdit(null); await load(page); }
    catch(e){ showToast(e instanceof ApiError?e.message:"Update failed.","error"); }
    finally{ setBusyId(null); }
  }

  const input="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm";

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Operator Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">My Batches</h1><p className="mt-2 text-sm text-muted">Manage your harvest batches, status, and orders.</p></div>
      <div className="flex gap-2"><Button variant="outline" onClick={()=>void load(page)} disabled={loading}>Refresh</Button><Link href="/dashboard/operator/add-batch" className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Add Batch</Link></div>
    </div>
    {loading && <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-surface-muted" />)}</div>}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load batches</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={()=>void load(page)}>Try again</Button></CardContent></Card>}
    {!loading && !error && batches.length===0 && <Card><CardContent className="p-8 text-center"><h2 className="text-lg font-semibold text-foreground">No batches yet</h2><p className="mt-2 text-sm text-muted">Create your first harvest batch to start receiving pre-orders.</p></CardContent></Card>}
    {!loading && !error && batches.length>0 && <div className="space-y-4">{batches.map(b=>{ const sold=Math.max(0,(b.totalKg||0)-(b.availableKg||0)); return <Card key={b._id}><CardContent className="p-4 sm:p-5"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex gap-4 min-w-0">{b.image ? <img src={b.image} alt="" className="size-20 rounded-lg object-cover border border-border shrink-0" /> : <div className="size-20 rounded-lg bg-surface-muted border border-border shrink-0" />}<div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold text-foreground">{b.title}</h2><Badge variant={statusVariant(b.status)}>{b.status}</Badge></div>
        <p className="mt-1 text-sm text-muted">{b.cropName} · Harvest {fmtDate(b.harvestDate)}</p>
        <p className="mt-1 text-sm text-muted">Sold/Total: <span className="text-foreground font-medium">{sold} / {b.totalKg} kg</span> · Price: <span className="text-foreground font-medium">৳{b.pricePerKg}/kg</span></p>
      </div></div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/dashboard/operator/my-batches/${b._id}`} className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-surface-muted">View Orders</Link>
        {b.status==="open" && <Button variant="outline" onClick={()=>openEdit(b)} disabled={busyId===b._id}>Edit</Button>}
        {b.status==="open" && <Button variant="outline" onClick={()=>void doStatus(b,"dispatched")} disabled={busyId===b._id}>Mark Dispatched</Button>}
        {b.status==="dispatched" && <Button variant="outline" onClick={()=>void doStatus(b,"delivered")} disabled={busyId===b._id}>Mark Delivered</Button>}
        {b.status==="open" && <Button variant="danger" onClick={()=>setConfirm({type:"cancel",batch:b})} disabled={busyId===b._id}>Cancel Batch</Button>}
        {Number(b.confirmedOrdersCount || 0) > 0 ? (
          <div className="flex flex-col items-start gap-1">
            <Button variant="ghost" disabled title="Cannot delete: confirmed orders exist.">Delete</Button>
            <span className="text-xs text-muted">Cannot delete: confirmed orders exist.</span>
          </div>
        ) : (
          <Button variant="ghost" onClick={()=>setConfirm({type:"delete",batch:b})} disabled={busyId===b._id}>Delete</Button>
        )}
      </div>
    </div></CardContent></Card>; })}</div>}
    {!loading && !error && batches.length>0 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />}

    {confirm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true"><Card className="w-full max-w-lg"><CardContent className="p-6 space-y-4">
      <h2 className="text-lg font-semibold text-foreground">{confirm.type==="delete"?"Delete batch?":"Cancel this batch?"}</h2>
      <p className="text-sm text-muted">{confirm.type==="delete" ? "This will permanently delete the batch. Batches with confirmed orders cannot be deleted." : "Cancelling an open batch will also cancel associated confirmed orders and mark their payment status as Refund Pending. This action cannot be undone."}</p>
      <p className="text-sm text-foreground font-medium">{confirm.batch.title}</p>
      <div className="flex gap-3 justify-end"><Button variant="outline" onClick={()=>setConfirm(null)} disabled={!!busyId}>Back</Button>
        {confirm.type==="delete" ? <Button variant="danger" onClick={()=>void doDelete(confirm.batch)} disabled={!!busyId}>{busyId?"Deleting...":"Delete"}</Button> : <Button variant="danger" onClick={()=>void doStatus(confirm.batch,"cancelled")} disabled={!!busyId}>{busyId?"Cancelling...":"Cancel Batch"}</Button>}
      </div>
    </CardContent></Card></div>}

    {edit && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 overflow-y-auto py-8" role="dialog" aria-modal="true"><Card className="w-full max-w-2xl"><CardContent className="p-6 space-y-4">
      <h2 className="text-lg font-semibold text-foreground">Edit Batch</h2>
      <p className="text-sm text-muted">Only open batches can be edited. Sold quantity: {edit.soldKg} kg (total kg cannot go below this).</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="text-sm font-medium">Title</label><input className={input} value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})} /></div>
        <div className="sm:col-span-2"><label className="text-sm font-medium">Description</label><textarea className={input} rows={3} value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Image URL</label><input className={input} value={edit.image} onChange={e=>setEdit({...edit,image:e.target.value})} /></div>
        <div><label className="text-sm font-medium">District</label><input className={input} value={edit.district} onChange={e=>setEdit({...edit,district:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Harvest Date</label><input type="date" className={input} value={edit.harvestDate} onChange={e=>setEdit({...edit,harvestDate:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Total Kg</label><input type="number" min={edit.soldKg} className={input} value={edit.totalKg} onChange={e=>setEdit({...edit,totalKg:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Price per Kg</label><input type="number" min="1" className={input} value={edit.pricePerKg} onChange={e=>setEdit({...edit,pricePerKg:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Min Order Kg</label><input type="number" min="1" className={input} value={edit.minOrderKg} onChange={e=>setEdit({...edit,minOrderKg:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Delivery Charge</label><input type="number" min="0" className={input} value={edit.deliveryCharge} onChange={e=>setEdit({...edit,deliveryCharge:e.target.value})} /></div>
      </div>
      <div className="flex gap-3 justify-end"><Button variant="outline" onClick={()=>setEdit(null)} disabled={!!busyId}>Cancel</Button><Button onClick={()=>void saveEdit()} disabled={!!busyId}>{busyId?"Saving...":"Save Changes"}</Button></div>
    </CardContent></Card></div>}
  </div>;
}
