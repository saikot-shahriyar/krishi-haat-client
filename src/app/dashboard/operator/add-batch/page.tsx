"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, createBatch, getAuthToken, getCrops, getMyProfile } from "@/lib/api";
import type { Crop, ProfileUser } from "@/types/api";

type Form = { cropId: string; title: string; description: string; image: string; district: string; harvestDate: string; totalKg: string; pricePerKg: string; minOrderKg: string; deliveryCharge: string; };
const initial: Form = { cropId:"", title:"", description:"", image:"", district:"", harvestDate:"", totalKg:"", pricePerKg:"", minOrderKg:"", deliveryCharge:"" };

function getBdToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function getBdTomorrow(): string {
  const [y, m, d] = getBdToday().split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + 1);
  return dt.toISOString().slice(0, 10);
}

export default function AddBatchPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => { (async () => {
    setLoading(true); setLoadError(null);
    try { const token = await getAuthToken(); const [c,p] = await Promise.all([getCrops(), getMyProfile(token)]); setCrops(c.filter(x=>x.isActive)); setProfile(p); }
    catch(e){ setLoadError(e instanceof ApiError ? e.message : "Failed to load form."); }
    finally { setLoading(false); }
  })(); }, []);

  const minHarvestDate = getBdTomorrow();

  function set<K extends keyof Form>(k: K, v: string){ setForm(p=>({...p,[k]:v})); setErrors(p=>{const n={...p}; delete n[k]; return n;}); }
  function validate() {
    const e: Record<string,string> = {};
    if (!form.cropId) e.cropId = "Select an active crop.";
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    if (!form.image.trim()) e.image = "Image URL is required.";
    else if (!/^https?:\/\/.+/i.test(form.image.trim())) e.image = "Image URL must be a valid http(s) URL.";
    if (!form.district.trim()) e.district = "District is required.";
    if (!form.harvestDate) e.harvestDate = "Harvest date is required.";
    else if (form.harvestDate <= getBdToday()) e.harvestDate = "Harvest date must be a future date (Bangladesh calendar).";
    const nums: Array<[keyof Form,string]> = [["totalKg","Total Kg"],["pricePerKg","Price per Kg"],["minOrderKg","Minimum Order Kg"],["deliveryCharge","Delivery Charge"]];
    for (const [k,label] of nums) { const n = Number(form[k]); if (!form[k] || !Number.isFinite(n) || n <= 0 || (k==="minOrderKg" && !Number.isInteger(n))) e[k] = `${label} must be a positive number.`; }
    if (!e.minOrderKg && !e.totalKg && Number(form.minOrderKg) > Number(form.totalKg)) e.minOrderKg = "Minimum order kg cannot be greater than total kg.";
    setErrors(e); return Object.keys(e).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.isVerified) { showToast("Your operator account must be verified before creating batches.", "error"); return; }
    if (!validate()) return;
    setSubmitting(true);
    try {
      const token = await getAuthToken();
      await createBatch(token, {
        cropId: form.cropId, title: form.title.trim(), description: form.description.trim(), image: form.image.trim(), district: form.district.trim(), harvestDate: form.harvestDate,
        totalKg: Number(form.totalKg), pricePerKg: Number(form.pricePerKg), minOrderKg: Number(form.minOrderKg), deliveryCharge: Number(form.deliveryCharge),
      });
      showToast("Batch created successfully.", "success");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to create batch.";
      showToast(msg, "error");
      if (err instanceof ApiError && err.details && typeof err.details === "object") setErrors(err.details as Record<string,string>);
    } finally { setSubmitting(false); }
  }

  if (loading) return <div className="space-y-4"><div className="h-10 w-64 animate-pulse rounded bg-surface-muted" /><div className="h-96 animate-pulse rounded-xl border border-border bg-surface-muted" /></div>;
  if (loadError) return <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load form</p><p className="mt-2 text-sm text-muted">{loadError}</p></CardContent></Card>;
  if (profile && !profile.isVerified) return <Card className="border-warning/30 bg-warning-soft/30"><CardContent className="p-6"><h1 className="text-xl font-bold text-foreground">Add a Batch</h1><p className="mt-2 text-sm text-muted">Batch creation is unavailable until an admin verifies your operator account.</p></CardContent></Card>;

  const input = "w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground";
  const err = (k:string) => errors[k] ? <p className="mt-1 text-xs text-danger">{errors[k]}</p> : null;

  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-primary">Operator Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Add a Batch</h1><p className="mt-2 text-sm text-muted">Create a new harvest pre-order batch for buyers.</p></div>
    <Card><CardContent className="p-6">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Active Crop *</label><select className={input} value={form.cropId} onChange={e=>set("cropId",e.target.value)}><option value="">Select a crop</option>{crops.map(c=><option key={c._id} value={c._id}>{c.name} ({c.category})</option>)}</select>{err("cropId")}</div>
        <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Title *</label><input className={input} value={form.title} onChange={e=>set("title",e.target.value)} maxLength={120} />{err("title")}</div>
        <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Description *</label><textarea className={input} rows={4} value={form.description} onChange={e=>set("description",e.target.value)} maxLength={1000} />{err("description")}</div>
        <div><label className="text-sm font-medium text-foreground">Image URL *</label><input className={input} value={form.image} onChange={e=>set("image",e.target.value)} placeholder="https://..." />{err("image")}</div>
        <div><label className="text-sm font-medium text-foreground">District *</label><input className={input} value={form.district} onChange={e=>set("district",e.target.value)} />{err("district")}</div>
        <div><label className="text-sm font-medium text-foreground">Harvest Date *</label><input type="date" className={input} min={minHarvestDate} value={form.harvestDate} onChange={e=>set("harvestDate",e.target.value)} />{err("harvestDate")}</div>
        <div><label className="text-sm font-medium text-foreground">Total Kg *</label><input type="number" min="1" step="any" className={input} value={form.totalKg} onChange={e=>set("totalKg",e.target.value)} />{err("totalKg")}</div>
        <div><label className="text-sm font-medium text-foreground">Price per Kg (BDT) *</label><input type="number" min="1" step="any" className={input} value={form.pricePerKg} onChange={e=>set("pricePerKg",e.target.value)} />{err("pricePerKg")}</div>
        <div><label className="text-sm font-medium text-foreground">Minimum Order Kg *</label><input type="number" min="1" step="1" className={input} value={form.minOrderKg} onChange={e=>set("minOrderKg",e.target.value)} />{err("minOrderKg")}</div>
        <div><label className="text-sm font-medium text-foreground">Delivery Charge (BDT) *</label><input type="number" min="0" step="any" className={input} value={form.deliveryCharge} onChange={e=>set("deliveryCharge",e.target.value)} />{err("deliveryCharge")}</div>
        <div><label className="text-sm font-medium text-foreground">Operator Name (read-only)</label><input className={input+" bg-surface-muted"} value={profile?.name || ""} readOnly /></div>
        <div><label className="text-sm font-medium text-foreground">Operator Email (read-only)</label><input className={input+" bg-surface-muted"} value={profile?.email || ""} readOnly /></div>
        <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Farm Name (read-only)</label><input className={input+" bg-surface-muted"} value={profile?.farmName || ""} readOnly /></div>
        <div className="sm:col-span-2 flex gap-3 pt-2"><Button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create Batch"}</Button><Button type="button" variant="outline" onClick={()=>router.push("/dashboard/operator/my-batches")}>Cancel</Button></div>
      </form>
    </CardContent></Card>
  </div>;
}
