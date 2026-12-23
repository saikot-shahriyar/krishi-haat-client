"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getPostAuthDestination, getSafeNextPath, isAuthRole } from "@/lib/auth-routing";
import { useToast } from "@/components/providers/toast-provider";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext = getSafeNextPath(nextParam);
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const { showToast } = useToast();
  const [timedOut, setTimedOut] = useState(false);
  const notifiedRef = useRef<string | null>(null);

  const loginHref = `/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`;

  useEffect(() => {
    if (!isPending) return;
    const timer = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(timer);
  }, [isPending]);

  useEffect(() => {
    if (sessionError) {
      if (notifiedRef.current !== "session-error") {
        notifiedRef.current = "session-error";
        showToast(sessionError.message || "Could not confirm your sign-in session. Please try logging in again.", "error");
      }
      return;
    }

    if (isPending && !timedOut) return;

    if (timedOut && isPending) {
      if (notifiedRef.current !== "timeout") {
        notifiedRef.current = "timeout";
        showToast("Sign-in is taking too long to confirm. Please try logging in again.", "error");
      }
      return;
    }

    const role = (session?.user as { role?: unknown } | undefined)?.role;
    if (session?.user && isAuthRole(role)) {
      router.replace(getPostAuthDestination(safeNext, role));
      return;
    }

    if (session?.user && !isAuthRole(role)) {
      if (notifiedRef.current !== "missing-role") {
        notifiedRef.current = "missing-role";
        showToast("Signed in, but your account role could not be confirmed. Please log in again.", "error");
      }
      return;
    }

    router.replace(loginHref);
  }, [isPending, session?.user, sessionError, timedOut, router, safeNext, loginHref, showToast]);

  const showError =
    Boolean(sessionError) ||
    (timedOut && isPending) ||
    (Boolean(session?.user) && !isAuthRole((session?.user as { role?: unknown } | undefined)?.role));

  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-6xl items-center justify-center px-4 py-12">
      <div className="text-center">
        <p className="text-sm text-muted">
          {showError ? "We could not confirm your sign-in." : "Signing you in…"}
        </p>
        {showError ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-muted">
              {sessionError?.message || "Please return to login and try again."}
            </p>
            <Link href={loginHref} className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Back to login
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex min-h-[60vh] w-full max-w-6xl items-center justify-center px-4 py-12">
          <p className="text-sm text-muted">Signing you in…</p>
        </section>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
