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
