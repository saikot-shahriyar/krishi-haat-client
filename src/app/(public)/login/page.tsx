"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, getPostAuthDestination, getSafeNextPath, isAuthRole, type AuthRole } from "@/lib/auth-routing";
import { useToast } from "@/components/providers/toast-provider";

async function resolvePostLoginRole(signInData: unknown): Promise<AuthRole | null> {
  const signInRole = (signInData as { user?: { role?: unknown } } | null)?.user?.role;
  if (isAuthRole(signInRole)) return signInRole;

  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: sessionData } = await authClient.getSession();
    const sessionRole = (sessionData?.user as { role?: unknown } | undefined)?.role;
    if (isAuthRole(sessionRole)) return sessionRole;
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 200));
  }

  return null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? searchParams.get("callbackUrl");
  const nextPath = getSafeNextPath(nextParam);
  const registered = searchParams.get("registered") === "1";
  const oauthError = searchParams.get("error");
  const { showToast } = useToast();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const redirectStartedRef = useRef(false);
  const [hasResolvedSession, setHasResolvedSession] = useState(false);
  const [sessionCheckTimedOut, setSessionCheckTimedOut] = useState(false);

  const [authActionStarted, setAuthActionStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const shownNoticeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isSessionPending && !hasResolvedSession) {
      // Mark that the initial session check completed so background refetches
      // (e.g. tab focus) do not unmount the form. Deferred to avoid a
      // synchronous setState-in-effect lint violation.
      const id = window.setTimeout(() => setHasResolvedSession(true), 0);
      return () => window.clearTimeout(id);
    }
  }, [isSessionPending, hasResolvedSession]);

  // If the initial session check hangs (network issue/aborted request), stop
  // blocking the form so users can still attempt to log in.
  useEffect(() => {
    if (!isSessionPending || hasResolvedSession || sessionCheckTimedOut) return;
    const timer = window.setTimeout(() => setSessionCheckTimedOut(true), 3000);
    return () => window.clearTimeout(timer);
  }, [isSessionPending, hasResolvedSession, sessionCheckTimedOut]);

  useEffect(() => {
    if (oauthError && shownNoticeRef.current !== `oauth:${oauthError}`) {
      shownNoticeRef.current = `oauth:${oauthError}`;
      showToast("Google sign-in failed. Please try again or use email and password.", "error");
    } else if (registered && shownNoticeRef.current !== "registered") {
      shownNoticeRef.current = "registered";
      showToast("Account created successfully. Please log in to continue.", "success");
    }
  }, [oauthError, registered, showToast]);

  useEffect(() => {
    if (isSessionPending || authActionStarted) return;
    const role = (session?.user as { role?: unknown } | undefined)?.role;
    if (!session?.user || !isAuthRole(role)) return;
    if (redirectStartedRef.current) return;
    redirectStartedRef.current = true;
    router.replace(getDashboardPathForRole(role));
  }, [isSessionPending, session, router, authActionStarted]);

  const sessionRole = (session?.user as { role?: unknown } | undefined)?.role;
  const hasValidSession = !isSessionPending && !!session?.user && isAuthRole(sessionRole);
  const isInitialSessionCheck = isSessionPending && !hasResolvedSession && !sessionCheckTimedOut;

  // Keep the form mounted during background session refetches (e.g. tab focus)
  // so user input is not lost. Only block the UI for the initial session check
  // or while redirecting an already-authenticated user.
  if (isInitialSessionCheck || (hasValidSession && !authActionStarted)) {
    return (
      <section className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <p className="text-sm text-muted" role="status" aria-live="polite">Checking your session…</p>
      </section>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setAuthActionStarted(true);
    setIsSubmitting(true);

    try {
      const { data: signInData, error: signInError } = await authClient.signIn.email({
        email,
        password,
      });

      if (signInError) {
        showToast(signInError.message || "Could not sign in. Please check your details and try again.", "error");
        setAuthActionStarted(false);
        return;
      }

      const role = await resolvePostLoginRole(signInData);
      if (!role) {
        showToast(
          "Signed in, but your account role could not be confirmed. Please try again or refresh the page.",
          "error",
        );
        setAuthActionStarted(false);
        return;
      }

      const destination = getPostAuthDestination(nextPath, role);
      showToast("Logged in successfully.", "success");
      router.push(destination);
      router.refresh();
    } catch {
      showToast("Could not sign in due to a network error. Please check your connection and try again.", "error");
      setAuthActionStarted(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthActionStarted(true);
    setIsGoogleLoading(true);

    try {
      const callbackURL = `/auth/callback${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`;
      const { error: googleError } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL: `/login?error=google${nextPath ? `&next=${encodeURIComponent(nextPath)}` : ""}`,
        // New Google users default to buyer/user role on the server; redirect is resolved by actual session role.
        newUserCallbackURL: callbackURL,
      });

      if (googleError) {
        showToast(googleError.message || "Google sign-in could not be started.", "error");
        setAuthActionStarted(false);
        return;
      }
      // On success BetterAuth redirects the browser to Google.
    } catch {
      showToast("Could not start Google sign-in due to a network error. Please try again.", "error");
      setAuthActionStarted(false);
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <p className="text-sm font-semibold text-primary">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Log in to KrishiHaat</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Access your account and continue where you left off.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
          <Input label="Email Address" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          <Input label="Password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />

          <Button type="submit" fullWidth size="lg" disabled={isSubmitting || isGoogleLoading}>
            {isSubmitting ? "Logging in..." : "Log In"}
          </Button>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center"><span className="bg-surface px-3 text-xs text-muted">OR</span></div>
          </div>

          <Button
            type="button"
            variant="outline"
            fullWidth
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleSignIn}
          >
            {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
          </Button>

          <p className="text-center text-sm text-muted">
            New to KrishiHaat?{" "}
            <Link href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"} className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<section className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-12"><p className="text-sm text-muted">Loading…</p></section>}>
      <LoginForm />
    </Suspense>
  );
}
