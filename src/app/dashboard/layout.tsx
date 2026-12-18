"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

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

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const routeRole = pathname.split("/")[2] as Role;
  const role: Role = routeRole in menus ? routeRole : "user";
  const [menuOpen, setMenuOpen] = useState(false);
  const items = menus[role];

  return <div className="min-h-dvh bg-background">
    <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Toggle dashboard navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-lg border border-border px-3 py-2 text-sm lg:hidden">☰</button>
        <Link href="/" className="text-lg font-extrabold text-foreground">Krishi<span className="text-primary">Haat</span></Link>
        <span className="hidden text-sm text-muted sm:inline">/ {roleNames[role]} Dashboard</span>
      </div>
      <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-soft">← Back to Home</Link>
    </header>
    <div className="relative mx-auto flex w-full max-w-[1600px]">
      <aside className={`${menuOpen ? "block" : "hidden"} absolute inset-y-0 left-0 z-30 min-h-[calc(100dvh-4rem)] w-64 border-r border-border bg-surface p-4 lg:static lg:block lg:min-h-[calc(100dvh-4rem)] lg:shrink-0`}>
        <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-wider text-muted">{roleNames[role]} Menu</p>
        <nav aria-label="Dashboard navigation" className="space-y-1">{items.map((item) => {
          const active = pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(item.href + "/"));
          return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-muted hover:text-foreground"}`}>{item.label}</Link>;
        })}</nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  </div>;
}
