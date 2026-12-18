import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";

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

// TODO: Replace placeholder contact details with real KrishiHaat contact information.
const contactInfo = {
  email: "support@krishihaat.example.com",
  phone: "+880 1XXX-XXXXXX",
  address: "Dhaka, Bangladesh (update with real address)",
};

// TODO: Replace placeholder URLs with real KrishiHaat social media profile URLs.
const socialLinks = [
  {
    label: "Facebook",
    href: "https://example.com/krishihaat/facebook",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.44 2.91h-2.34V20A10 10 0 0 0 22 12.06Z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://example.com/krishihaat/x",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://example.com/krishihaat/instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9Zm10.25 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://example.com/krishihaat/youtube",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
        <path d="M23.5 6.2a3 3 0 0 0-2.11-2.13C19.55 3.56 12 3.56 12 3.56s-7.55 0-9.39.51A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .61 5.8 3 3 0 0 0 2.11 2.13c1.84.51 9.39.51 9.39.51s7.55 0 9.39-.51a3 3 0 0 0 2.11-2.13A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
      </svg>
    ),
  },
] as const;

async function CopyrightYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] lg:px-8 lg:py-14">
        <div className="max-w-md">
          <Link
            href="/"
            aria-label="KrishiHaat home"
            className="inline-flex items-center gap-2 rounded-md text-xl font-extrabold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
                <path
                  d="M19.5 4.5C12 4.5 6 7.1 6 13.1c0 2.5 1.8 4.2 4.2 4.2 6.1 0 9.3-6.1 9.3-12.8Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M4 20c2.8-5.1 6.3-8.2 11-10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <span>
              Krishi<span className="text-primary">Haat</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            Fresh harvests, fair prices, and a simpler way for buyers to connect with trusted agricultural operators across Bangladesh.
          </p>

          <div className="mt-6">
            <h2 className="text-sm font-bold text-foreground">Follow Us</h2>
            <ul className="mt-3 flex flex-wrap items-center gap-3">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (placeholder link)`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted transition-colors hover:border-primary/30 hover:bg-primary-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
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
              <a href="tel:+8801000000000" className="mt-1 inline-block transition-colors hover:text-primary focus-visible:rounded-sm">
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
