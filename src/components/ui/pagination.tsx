"use client";

import { Button } from "@/components/ui/button";

type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

function getPages(current: number, total: number): Array<number | "..."> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | "..."> = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) pages.push("...");
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < total - 1) pages.push("...");
  pages.push(total);
  return pages;
}

export function Pagination({ page, totalPages, onPageChange, disabled }: Props) {
  if (totalPages <= 1) return null;
  const pages = getPages(page, totalPages);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Pagination">
      <p className="text-sm text-muted">Page <span className="font-medium text-foreground">{page}</span> of <span className="font-medium text-foreground">{totalPages}</span></p>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => onPageChange(page - 1)} disabled={disabled || page <= 1}>Previous</Button>
        {pages.map((p, i) => p === "..." ? (
          <span key={`e-${i}`} className="px-2 text-sm text-muted">…</span>
        ) : (
          <Button
            key={p}
            variant={p === page ? "primary" : "outline"}
            onClick={() => onPageChange(p)}
            disabled={disabled}
            aria-current={p === page ? "page" : undefined}
            className="min-w-10"
          >
            {p}
          </Button>
        ))}
        <Button variant="outline" onClick={() => onPageChange(page + 1)} disabled={disabled || page >= totalPages}>Next</Button>
      </div>
    </nav>
  );
}
