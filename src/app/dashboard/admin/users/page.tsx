"use client";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, getAdminUsers, getAuthToken, verifyOperatorUser } from "@/lib/api";
import type { AdminUser } from "@/types/api";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (r: string, p: number) => {
    setLoading(true);
    setError(null);
    try {
      const t = await getAuthToken();
      const res = await getAdminUsers(t, { role: r || undefined, page: p, limit: 9 });
      const nextTotalPages = Math.max(1, Number(res.totalPages || 1));
      if (p > nextTotalPages && Number(res.total || 0) > 0) {
        setPage(nextTotalPages);
        return;
      }
      setUsers(res.data.users);
      setTotalPages(nextTotalPages);
      setPage(Number(res.page || p));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(role, page); }, [role, page, load]);

  async function toggleVerify(u: AdminUser) {
    setBusy(u._id);
    try {
      const t = await getAuthToken();
      await verifyOperatorUser(t, u._id, !u.isVerified);
      showToast(`Operator ${!u.isVerified ? "verified" : "unverified"}.`, "success");
      await load(role, page);
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : "Action failed.", "error");
    } finally {
      setBusy(null);
    }
  }

  function onRoleChange(nextRole: string) {
    setRole(nextRole);
    setPage(1);
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-primary">Admin Dashboard</p><h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">Manage Users</h1><p className="mt-2 text-sm text-muted">View users and verify operator accounts.</p></div>
      <Button variant="outline" onClick={() => { void load(role, page); }} disabled={loading}>Refresh</Button>
    </div>
    <div className="flex flex-wrap gap-2 items-center">
      <label className="text-sm text-muted">Filter by role:</label>
      <select className="rounded-md border border-border-strong bg-surface px-3 py-2 text-sm" value={role} onChange={(e)=>{ onRoleChange(e.target.value); }}>
        <option value="">All roles</option><option value="user">Buyer</option><option value="operator">Operator</option><option value="admin">Admin</option>
      </select>
    </div>
    {loading && <div className="h-40 animate-pulse rounded-xl border border-border bg-surface-muted" />}
    {error && <Card className="border-danger/20"><CardContent className="p-6"><p className="font-semibold text-danger">Could not load users</p><p className="mt-2 text-sm text-muted">{error}</p><Button className="mt-4" onClick={() => { void load(role, page); }}>Try again</Button></CardContent></Card>}
    {!loading && !error && <div className="overflow-hidden rounded-xl border border-border bg-surface"><div className="overflow-x-auto"><table className="min-w-full divide-y divide-border text-left text-sm">
      <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">District</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Operator Status</th><th className="px-4 py-3">Action</th></tr></thead>
      <tbody className="divide-y divide-border">{users.map(u => (
        <tr key={u._id}>
          <td className="px-4 py-4"><div className="flex items-center gap-3">{u.image ? <img src={u.image} alt="" className="size-10 rounded-full object-cover border border-border" /> : <div className="size-10 rounded-full bg-surface-muted border border-border flex items-center justify-center text-xs font-bold text-muted">{(u.name||u.email||"?").charAt(0).toUpperCase()}</div>}<div><p className="font-medium text-foreground">{u.name || "—"}</p><p className="text-xs text-muted">{u.email}</p></div></div></td>
          <td className="px-4 py-4"><Badge variant={u.role==="admin"?"info":u.role==="operator"?"warning":"outline"}>{u.role}</Badge></td>
          <td className="px-4 py-4 text-muted">{u.district || "—"}</td>
          <td className="px-4 py-4 text-muted">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-BD") : "—"}</td>
          <td className="px-4 py-4">{u.role==="operator" ? <Badge variant={u.isVerified?"success":"warning"}>{u.isVerified?"Verified":"Pending"}</Badge> : <span className="text-muted">—</span>}</td>
          <td className="px-4 py-4">{u.role==="operator" ? <Button variant="outline" disabled={busy===u._id} onClick={()=>void toggleVerify(u)}>{busy===u._id?"Saving...":(u.isVerified?"Unverify":"Verify")}</Button> : <span className="text-muted">—</span>}</td>
        </tr>
      ))}</tbody>
    </table></div>{users.length===0 && <p className="p-6 text-sm text-muted">No users found.</p>}</div>}
    {!loading && !error && users.length>0 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loading} />}
  </div>;
}
