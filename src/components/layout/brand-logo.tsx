import Link from "next/link";

type BrandLogoProps = {
  className?: string;
  onClick?: () => void;
};

export function BrandLogo({ className = "", onClick }: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="KrishiHaat home"
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-md ${className}`.trim()}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className="size-6">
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
      <span className="text-xl font-extrabold tracking-tight text-foreground">
        Krishi<span className="text-primary">Haat</span>
      </span>
    </Link>
  );
}
