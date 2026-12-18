"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type UserRole = "user" | "operator" | "admin";
type NavbarUser = { name: string; role: UserRole; image?: string | null };
type NavbarProps = { user?: NavbarUser | null; onSignOut?: () => void };

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

const dashboardPaths: Record<UserRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};
const roleLabels: Record<UserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};
function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function toNavbarRole(value: unknown): UserRole {
  return value === "admin" || value === "operator" ? value : "user";
}

export function Navbar({ user: userProp = null, onSignOut }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const closeMenus = () => { setMobileMenuOpen(false); setProfileOpen(false); };

  useEffect(() => {
    if (!mobileMenuOpen && !profileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, profileOpen]);

  const sessionUser = session?.user;
  const user: NavbarUser | null =
    userProp ??
    (sessionUser
      ? {
          name: sessionUser.name || sessionUser.email || "Account",
          role: toNavbarRole((sessionUser as { role?: unknown }).role),
          image: sessionUser.image,
        }
      : null);

  async function handleSignOut() {
    if (onSignOut) {
      onSignOut();
      return;
    }
    await authClient.signOut();
    setProfileOpen(false);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-sm backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenus} aria-label="KrishiHaat home" className="flex shrink-0 items-center gap-2.5 rounded-md">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="size-6"><path d="M19.5 4.5C12 4.5 6 7.1 6 13.1c0 2.5 1.8 4.2 4.2 4.2 6.1 0 9.3-6.1 9.3-12.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 20c2.8-5.1 6.3-8.2 11-10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </span>
          <span className="text-xl font-extrabold tracking-tight text-foreground">Krishi<span className="text-primary">Haat</span></span>
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {publicLinks.map((item) => {
            const active = isActivePath(pathname, item.href);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-primary-soft hover:text-primary ${active ? "bg-primary-soft text-primary" : "text-muted"}`}>{item.label}</Link>;
          })}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative">
              <button type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-border p-1.5 pr-3 hover:bg-surface-muted">
                {user.image ? <Image src={user.image} alt="" width={32} height={32} unoptimized className="size-8 rounded-full object-cover"/> : <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{user.name.charAt(0).toUpperCase()}</span>}
                <span className="max-w-28 truncate text-sm font-semibold text-foreground">{user.name}</span>
                <span className="text-xs text-muted">▾</span>
              </button>
              {profileOpen ? <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-xl">
                <div className="border-b border-border px-3 py-2"><p className="truncate text-sm font-semibold text-foreground">{user.name}</p><span className="mt-1 inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{roleLabels[user.role]}</span></div>
                <Link role="menuitem" href="/dashboard/profile" onClick={closeMenus} className="mt-1 block rounded-lg px-3 py-2 text-sm hover:bg-surface-muted">Update Profile</Link>
                <Link role="menuitem" href={dashboardPaths[user.role]} onClick={closeMenus} className="block rounded-lg px-3 py-2 text-sm hover:bg-surface-muted">Dashboard</Link>
                <button role="menuitem" type="button" onClick={() => { void handleSignOut(); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft">Sign Out</button>
              </div> : null}
            </div>
          ) : <>
            <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-muted">Log In</Link>
            <Link href="/register" className="inline-flex min-h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Get Started</Link>
          </>}
        </div>
        <button type="button" className="inline-flex size-10 items-center justify-center rounded-lg border border-border md:hidden" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
          {mobileMenuOpen ? "×" : "☰"}
        </button>
      </nav>
      {mobileMenuOpen ? <div id="mobile-navigation" className="border-t border-border bg-surface px-4 py-4 shadow-lg md:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-1">
        {publicLinks.map((item) => <Link key={item.href} href={item.href} onClick={closeMenus} aria-current={isActivePath(pathname, item.href) ? "page" : undefined} className="rounded-lg px-4 py-3 text-sm font-medium hover:bg-primary-soft">{item.label}</Link>)}
        <div className="mt-2 border-t border-border pt-3">{user ? <>
          <div className="px-4 py-2 text-sm font-semibold">{user.name} <span className="ml-2 rounded-full bg-primary-soft px-2 py-1 text-xs text-primary">{roleLabels[user.role]}</span></div>
          <Link href="/dashboard/profile" onClick={closeMenus} className="block rounded-lg px-4 py-3 text-sm hover:bg-surface-muted">Update Profile</Link>
          <Link href={dashboardPaths[user.role]} onClick={closeMenus} className="block rounded-lg px-4 py-3 text-sm hover:bg-surface-muted">Dashboard</Link>
          <Button fullWidth variant="outline" onClick={() => { void handleSignOut(); }}>Sign Out</Button>
        </> : <><Link href="/login" onClick={closeMenus} className="block rounded-lg px-4 py-3 text-center text-sm font-semibold">Log In</Link><Link href="/register" onClick={closeMenus} className="block rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">Get Started</Link></>}</div>
      </div></div> : null}
    </header>
  );
}
