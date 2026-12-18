"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setMessage("Your details look valid. Sign-in will be enabled when authentication is connected.");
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
          {message ? <p role="status" className="rounded-lg bg-info-soft px-3 py-2 text-sm text-info">{message}</p> : null}
          <Button type="submit" fullWidth size="lg">Log In</Button>
          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center"><span className="bg-surface px-3 text-xs text-muted">OR</span></div>
          </div>
          <Button type="button" variant="outline" fullWidth onClick={() => setMessage("Google sign-in will be enabled when BetterAuth is connected.")}>Continue with Google</Button>
          <p className="text-center text-sm text-muted">New to KrishiHaat? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
        </form>
      </div>
    </section>
  );
}
