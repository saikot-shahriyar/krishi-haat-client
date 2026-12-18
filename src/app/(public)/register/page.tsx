"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const districts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapai Nawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon"
];

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<"user" | "operator">("user");
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setMessage("Your details look valid. Account creation will be enabled when authentication is connected.");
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
          <Input label="Password" name="password" type="password" placeholder="Create a strong password" autoComplete="new-password" minLength={6} pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}" title="Use at least 6 characters, including one uppercase and one lowercase letter." hint="At least 6 characters, with one uppercase and one lowercase letter." required />
          <Input label="Phone Number" name="phone" type="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required />

          <div className="flex w-full flex-col gap-1.5">
            <label htmlFor="district" className="text-sm font-medium text-foreground">District <span className="text-danger">*</span></label>
            <select id="district" name="district" required defaultValue="" className="min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring">
              <option value="" disabled>Select your district</option>
              {districts.map((district) => <option key={district} value={district}>{district}</option>)}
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

          {message ? <p role="status" className="rounded-lg bg-info-soft px-3 py-2 text-sm text-info">{message}</p> : null}
          <Button type="submit" fullWidth size="lg">Create Account</Button>
          <p className="text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Log in</Link></p>
        </form>
        <p className="mt-4 text-center text-xs text-muted">Admin accounts are created separately and cannot be registered here.</p>
      </div>
    </section>
  );
}
