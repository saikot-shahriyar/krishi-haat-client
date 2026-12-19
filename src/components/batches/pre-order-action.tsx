"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/providers/toast-provider";
import { ApiError, createOrderAndInitiatePayment, getBatchById } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/constants";

type Role = "user" | "operator" | "admin";

function toRole(value: unknown): Role | null {
  return value === "admin" || value === "operator" || value === "user" ? value : null;
}

function isHarvestPassed(harvestDate: string): boolean {
  const date = new Date(harvestDate);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
}

function formatBdt(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value);
}

function formatKg(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function getErrorDetailsMessage(details: unknown): string | null {
  if (!details || typeof details !== "object") return null;
  const record = details as Record<string, unknown>;
  const first = Object.values(record).find((value) => typeof value === "string" && value.trim());
  return typeof first === "string" ? first : null;
}

type PreOrderActionProps = {
  batchId: string;
  minOrderKg: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
  availableKg: number;
  harvestDate: string;
  pricePerKg: number;
  deliveryCharge: number;
};

export function PreOrderAction({
  batchId,
  minOrderKg,
  status,
  availableKg,
  harvestDate,
  pricePerKg,
  deliveryCharge,
}: PreOrderActionProps) {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [quantityInput, setQuantityInput] = useState(String(minOrderKg || 1));
  const [phone, setPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const role = toRole((session?.user as { role?: unknown } | undefined)?.role);
  const soldOut = availableKg <= 0;
  const notOpen = status !== "open";
  const harvestPassed = isHarvestPassed(harvestDate);
  const loginHref = `/login?next=${encodeURIComponent(pathname || `/batches/${batchId}`)}`;

  const quantityValue = Number(quantityInput);
  const quantityIsWhole = Number.isInteger(quantityValue);
  const quantityIsValid = quantityIsWhole && quantityValue >= minOrderKg && quantityValue <= availableKg;
  const totalAmount = quantityIsValid ? quantityValue * pricePerKg + deliveryCharge : 0;

  const summary = useMemo(
    () => ({
      quantity: quantityIsValid ? quantityValue : null,
      unitPrice: pricePerKg,
      deliveryCharge,
      total: totalAmount,
    }),
    [deliveryCharge, pricePerKg, quantityIsValid, quantityValue, totalAmount],
  );

  if (role === "operator" || role === "admin") {
    return (
      <div className="rounded-xl border border-border bg-surface-muted p-4">
        <p className="text-sm font-medium text-foreground">Only buyers can place orders.</p>
        <p className="mt-1 text-sm text-muted">Operator and admin accounts cannot pre-order harvest batches.</p>
      </div>
    );
  }

  let disabledReason = "";
  if (soldOut) disabledReason = "This batch is sold out.";
  else if (notOpen) disabledReason = `This batch is no longer open for pre-orders (${status}).`;
  else if (harvestPassed) disabledReason = "The harvest date for this batch has passed.";

  if (disabledReason) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-50 disabled:pointer-events-none sm:w-auto"
        >
          Pre-order Now
        </button>
        <p className="text-sm text-muted" role="status">{disabledReason}</p>
      </div>
    );
  }

  if (isPending) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-70 sm:w-auto"
      >
        Pre-order Now
      </button>
    );
  }

  if (!session?.user) {
    return (
      <div className="space-y-3">
        <Link
          href={loginHref}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
        >
          Pre-order Now
        </Link>
        <p className="text-sm text-muted">You&apos;ll be asked to log in before placing an order.</p>
      </div>
    );
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {};
    const normalizedPhone = phone.trim();
    const normalizedDistrict = deliveryDistrict.trim();
    const normalizedAddress = deliveryAddress.trim();

    if (!quantityInput.trim()) errors.quantityKg = "Quantity is required.";
    else if (!Number.isFinite(quantityValue) || !quantityIsWhole) errors.quantityKg = "Quantity must be a whole number.";
    else if (quantityValue < minOrderKg) errors.quantityKg = `Minimum order is ${formatKg(minOrderKg)} kg.`;
    else if (quantityValue > availableKg) errors.quantityKg = `Only ${formatKg(availableKg)} kg is available.`;

    if (!normalizedPhone) errors.buyerPhone = "Phone number is required.";
    else if (normalizedPhone.length > 30) errors.buyerPhone = "Phone number must be 30 characters or less.";

    if (!normalizedDistrict) errors.deliveryDistrict = "Delivery district is required.";

    if (!normalizedAddress) errors.deliveryAddress = "Delivery address is required.";
    else if (normalizedAddress.length > 300) errors.deliveryAddress = "Delivery address must be 300 characters or less.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      showToast("Please fix the highlighted fields before continuing.", "error");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // Revalidate availability before payment initiation (server remains authoritative).
      const latestBatch = await getBatchById(batchId);
      if (latestBatch.status !== "open") {
        throw new ApiError("This batch is no longer open for pre-orders.", 400);
      }
      if (isHarvestPassed(latestBatch.harvestDate)) {
        throw new ApiError("The harvest date for this batch has passed.", 400);
      }
      if (latestBatch.availableKg < quantityValue) {
        setFieldErrors((prev) => ({
          ...prev,
          quantityKg: `Only ${formatKg(latestBatch.availableKg)} kg is available now.`,
        }));
        throw new ApiError(`Only ${formatKg(latestBatch.availableKg)} kg is available now.`, 400);
      }
      if (quantityValue < latestBatch.minOrderKg) {
        setFieldErrors((prev) => ({
          ...prev,
          quantityKg: `Minimum order is ${formatKg(latestBatch.minOrderKg)} kg.`,
        }));
        throw new ApiError(`Minimum order is ${formatKg(latestBatch.minOrderKg)} kg.`, 400);
      }

      const tokenResult = await authClient.$fetch<{ token?: string }>("/token");
      const token = tokenResult.data?.token;
      if (tokenResult.error || typeof token !== "string" || !token.trim()) {
        throw new ApiError("Your session could not be verified. Please log in again.", 401);
      }

      const result = await createOrderAndInitiatePayment(
        {
          batchId,
          quantityKg: quantityValue,
          buyerPhone: phone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          deliveryDistrict: deliveryDistrict.trim(),
        },
        token,
      );

      const gatewayUrl = result.data.gatewayUrl || result.data.GatewayPageURL;
      if (!gatewayUrl) {
        throw new ApiError("Payment gateway URL was not returned. Please try again.", 502);
      }

      showToast("Order created. Redirecting to secure payment...", "success");
      window.location.assign(gatewayUrl);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      const detailsMessage = getErrorDetailsMessage(apiError?.details);
      const message = detailsMessage || (error instanceof Error ? error.message : "Could not start payment.");

      if (apiError?.details && typeof apiError.details === "object") {
        const details = apiError.details as Record<string, unknown>;
        const nextFieldErrors: Record<string, string> = {};
        for (const key of ["quantityKg", "buyerPhone", "deliveryAddress", "deliveryDistrict"]) {
          const value = details[key];
          if (typeof value === "string" && value.trim()) nextFieldErrors[key] = value;
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors((prev) => ({ ...prev, ...nextFieldErrors }));
        }
      }

      setSubmitError(message);
      showToast(message, "error");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {!showForm ? (
        <Button type="button" size="lg" onClick={() => setShowForm(true)}>
          Pre-order Now
        </Button>
      ) : null}

      {showForm ? (
        <Card className="border-primary/20">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">Place your pre-order</h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  Confirm your delivery details and quantity. You&apos;ll be redirected to secure payment after submitting.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-md px-2 py-1 text-sm font-medium text-muted hover:bg-surface-muted hover:text-foreground"
                disabled={isSubmitting}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Name" name="buyerName" value={session.user.name || ""} readOnly disabled />
                <Input label="Email" name="buyerEmail" value={session.user.email || ""} readOnly disabled />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Phone"
                  name="buyerPhone"
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (fieldErrors.buyerPhone) setFieldErrors((prev) => ({ ...prev, buyerPhone: "" }));
                  }}
                  placeholder="01XXXXXXXXX"
                  autoComplete="tel"
                  required
                  maxLength={30}
                  error={fieldErrors.buyerPhone}
                />

                <div className="flex w-full flex-col gap-1.5">
                  <label htmlFor="deliveryDistrict" className="text-sm font-medium text-foreground">
                    Delivery District <span className="text-danger">*</span>
                  </label>
                  <select
                    id="deliveryDistrict"
                    name="deliveryDistrict"
                    value={deliveryDistrict}
                    onChange={(event) => {
                      setDeliveryDistrict(event.target.value);
                      if (fieldErrors.deliveryDistrict) setFieldErrors((prev) => ({ ...prev, deliveryDistrict: "" }));
                    }}
                    required
                    className={`min-h-11 w-full rounded-md border bg-surface px-3 py-2 text-sm text-foreground ${fieldErrors.deliveryDistrict ? "border-danger" : "border-border-strong"}`}
                  >
                    <option value="">Select delivery district</option>
                    {DISTRICTS.map((district) => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                  {fieldErrors.deliveryDistrict ? <p className="text-xs text-danger" role="alert">{fieldErrors.deliveryDistrict}</p> : null}
                </div>
              </div>

              <div className="flex w-full flex-col gap-1.5">
                <label htmlFor="deliveryAddress" className="text-sm font-medium text-foreground">
                  Delivery Address <span className="text-danger">*</span>
                </label>
                <textarea
                  id="deliveryAddress"
                  name="deliveryAddress"
                  value={deliveryAddress}
                  onChange={(event) => {
                    setDeliveryAddress(event.target.value);
                    if (fieldErrors.deliveryAddress) setFieldErrors((prev) => ({ ...prev, deliveryAddress: "" }));
                  }}
                  placeholder="House, road, area, and any delivery note"
                  required
                  maxLength={300}
                  rows={3}
                  className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground ${fieldErrors.deliveryAddress ? "border-danger" : "border-border-strong"}`}
                />
                {fieldErrors.deliveryAddress ? <p className="text-xs text-danger" role="alert">{fieldErrors.deliveryAddress}</p> : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-start">
                <Input
                  label="Quantity (kg)"
                  name="quantityKg"
                  type="number"
                  inputMode="numeric"
                  min={minOrderKg}
                  max={availableKg}
                  step={1}
                  value={quantityInput}
                  onChange={(event) => {
                    setQuantityInput(event.target.value);
                    if (fieldErrors.quantityKg) setFieldErrors((prev) => ({ ...prev, quantityKg: "" }));
                  }}
                  required
                  error={fieldErrors.quantityKg}
                  hint={`Minimum ${formatKg(minOrderKg)} kg. Available ${formatKg(availableKg)} kg.`}
                />

                <div className="rounded-xl border border-border bg-surface-muted p-4">
                  <p className="text-sm font-semibold text-foreground">Price summary</p>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted">Quantity</dt>
                      <dd className="font-medium text-foreground">{summary.quantity !== null ? `${formatKg(summary.quantity)} kg` : "—"}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted">Unit price</dt>
                      <dd className="font-medium text-foreground">৳{formatBdt(summary.unitPrice)} / kg</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted">Delivery charge</dt>
                      <dd className="font-medium text-foreground">৳{formatBdt(summary.deliveryCharge)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-border pt-2">
                      <dt className="font-semibold text-foreground">Total</dt>
                      <dd className="font-semibold text-foreground">
                        {summary.quantity !== null ? `৳${formatBdt(summary.total)}` : "Enter a valid quantity"}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-muted">
                    Calculation: quantity × price per kg + delivery charge. Final amount is confirmed by the server.
                  </p>
                </div>
              </div>

              {submitError ? <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">{submitError}</p> : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Redirecting to payment..." : "Proceed to Payment"}
                </Button>
                <p className="text-xs text-muted">You&apos;ll be redirected to SSLCommerz to complete payment securely.</p>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
