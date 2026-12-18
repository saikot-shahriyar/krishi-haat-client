import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Explore Batches" },
  { href: "/about", label: "About KrishiHaat" },
];

const accountLinks = [
  { href: "/login", label: "Log In" },
  { href: "/register", label: "Create Account" },
];

async function CopyrightYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-8 lg:py-14">
        <div className="max-w-md">
          <Link
            href="/"
            aria-label="KrishiHaat home"
            className="inline-flex items-center gap-2 rounded-md text-xl font-extrabold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
                <path d="M19.5 4.5C12 4.5 6 7.1 6 13.1c0 2.5 1.8 4.2 4.2 4.2 6.1 0 9.3-6.1 9.3-12.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 20c2.8-5.1 6.3-8.2 11-10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span>Krishi<span className="text-primary">Haat</span></span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            Bringing buyers and agricultural operators closer through a simpler way to discover fresh harvests.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-foreground">Explore</h2>
          <ul className="mt-4 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-primary focus-visible:rounded-sm"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-foreground">Your Account</h2>
          <ul className="mt-4 space-y-3">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-primary focus-visible:rounded-sm"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-center text-xs text-muted sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8">
          <p>© <Suspense fallback="2026"><CopyrightYear /></Suspense> KrishiHaat. All rights reserved.</p>
          <p>Connecting harvests with the people who need them.</p>
        </div>
      </div>
    </footer>
  );
}
