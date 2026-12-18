"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

function getSafeNextPath(value: string | null): string {
  if (!value) return "/";
  // Only allow same-origin relative paths to prevent open redirects.
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next") ?? searchParams.get("callbackUrl"));
  const registered = searchParams.get("registered") === "1";
  const oauthError = searchParams.get("error");

  const [error, setError] = useState(
    oauthError ? "Google sign-in failed. Please try again or use email and password." : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setError("");
    setIsSubmitting(true);

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
      callbackURL: nextPath,
    });

    if (signInError) {
      setError(signInError.message || "Could not sign in. Please check your details and try again.");
      setIsSubmitting(false);
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  async function handleGoogleSignIn() {
    setError("");
    setIsGoogleLoading(true);

    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: nextPath,
      errorCallbackURL: "/login?error=google",
      // New Google users default to buyer/user role on the server (mapProfileToUser / hook).
      newUserCallbackURL: nextPath,
    });

    if (googleError) {
      setError(googleError.message || "Google sign-in could not be started.");
      setIsGoogleLoading(false);
    }
    // On success BetterAuth redirects the browser to Google.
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
          {registered ? (
            <p role="status" className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
              Account created. Please log in to continue.
            </p>
          ) : null}

          <Input label="Email Address" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          <Input label="Password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />

          {error ? <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p> : null}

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
            <Link href={nextPath !== "/" ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"} className="font-semibold text-primary hover:underline">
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
