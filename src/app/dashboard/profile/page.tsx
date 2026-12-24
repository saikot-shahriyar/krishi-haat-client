"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAuthToken, getMyProfile, updateMyProfile } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { ProfileUser } from "@/types/api";

export default function ProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [form, setForm] = useState({ name:"", image:"", phone:"", district:"", address:"", farmName:"" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() { await Promise.resolve(); setError(null);
    try {
      const token = await getAuthToken();
      const p = await getMyProfile(token);
      setProfile(p);
      setForm({ name: p.name || "", image: p.image || "", phone: p.phone || "", district: p.district || "", address: p.address || "", farmName: p.farmName || "" });
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Failed to load profile.";
      setError(message);
      showToast(message, "error");
    }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    if (form.image.trim() && !/^https?:\/\/.+/i.test(form.image.trim())) {
      showToast("Photo URL must be a valid http(s) URL.", "error");
      return;
    }
    setSaving(true);
    try {
      const token = await getAuthToken();
      const payload: Record<string, string> = {};
      const name = form.name.trim();
      const image = form.image.trim();
      const phone = form.phone.trim();
      const district = form.district.trim();
      const address = form.address.trim();
      const farmName = form.farmName.trim();
      if (name) payload.name = name;
      if (image) payload.image = image;
      if (phone) payload.phone = phone;
      if (district) payload.district = district;
      if (address) payload.address = address;
      if (profile.role === "operator" && farmName) payload.farmName = farmName;
      if (Object.keys(payload).length === 0) {
        showToast("Please provide at least one profile field to update.", "error");
        return;
      }
      const updated = await updateMyProfile(token, payload);
      setProfile(updated);
      // Update BetterAuth session user so navbar/topbar reflect changes without logout.
      try { await authClient.updateUser({ name: updated.name || undefined, image: updated.image || undefined }); } catch { /* ignore; backend profile is already saved */ }
      router.refresh();
      showToast("Profile updated successfully.", "success");
    } catch (err) { showToast(err instanceof ApiError ? err.message : "Failed to update profile.", "error"); }
    finally { setSaving(false); }
  }

  const input = "w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground";
  const ro = input + " bg-surface-muted";

  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-primary">Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">My Profile</h1><p className="mt-2 text-sm text-muted">Update your personal information. Email and role are read-only.</p></div>
    {loading && <div className="h-72 animate-pulse rounded-xl border border-border bg-surface-muted" />}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load profile</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => void load()}>Try again</Button></CardContent></Card>}
    {!loading && !error && profile && <Card><CardContent className="p-6">
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <div><label className="text-sm font-medium text-foreground">Name</label><input className={input} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
        <div><label className="text-sm font-medium text-foreground">Photo URL</label><input className={input} value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="https://..." /></div>
        <div><label className="text-sm font-medium text-foreground">Phone</label><input className={input} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
        <div><label className="text-sm font-medium text-foreground">District</label><input className={input} value={form.district} onChange={e=>setForm({...form,district:e.target.value})} /></div>
        <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Address</label><textarea className={input} rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
        {profile.role === "operator" && <div className="sm:col-span-2"><label className="text-sm font-medium text-foreground">Farm Name</label><input className={input} value={form.farmName} onChange={e=>setForm({...form,farmName:e.target.value})} /></div>}
        <div><label className="text-sm font-medium text-foreground">Email (read-only)</label><input className={ro} value={profile.email || ""} readOnly /></div>
        <div><label className="text-sm font-medium text-foreground">Role (read-only)</label><input className={ro} value={profile.role} readOnly /></div>
        <div className="sm:col-span-2 flex gap-3 pt-2"><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Profile"}</Button><Button type="button" variant="outline" onClick={() => void load()} disabled={saving}>Reset</Button></div>
      </form>
    </CardContent></Card>}
  </div>;
}
