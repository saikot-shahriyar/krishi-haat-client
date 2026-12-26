"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SafeImage } from "@/components/ui/safe-image";
import type { Batch } from "@/types/api";

function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatKg(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value);
}

type BatchCardProps = {
  batch: Batch;
};

export function BatchCard({ batch }: BatchCardProps) {
  const soldOut = batch.availableKg <= 0;
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="h-full rounded-xl"
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -6,
              scale: 1.018,
              boxShadow: "0 18px 34px -12px rgba(17, 24, 39, 0.16), 0 6px 14px -4px rgba(17, 24, 39, 0.08)",
            }
      }
      whileTap={reduceMotion ? undefined : { scale: 0.992 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <SafeImage
          src={batch.image}
          alt={batch.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Badge variant="info">{batch.category}</Badge>
          {soldOut ? <Badge variant="danger">Sold Out</Badge> : null}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-primary">{batch.cropName}</p>
        <h2 className="mt-2 line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug text-foreground">{batch.title}</h2>
        <p className="mt-1 min-h-5 truncate text-sm text-muted">{batch.farmName}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-muted">District</dt>
            <dd className="mt-0.5 truncate font-medium text-foreground">{batch.district}</dd>
          </div>
          <div>
            <dt className="text-muted">Harvest date</dt>
            <dd className="mt-0.5 font-medium text-foreground">{formatHarvestDate(batch.harvestDate)}</dd>
          </div>
          <div>
            <dt className="text-muted">Price</dt>
            <dd className="mt-0.5 truncate font-semibold text-foreground">৳{formatPrice(batch.pricePerKg)} <span className="font-normal text-muted">/ kg</span></dd>
          </div>
          <div>
            <dt className="text-muted">Available</dt>
            <dd className={`mt-0.5 font-medium ${soldOut ? "text-danger" : "text-foreground"}`}>
              {soldOut ? "0 kg" : `${formatKg(batch.availableKg)} kg`}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="min-w-0 flex-1 truncate text-xs text-muted">{soldOut ? "Ordering unavailable for this batch." : `Min. order ${formatKg(batch.minOrderKg)} kg`}</p>
          <Link
            href={`/batches/${encodeURIComponent(batch._id)}`}
            className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              soldOut
                ? "border border-border-strong bg-surface text-foreground hover:bg-surface-muted"
                : "bg-primary text-primary-foreground hover:bg-primary-hover"
            }`}
            aria-label={`View details for ${batch.title}`}
          >
            View Details
          </Link>
        </div>
      </CardContent>
    </Card>
    </motion.div>
  );
}
