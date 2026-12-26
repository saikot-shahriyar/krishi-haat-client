"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BatchCard } from "@/components/batches/batch-card";
import { FadeIn } from "@/components/motion/fade-in";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getBatches } from "@/lib/api";
import { DISTRICTS } from "@/lib/constants";
import {
  CROP_CATEGORIES,
  type BatchListResponse,
  type BatchSort,
  type CropCategory,
} from "@/types/api";

const SORT_OPTIONS: { value: BatchSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-asc", label: "Harvest Date: Soonest" },
];

const LIMIT = 9;

function parseSort(value: string | null): BatchSort {
  if (value === "price-asc" || value === "price-desc" || value === "harvest-asc") return value;
  // Backward-compatible aliases (older links)
  if (value === "price_asc") return "price-asc";
  if (value === "price_desc") return "price-desc";
  if (value === "harvest_asc") return "harvest-asc";
  if (value === "harvest_desc" || value === "newest") return "newest";
  return "newest";
}

function parseCategory(value: string | null): CropCategory | "" {
  if (!value) return "";
  return (CROP_CATEGORIES as readonly string[]).includes(value) ? (value as CropCategory) : "";
}

function parsePage(value: string | null): number {
  const parsed = Number.parseInt(value ?? "1", 10);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return parsed;
}

function buildBatchesHref(
  current: URLSearchParams,
  updates: {
    search?: string;
    category?: string;
    district?: string;
    sort?: BatchSort;
    page?: number;
  },
) {
  const sp = new URLSearchParams(current.toString());
  const setOrDelete = (key: string, value: string | undefined, keep: boolean) => {
    if (keep && value) sp.set(key, value);
    else sp.delete(key);
  };

  const search = updates.search?.trim();
  setOrDelete("search", search, Boolean(search));

  const category = updates.category?.trim();
  setOrDelete("category", category, Boolean(category));

  const district = updates.district?.trim();
  setOrDelete("district", district, Boolean(district));

  const sort = updates.sort;
  if (sort && sort !== "newest") sp.set("sort", sort);
  else sp.delete("sort");

  const page = updates.page;
  if (page && page > 1) sp.set("page", String(page));
  else sp.delete("page");

  const qs = sp.toString();
  return qs ? `/batches?${qs}` : "/batches";
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: BatchListResponse };

function BatchGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: LIMIT }, (_, index) => (
        <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-surface">
          <div className="aspect-[4/3] bg-surface-muted" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 rounded bg-surface-muted" />
            <div className="h-5 w-3/4 rounded bg-surface-muted" />
            <div className="h-4 w-1/2 rounded bg-surface-muted" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="h-10 rounded bg-surface-muted" />
              <div className="h-10 rounded bg-surface-muted" />
              <div className="h-10 rounded bg-surface-muted" />
              <div className="h-10 rounded bg-surface-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BatchesListing() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = (searchParams.get("search") ?? "").trim();
  const category = parseCategory(searchParams.get("category"));
  const district = (searchParams.get("district") ?? "").trim();
  const sort = parseSort(searchParams.get("sort"));
  const page = parsePage(searchParams.get("page"));

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({ status: "loading" });
      try {
        const data = await getBatches({
          search: search || undefined,
          category: category || undefined,
          district: district || undefined,
          sort,
          page,
          limit: LIMIT,
        });
        if (cancelled) return;

        // If the requested page is out of range, move to the last valid page while preserving filters.
        if (data.totalPages > 0 && data.page > data.totalPages) {
          router.replace(buildBatchesHref(searchParams, { search, category, district, sort, page: data.totalPages }));
          return;
        }

        setState({ status: "ready", data });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : "Could not load harvest batches.";
        setState({ status: "error", message });
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [search, category, district, sort, page, reloadKey, router]);

  function pushWithFilters(next: { search?: string; category?: string; district?: string; sort?: BatchSort; page?: number }) {
    const href = buildBatchesHref(searchParams, {
      search: next.search ?? search,
      category: next.category ?? category,
      district: next.district ?? district,
      sort: next.sort ?? sort,
      page: next.page ?? 1,
    });
    router.push(href);
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("search") || "");
    pushWithFilters({ search: value, page: 1 });
  }

  function handleCategoryChange(value: string) {
    pushWithFilters({ category: value, page: 1 });
  }

  function handleDistrictChange(value: string) {
    pushWithFilters({ district: value, page: 1 });
  }

  function handleSortChange(value: string) {
    pushWithFilters({ sort: parseSort(value), page: 1 });
  }

  function clearFilters() {
    const sp = new URLSearchParams(searchParams.toString());
    ["search", "category", "district", "sort", "page"].forEach((k) => sp.delete(k));
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const hasActiveFilters = Boolean(search || category || district || sort !== "newest");

  return (
    <div className="space-y-6">
      <FadeIn>
        <Card className="p-4 sm:p-5">
          <form onSubmit={handleSearchSubmit} className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
            <Input
              key={search}
              label="Search harvests"
              name="search"
              defaultValue={search}
              placeholder="Search by batch title or crop name"
              aria-label="Search by batch title or crop name"
            />

            <div className="flex w-full flex-col gap-1.5">
              <label htmlFor="category" className="text-sm font-medium text-foreground">Crop category</label>
              <select
                id="category"
                value={category}
                onChange={(event) => handleCategoryChange(event.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
              >
                <option value="">All categories</option>
                {CROP_CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label htmlFor="district" className="text-sm font-medium text-foreground">District</label>
              <select
                id="district"
                value={district}
                onChange={(event) => handleDistrictChange(event.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
              >
                <option value="">All districts</option>
                {DISTRICTS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label htmlFor="sort" className="text-sm font-medium text-foreground">Sort by</label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => handleSortChange(event.target.value)}
                className="min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-3 lg:pb-0">
              <Button type="submit" className="w-full lg:w-auto">Search</Button>
            </div>
          </form>

          {hasActiveFilters ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <span className="text-sm text-muted">Active filters:</span>
              {search ? <Badge variant="outline">Search: {search}</Badge> : null}
              {category ? <Badge variant="outline">Category: {category}</Badge> : null}
              {district ? <Badge variant="outline">District: {district}</Badge> : null}
              {sort !== "newest" ? <Badge variant="outline">Sort: {SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort}</Badge> : null}
              <button type="button" onClick={clearFilters} className="ml-auto text-sm font-semibold text-primary hover:underline">
                Clear filters
              </button>
            </div>
          ) : null}
        </Card>
      </FadeIn>

      {state.status === "loading" ? (
        <div aria-busy="true" aria-label="Loading harvest batches">
          <p className="mb-4 text-sm text-muted">Loading harvest batches…</p>
          <BatchGridSkeleton />
        </div>
      ) : null}

      {state.status === "error" ? (
        <Card className="p-6 sm:p-8">
          <p className="text-sm font-semibold text-danger">Could not load batches</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">We hit a problem while fetching harvests.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{state.message}</p>
          <div className="mt-5">
            <Button type="button" onClick={() => setReloadKey((value) => value + 1)}>Try again</Button>
          </div>
        </Card>
      ) : null}

      {state.status === "ready" ? (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm text-muted">
                Showing <span className="font-semibold text-foreground">{state.data.data.batches.length}</span> of{" "}
                <span className="font-semibold text-foreground">{state.data.total}</span> open harvest{state.data.total === 1 ? "" : "s"}
              </p>
            </div>
            <p className="text-sm text-muted">
              Page {state.data.page} of {state.data.totalPages}
            </p>
          </div>

          {state.data.data.batches.length === 0 ? (
            <Card className="px-6 py-12 text-center sm:px-10">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" className="size-8"><path d="M19.5 4.5C12 4.5 6 7.1 6 13.1c0 2.5 1.8 4.2 4.2 4.2 6.1 0 9.3-6.1 9.3-12.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 20c2.8-5.1 6.3-8.2 11-10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </div>
              <h2 className="mt-5 text-xl font-bold text-foreground">No harvests found</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                {hasActiveFilters
                  ? "No open batches match your current search or filters. Try broadening your selection."
                  : "There are no open harvest batches available right now. Please check back soon."}
              </p>
              {hasActiveFilters ? (
                <div className="mt-6">
                  <Button type="button" variant="outline" onClick={clearFilters}>Clear filters</Button>
                </div>
              ) : null}
            </Card>
          ) : (
            <StaggerContainer
              key={state.data.data.batches.map((b) => b._id).join(",")}
              amount={0.05}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {state.data.data.batches.map((batch) => (
                <StaggerItem key={batch._id} className="h-full">
                  <BatchCard batch={batch} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}

          {state.data.totalPages > 1 ? (
            <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={state.data.page <= 1}
                onClick={() => pushWithFilters({ page: state.data.page - 1 })}
              >
                Previous
              </Button>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({ length: state.data.totalPages }, (_, i) => i + 1)
                  .filter((pageNumber) => {
                    const current = state.data.page;
                    return pageNumber === 1 || pageNumber === state.data.totalPages || Math.abs(pageNumber - current) <= 1;
                  })
                  .map((pageNumber, index, visiblePages) => {
                    const previous = visiblePages[index - 1];
                    const showGap = previous !== undefined && pageNumber - previous > 1;
                    const isCurrent = pageNumber === state.data.page;
                    return (
                      <div key={pageNumber} className="flex items-center gap-2">
                        {showGap ? <span className="px-1 text-sm text-muted">…</span> : null}
                        <button
                          type="button"
                          onClick={() => pushWithFilters({ page: pageNumber })}
                          aria-label={`Go to page ${pageNumber}`}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                            isCurrent
                              ? "bg-primary text-primary-foreground"
                              : "border border-border-strong bg-surface text-foreground hover:bg-surface-muted"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      </div>
                    );
                  })}
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={state.data.page >= state.data.totalPages}
                onClick={() => pushWithFilters({ page: state.data.page + 1 })}
              >
                Next
              </Button>
            </nav>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
