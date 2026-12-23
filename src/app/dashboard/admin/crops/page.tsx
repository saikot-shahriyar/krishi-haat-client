"use client";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, createCropAdmin, deleteCropAdmin, getAdminCrops, getAuthToken, updateCropAdmin } from "@/lib/api";
import { CROP_CATEGORIES, type Crop } from "@/types/api";

type Form = { name:string; category:string; image:string; season:string; description:string; isActive:boolean };
const empty: Form = { name:"", category:"Fruit", image:"", season:"", description:"", isActive:true };

export default function AdminCropsPage() {
  const { showToast } = useToast();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode:"add"|"edit"; crop?:Crop } | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);

  async function load(){ await Promise.resolve(); setError(null); try{ const t=await getAuthToken(); setCrops(await getAdminCrops(t)); } catch(e){ setError(e instanceof ApiError?e.message:"Failed to load crops."); } finally{ setLoading(false);} }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(); },[]);

  function openAdd(){ setForm(empty); setModal({mode:"add"}); }
  function openEdit(c:Crop){ setForm({ name:c.name, category:c.category, image:c.image, season:c.season, description:c.description, isActive:c.isActive }); setModal({mode:"edit", crop:c}); }

  async function save(){
    if(!form.name.trim()||!form.image.trim()||!form.season.trim()||!form.description.trim()){ showToast("All fields are required.","error"); return; }
    if(!/^https?:\/\/.+/i.test(form.image.trim())){ showToast("Image URL must be a valid http(s) URL.","error"); return; }
    setSaving(true);
    try{
      const t=await getAuthToken();
      if(modal?.mode==="edit" && modal.crop){ await updateCropAdmin(t, modal.crop._id, form); showToast("Crop updated.","success"); }
      else { await createCropAdmin(t, form); showToast("Crop created.","success"); }
      setModal(null); setLoading(true); await load();
    } catch(e){ showToast(e instanceof ApiError?e.message:"Save failed.","error"); }
    finally{ setSaving(false); }
  }

  async function toggle(c:Crop){ try{ const t=await getAuthToken(); await updateCropAdmin(t,c._id,{ isActive: !c.isActive }); showToast(`Crop ${!c.isActive?"activated":"deactivated"}.`,"success"); setLoading(true); await load(); } catch(e){ showToast(e instanceof ApiError?e.message:"Update failed.","error"); } }
  async function confirmDelete(){ if(!deleteTarget) return; try{ const t=await getAuthToken(); await deleteCropAdmin(t,deleteTarget._id); showToast("Crop deleted.","success"); setDeleteTarget(null); setLoading(true); await load(); } catch(e){ showToast(e instanceof ApiError?e.message:"Delete failed.","error"); } }

  const input="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm";

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Admin Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Manage Crops</h1><p className="mt-2 text-sm text-muted">Create, update, activate/deactivate, or delete unused crops.</p></div>
      <div className="flex gap-2"><Button variant="outline" onClick={()=>{ setLoading(true); void load(); }} disabled={loading}>Refresh</Button><Button onClick={openAdd}>Add Crop</Button></div>
    </div>
    {loading && <div className="h-40 animate-pulse rounded-xl border border-border bg-surface-muted" />}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load crops</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={()=>{ setLoading(true); void load(); }}>Try again</Button></CardContent></Card>}
    {!loading && !error && <div className="overflow-hidden rounded-xl border border-border bg-surface"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
      <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Season</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
      <tbody className="divide-y divide-border">{crops.map(c=><tr key={c._id}>
        <td className="px-4 py-4"><div className="flex items-center gap-3">{c.image ? <img src={c.image} alt="" className="size-10 rounded object-cover border border-border" /> : <div className="size-10 rounded bg-surface-muted border border-border" />}<span className="font-medium text-foreground">{c.name}</span></div></td>
        <td className="px-4 py-4 text-muted">{c.category}</td>
        <td className="px-4 py-4 text-muted">{c.season}</td>
        <td className="px-4 py-4"><Badge variant={c.isActive?"success":"outline"}>{c.isActive?"Active":"Inactive"}</Badge></td>
        <td className="px-4 py-4"><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>openEdit(c)}>Edit</Button><Button variant="outline" onClick={()=>void toggle(c)}>{c.isActive?"Deactivate":"Activate"}</Button><Button variant="ghost" onClick={()=>setDeleteTarget(c)}>Delete</Button></div></td>
      </tr>)}</tbody>
    </table></div>{crops.length===0 && <p className="p-6 text-sm text-muted">No crops found.</p>}</div>}

    {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"><Card className="w-full max-w-xl"><CardContent className="p-6 space-y-4">
      <h2 className="text-lg font-semibold text-foreground">{modal.mode==="add"?"Add Crop":"Edit Crop"}</h2>
      <div className="grid gap-3">
        <div><label className="text-sm font-medium">Name</label><input className={input} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Category</label><select className={input} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CROP_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
        <div><label className="text-sm font-medium">Image URL</label><input className={input} value={form.image} onChange={e=>setForm({...form,image:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Season</label><input className={input} value={form.season} onChange={e=>setForm({...form,season:e.target.value})} /></div>
        <div><label className="text-sm font-medium">Description</label><textarea className={input} rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})} /> Active</label>
      </div>
      <div className="flex justify-end gap-3"><Button variant="outline" onClick={()=>setModal(null)} disabled={saving}>Cancel</Button><Button onClick={()=>void save()} disabled={saving}>{saving?"Saving...":"Save"}</Button></div>
    </CardContent></Card></div>}

    {deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"><Card className="w-full max-w-md"><CardContent className="p-6 space-y-4"><h2 className="text-lg font-semibold text-foreground">Delete crop?</h2><p className="text-sm text-muted">Delete &ldquo;{deleteTarget.name}&rdquo;? If it is used by batches, deletion will be blocked.</p><div className="flex justify-end gap-3"><Button variant="outline" onClick={()=>setDeleteTarget(null)}>Cancel</Button><Button variant="danger" onClick={()=>void confirmDelete()}>Delete</Button></div></CardContent></Card></div>}
  </div>;
}
