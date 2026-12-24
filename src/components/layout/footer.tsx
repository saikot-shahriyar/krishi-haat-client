import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@/components/layout/brand-logo";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/about", label: "About" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/login", label: "Login / Register" },
];

const cropCategories = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

const socialLinks = [
  {
    label: "Facebook",
    href: "https://facebook.com/krishihaat",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/krishihaat",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

const contactInfo = {
  email: "support@krishihaat.com",
  phone: "+880 1736-000000",
  phoneHref: "tel:+8801736000000",
  address: "Bosua, Rajshahi, Bangladesh",
};

async function CopyrightYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] lg:px-8 lg:py-14">
        <div className="max-w-md">
          <BrandLogo />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            Fresh harvests, fair prices, and a simpler way for buyers to connect with trusted agricultural operators across Bangladesh.
          </p>
          <div className="mt-6">
            <p className="text-sm font-medium text-foreground">Follow us</p>
            <div className="mt-3 flex items-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow KrishiHaat on ${link.label}`}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary focus-visible:rounded-full"
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold text-foreground">Quick Links</h2>
          <ul className="mt-4 space-y-3">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="text-sm text-muted transition-colors hover:text-primary focus-visible:rounded-sm">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-foreground">Crop Categories</h2>
          <ul className="mt-4 space-y-3">
            {cropCategories.map((category) => (
              <li key={category}>
                <Link
                  href={`/batches?category=${encodeURIComponent(category)}`}
                  className="text-sm text-muted transition-colors hover:text-primary focus-visible:rounded-sm"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-foreground">Contact</h2>
          <ul className="mt-4 space-y-4 text-sm text-muted">
            <li>
              <p className="font-medium text-foreground">Email</p>
              <a href={`mailto:${contactInfo.email}`} className="mt-1 inline-block transition-colors hover:text-primary focus-visible:rounded-sm">
                {contactInfo.email}
              </a>
            </li>
            <li>
              <p className="font-medium text-foreground">Phone</p>
              <a href={contactInfo.phoneHref} className="mt-1 inline-block transition-colors hover:text-primary focus-visible:rounded-sm">
                {contactInfo.phone}
              </a>
            </li>
            <li>
              <p className="font-medium text-foreground">Address</p>
              <p className="mt-1 leading-6">{contactInfo.address}</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-center text-xs text-muted sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8">
          <p>
            © <Suspense fallback="2026"><CopyrightYear /></Suspense> KrishiHaat. All rights reserved.
          </p>
          <p>Farm-fresh connections, built for Bangladesh.</p>
        </div>
      </div>
    </footer>
  );
}
