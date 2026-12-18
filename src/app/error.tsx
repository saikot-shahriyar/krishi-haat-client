"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-danger">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">We couldn&apos;t load this page.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Please try again. If the problem continues, come back in a little while.
        </p>
        <div className="mt-6">
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </main>
  );
}
