"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type UserRole = "user" | "operator" | "admin";

type NavbarUser = {
  name: string;
  role: UserRole;
};

type NavbarProps = {
  user?: NavbarUser | null;
  onSignOut?: () => void;
};

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Explore Batches" },
  { href: "/about", label: "About Us" },
];

const dashboardLabels: Record<UserRole, string> = {
  user: "My Dashboard",
  operator: "Operator Dashboard",
  admin: "Admin Dashboard",
};

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar({ user = null, onSignOut }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          onClick={closeMobileMenu}
          aria-label="KrishiHaat home"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
              <path d="M19.5 4.5C12 4.5 6 7.1 6 13.1c0 2.5 1.8 4.2 4.2 4.2 6.1 0 9.3-6.1 9.3-12.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4 20c2.8-5.1 6.3-8.2 11-10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-xl font-extrabold tracking-tight text-foreground">
            Krishi<span className="text-primary">Haat</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {publicLinks.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-primary-soft hover:text-primary ${active ? "bg-primary-soft text-primary" : "text-muted"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
              >
                {dashboardLabels[user.role]}
              </Link>
              <span className="max-w-32 truncate text-sm text-muted" title={user.name}>
                {user.name}
              </span>
              {onSignOut ? (
                <Button variant="outline" size="sm" onClick={onSignOut}>
                  Sign Out
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </nav>

      {mobileMenuOpen ? (
        <div id="mobile-navigation" className="border-t border-border bg-surface px-4 py-4 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {publicLinks.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-primary-soft hover:text-primary ${active ? "bg-primary-soft text-primary" : "text-foreground"}`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              {user ? (
                <>
                  <p className="px-4 text-sm text-muted">
                    Signed in as <span className="font-semibold text-foreground">{user.name}</span>
                  </p>
                  <Link
                    href="/dashboard"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-4 py-3 text-sm font-semibold text-primary hover:bg-primary-soft"
                  >
                    {dashboardLabels[user.role]}
                  </Link>
                  {onSignOut ? (
                    <Button
                      variant="outline"
                      fullWidth
                      onClick={() => {
                        closeMobileMenu();
                        onSignOut();
                      }}
                    >
                      Sign Out
                    </Button>
                  ) : null}
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="rounded-lg px-4 py-3 text-center text-sm font-semibold text-foreground hover:bg-surface-muted"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
