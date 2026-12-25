"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/providers/toast-provider";
import { BrandLogo } from "@/components/layout/brand-logo";

type Role = "user" | "operator" | "admin";
type MenuItem = { href: string; label: string; icon: "overview" | "orders" | "payments" | "profile" | "add" | "batches" | "crops" | "users" | "transactions" };

const menus: Record<Role, MenuItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: "overview" },
    { href: "/dashboard/user/orders", label: "My Orders", icon: "orders" },
    { href: "/dashboard/user/payments", label: "Payment History", icon: "payments" },
    { href: "/dashboard/profile", label: "My Profile", icon: "profile" },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: "overview" },
    { href: "/dashboard/operator/add-batch", label: "Add a Batch", icon: "add" },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: "batches" },
    { href: "/dashboard/profile", label: "My Profile", icon: "profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview & Analytics", icon: "overview" },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: "crops" },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: "users" },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: "batches" },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: "transactions" },
    { href: "/dashboard/profile", label: "My Profile", icon: "profile" },
  ],
};
const roleNames: Record<Role, string> = { user: "Buyer", operator: "Operator", admin: "Admin" };

function toRole(value: unknown): Role | null {
  return value === "admin" || value === "operator" || value === "user" ? value : null;
}

function NavIcon({ name }: { name: MenuItem["icon"] }) {
  const common = "size-5 shrink-0";
  switch (name) {
    case "overview":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>;
    case "orders":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M7 7h14l-1.5 8.5H8.5L7 3H3"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>;
    case "payments":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/></svg>;
    case "profile":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>;
    case "add":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>;
    case "batches":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M4 7h16M4 12h16M4 17h16"/></svg>;
    case "crops":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M12 21V9"/><path d="M12 13c-3 0-6-1.5-7.5-4.5C7.5 8 10 7 12 7c0-2.5 1.5-4.5 4.5-5.5C17 5 16 8 14 10c2.5 0 4.5 1.5 5.5 4.5-2 1-4.5 1-7.5-1.5Z"/></svg>;
    case "users":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M2 20a6 6 0 0 1 12 0M12 20a5 5 0 0 1 10 0"/></svg>;
    case "transactions":
      return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={common}><path d="M4 7h16M7 3 4 7l3 4M20 17H4m13 4 3-4-3-4"/></svg>;
  }
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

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
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {session.user.image ? (
            <Image src={session.user.image} alt="" width={32} height={32} unoptimized className="size-8 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{displayName.charAt(0).toUpperCase()}</span>
          )}
          <div className="min-w-0">
            <p className="max-w-24 truncate text-sm font-semibold text-foreground sm:max-w-32" title={displayName}>{displayName}</p>
            <p className="truncate text-[11px] text-muted sm:text-xs">{roleNames[role]}</p>
          </div>
        </div>
        <button type="button" onClick={() => { void handleSignOut(); }} className="shrink-0 rounded-lg px-2 py-2 text-sm font-semibold text-danger hover:bg-danger-soft sm:px-3">Sign out</button>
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
      <aside className={`${menuOpen ? "block" : "hidden"} absolute inset-y-0 left-0 z-30 min-h-[calc(100dvh-4rem)] w-72 max-w-[85vw] border-r border-border bg-surface p-4 shadow-lg lg:static lg:block lg:min-h-[calc(100dvh-4rem)] lg:shrink-0 lg:shadow-none ${collapsed ? "lg:w-20 lg:px-2" : "lg:w-64"}`}>
        <div className={`flex items-center gap-2 pb-3 pt-2 ${collapsed ? "lg:justify-center lg:px-0" : "px-1"}`}>
          <p className={`text-xs font-bold uppercase tracking-wider text-muted ${collapsed ? "lg:sr-only" : "px-2"}`}>{roleNames[role]} Menu</p>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((v) => !v)}
            className="ml-auto hidden rounded-md border border-border px-2 py-1.5 text-sm text-muted hover:bg-surface-muted hover:text-foreground lg:inline-flex"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
              {collapsed ? <path d="m9 6 6 6-6 6" /> : <path d="m15 6-6 6 6 6" />}
            </svg>
          </button>
        </div>
        <nav aria-label="Dashboard navigation" className="space-y-1">{items.map((item) => {
          const active = pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(item.href + "/"));
          return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} title={item.label} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-muted hover:text-foreground"} ${collapsed ? "lg:justify-center lg:px-2" : ""}`}>
            <NavIcon name={item.icon} />
            <span className={collapsed ? "lg:sr-only" : ""}>{item.label}</span>
          </Link>;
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
