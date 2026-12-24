"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, getPostAuthDestination, getSafeNextPath, isAuthRole, type AuthRole } from "@/lib/auth-routing";
import { useToast } from "@/components/providers/toast-provider";
import { DISTRICTS } from "@/lib/constants";

const PASSWORD_RULE_MESSAGE =
  "Password must be at least 6 characters and include at least one uppercase and one lowercase letter.";

function validateRegistrationPassword(password: string): string | null {
  if (password.length < 6) return PASSWORD_RULE_MESSAGE;
  if (!/[A-Z]/.test(password)) return PASSWORD_RULE_MESSAGE;
  if (!/[a-z]/.test(password)) return PASSWORD_RULE_MESSAGE;
  return null;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? searchParams.get("callbackUrl");
  const nextPath = getSafeNextPath(nextParam);
  const { showToast } = useToast();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const redirectStartedRef = useRef(false);

  const [authActionStarted, setAuthActionStarted] = useState(false);
  const [accountType, setAccountType] = useState<AuthRole>("user");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  if (isSessionPending || (hasValidSession && !authActionStarted)) {
    return (
      <section className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <p className="text-sm text-muted" role="status" aria-live="polite">Checking your session…</p>
      </section>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const passwordValidationError = validateRegistrationPassword(password);
    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      form.reportValidity();
      return;
    }

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const district = String(formData.get("district") || "").trim();
    const farmName = String(formData.get("farmName") || "").trim();

    // Public registration is limited to buyer/user or operator. Admin is never selectable.
    const role: "user" | "operator" = accountType === "operator" ? "operator" : "user";

    setAuthActionStarted(true);
    setIsSubmitting(true);

    try {
      const { data, error: signUpError } = await authClient.signUp.email({
        name,
        email,
        password,
        // Additional fields configured on the server (BetterAuth user.additionalFields).
        phone,
        district,
        role,
        ...(role === "operator" ? { farmName } : {}),
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (signUpError) {
        const message = signUpError.message || "Could not create account. Please check your details and try again.";
        showToast(message, "error");
        setAuthActionStarted(false);
        return;
      }

      showToast("Account created successfully.", "success");

      // Server is configured with autoSignIn; continue to the role dashboard only
      // after the new session is confirmed and synced into the shared BetterAuth store.
      const { data: sessionData, error: sessionError } = await authClient.getSession();
      const confirmedSession = sessionData?.session && sessionData?.user ? sessionData : null;
      let sessionSynchronized = false;
      if (confirmedSession) {
        try {
          // Sync the shared BetterAuth session store before navigating so the
          // dashboard route guard does not see a stale signed-out snapshot.
          authClient.hydrateSession(confirmedSession);
          sessionSynchronized = true;
        } catch {
          sessionSynchronized = false;
        }
      }
      const sessionRole = (confirmedSession?.user as { role?: unknown } | undefined)?.role;
      const signUpRole = (data?.user as { role?: unknown } | undefined)?.role;
      const resolvedRole = isAuthRole(sessionRole) ? sessionRole : isAuthRole(signUpRole) ? signUpRole : null;

      if (!confirmedSession || sessionError || !sessionSynchronized) {
        showToast("Account created, but your session could not be confirmed. Please log in to continue.", "error");
        setAuthActionStarted(false);
        router.push(`/login?registered=1${nextPath ? `&next=${encodeURIComponent(nextPath)}` : ""}`);
        return;
      }

      if (!resolvedRole) {
        showToast("Account created, but your role could not be confirmed. Please log in to continue.", "error");
        setAuthActionStarted(false);
        router.push(`/login?registered=1${nextPath ? `&next=${encodeURIComponent(nextPath)}` : ""}`);
        return;
      }

      router.push(getPostAuthDestination(nextPath, resolvedRole));
      router.refresh();
    } catch {
      showToast("Could not create account due to a network error. Please check your connection and try again.", "error");
      setAuthActionStarted(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto grid min-h-[70vh] w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-16">
      <div className="hidden rounded-3xl bg-primary px-9 py-12 text-primary-foreground lg:block">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-foreground/75">Grow with KrishiHaat</p>
        <h1 className="mt-5 text-4xl font-bold leading-tight">A better connection between harvests and buyers.</h1>
        <p className="mt-5 max-w-sm leading-7 text-primary-foreground/80">Create an account to discover harvests or bring your farm produce to more people.</p>
      </div>

      <div className="mx-auto w-full max-w-xl">
        <div className="mb-7">
          <p className="text-sm font-semibold text-primary">Create your account</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Join KrishiHaat</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Enter your details to get started. You can choose a buyer or operator account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
          <Input label="Full Name" name="name" placeholder="Your full name" autoComplete="name" required />
          <Input label="Email Address" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            autoComplete="new-password"
            minLength={6}
            value={password}
            onChange={(e) => {
              const value = e.target.value;
              setPassword(value);
              setPasswordError(value ? validateRegistrationPassword(value) : null);
            }}
            onBlur={() => setPasswordError(password ? validateRegistrationPassword(password) : PASSWORD_RULE_MESSAGE)}
            error={passwordError ?? undefined}
            hint="At least 6 characters, with at least one uppercase and one lowercase letter."
            required
          />
          <Input label="Phone Number" name="phone" type="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required />

          <div className="flex w-full flex-col gap-1.5">
            <label htmlFor="district" className="text-sm font-medium text-foreground">District <span className="text-danger">*</span></label>
            <select id="district" name="district" required defaultValue="" className="min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring">
              <option value="" disabled>Select your district</option>
              {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-foreground">Account Type <span className="text-danger">*</span></legend>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${accountType === "user" ? "border-primary bg-primary-soft text-primary" : "border-border text-foreground"}`}>
                <input type="radio" name="role" value="user" checked={accountType === "user"} onChange={() => setAccountType("user")} />
                Buyer
              </label>
              <label className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm transition-colors ${accountType === "operator" ? "border-primary bg-primary-soft text-primary" : "border-border text-foreground"}`}>
                <input type="radio" name="role" value="operator" checked={accountType === "operator"} onChange={() => setAccountType("operator")} />
                Operator
              </label>
            </div>
          </fieldset>

          {accountType === "operator" ? (
            <Input label="Farm / Group Name" name="farmName" placeholder="e.g. Barind Mango Growers" required />
          ) : null}

          <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"} className="font-semibold text-primary hover:underline">Log in</Link>
          </p>
        </form>

        <p className="mt-4 text-center text-xs text-muted">
          Admin accounts are created separately and cannot be registered here.
          {accountType === "operator" ? " Operator accounts require admin verification before batch management." : ""}
        </p>
      </div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<section className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-12"><p className="text-sm text-muted">Loading…</p></section>}>
      <RegisterForm />
    </Suspense>
  );
}
