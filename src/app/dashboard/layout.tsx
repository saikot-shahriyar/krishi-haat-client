"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/providers/toast-provider";
import { BrandLogo } from "@/components/layout/brand-logo";

type Role = "user" | "operator" | "admin";
const menus: Record<Role, { href: string; label: string }[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview" },
    { href: "/dashboard/user/orders", label: "My Orders" },
    { href: "/dashboard/user/payments", label: "Payment History" },
    { href: "/dashboard/profile", label: "My Profile" },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview" },
    { href: "/dashboard/operator/add-batch", label: "Add a Batch" },
    { href: "/dashboard/operator/my-batches", label: "My Batches" },
    { href: "/dashboard/profile", label: "My Profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview & Analytics" },
    { href: "/dashboard/admin/crops", label: "Manage Crops" },
    { href: "/dashboard/admin/users", label: "Manage Users" },
    { href: "/dashboard/admin/batches", label: "All Batches" },
    { href: "/dashboard/admin/transactions", label: "Transactions" },
    { href: "/dashboard/profile", label: "My Profile" },
  ],
};
const roleNames: Record<Role, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };

function toRole(value: unknown): Role | null {
  return value === "admin" || value === "operator" || value === "user" ? value : null;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  const routeRole = pathname.split("/")[2];
  const requestedRole: Role | null = routeRole && routeRole in menus ? (routeRole as Role) : null;
  const sessionRole = toRole((session?.user as { role?: unknown } | undefined)?.role);
  const role: Role = sessionRole ?? requestedRole ?? "user";
  const items = menus[role];

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session?.user, router, pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  async function handleSignOut() {
    try {
      const { error } = await authClient.signOut();
      if (error) {
        showToast(error.message || "Could not log out. Please try again.", "error");
        return;
      }
      showToast("Logged out successfully.", "success");
      router.push("/");
      router.refresh();
    } catch {
      showToast("Could not log out. Please try again.", "error");
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-sm text-muted">Loading your dashboard…</p>
        {/* Keep dashboard child segments mounted for Next.js instant-navigation validation. */}
        <div className="hidden" aria-hidden="true">{children}</div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4">
        <p className="text-sm text-muted">Redirecting to login…</p>
        <div className="hidden" aria-hidden="true">{children}</div>
      </div>
    );
  }

  const wrongRole = !!requestedRole && !!sessionRole && sessionRole !== requestedRole;
  const displayName = session.user.name || session.user.email || "Account";

  return <div className="min-h-dvh bg-background">
    <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Toggle dashboard navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg border border-border px-3 py-2 text-sm lg:hidden">☰</button>
        <BrandLogo />
        <span className="hidden text-sm text-muted sm:inline">/ {roleNames[role]} Dashboard</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          {session.user.image ? (
            <Image src={session.user.image} alt="" width={32} height={32} unoptimized className="size-8 rounded-full object-cover" />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{displayName.charAt(0).toUpperCase()}</span>
          )}
          <div className="min-w-0">
            <p className="max-w-32 truncate text-sm font-semibold text-foreground">{displayName}</p>
            <p className="text-xs text-muted">{roleNames[role]}</p>
          </div>
        </div>
        <button type="button" onClick={() => { void handleSignOut(); }} className="rounded-lg px-3 py-2 text-sm font-semibold text-danger hover:bg-danger-soft">Sign out</button>
      </div>
    </header>
    <div className="relative mx-auto flex w-full max-w-[1600px]">
      {menuOpen ? (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          className="fixed inset-0 top-16 z-20 bg-black/20 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}
      <aside className={`${menuOpen ? "block" : "hidden"} absolute inset-y-0 left-0 z-30 min-h-[calc(100dvh-4rem)] w-72 max-w-[85vw] border-r border-border bg-surface p-4 shadow-lg lg:static lg:block lg:min-h-[calc(100dvh-4rem)] lg:w-64 lg:max-w-none lg:shrink-0 lg:shadow-none`}>
        <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-wider text-muted">{roleNames[role]} Menu</p>
        <nav aria-label="Dashboard navigation" className="space-y-1">{items.map((item) => {
          const active = pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(item.href + "/"));
          return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-muted hover:text-foreground"}`}>{item.label}</Link>;
        })}</nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {wrongRole ? (
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h1 className="text-xl font-bold text-foreground">Access restricted</h1>
            <p className="mt-2 text-sm text-muted">This dashboard area is for {requestedRole ? roleNames[requestedRole] : "another role"} accounts. Your signed-in role is {roleNames[role]}.</p>
            <Link href={`/dashboard/${role}`} className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Go to my dashboard</Link>
          </div>
        ) : children}
      </main>
    </div>
  </div>;
}
