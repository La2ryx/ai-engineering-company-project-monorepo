"use client";

import { useCallback, useEffect, useState } from "react";
import { getToken } from "@/lib/auth";

// ── Constants from shared models (must match backend) ──────

const CATEGORIES: Record<string, string> = {
  APPOINTMENT: "Appointment",
  BILLING: "Billing",
  CLINICAL_CARE: "Clinical Care",
  ACCESSIBILITY: "Accessibility",
  ADMINISTRATIVE: "Administrative",
  IT_SYSTEMS: "IT Systems",
  COMPLIANCE: "Compliance",
  WORKFORCE: "Workforce",
};

const ORIGINS: Record<string, string> = {
  customer: "Customer",
  branch: "Branch",
  internal: "Internal",
};

const BRANCHES: Record<string, string> = {
  "us-tx-austin-central": "Austin Central (TX)",
  "us-tx-austin-north": "Austin North (TX)",
  "us-tx-houston": "Houston (TX)",
  "us-fl-miami": "Miami (FL)",
  "us-fl-orlando": "Orlando (FL)",
  "us-fl-tampa": "Tampa (FL)",
  "us-ga-atlanta-midtown": "Atlanta Midtown (GA)",
  "us-ga-atlanta-buckhead": "Atlanta Buckhead (GA)",
  "us-ga-savannah": "Savannah (GA)",
  "uk-lon-canary-wharf": "London Canary Wharf",
  "uk-lon-kensington": "London Kensington",
  "uk-man-manchester": "Manchester",
  central: "Central Office",
};

const API_BASE = process.env.NEXT_PUBLIC_INCIDENT_API_URL || "";

interface FieldError {
  field: string;
  message: string;
}

type PageState = "idle" | "submitting" | "success" | "error";

export default function RegisterIncidentPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [origin, setOrigin] = useState("");
  const [branch, setBranch] = useState("");
  const [state, setState] = useState<PageState>("idle");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [serverError, setServerError] = useState("");

  // Reset form on success
  const resetForm = useCallback(() => {
    setTitle("");
    setDescription("");
    setCategory("");
    setOrigin("");
    setBranch("");
    setErrors([]);
    setServerError("");
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErrors([]);
      setServerError("");
      setState("submitting");

      const token = getToken();
      if (!token) {
        setServerError("You must be signed in.");
        setState("error");
        return;
      }

      try {
        const response = await fetch(`${API_BASE}/api/incidents`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            category,
            origin,
            branch,
          }),
        });

        if (response.status === 201) {
          const data = await response.json();
          setState("success");
          setTimeout(() => {
            resetForm();
            setState("idle");
          }, 2000);
        } else if (response.status === 400) {
          const body = await response.json().catch(() => null);
          if (body?.detail && Array.isArray(body.detail)) {
            setErrors(body.detail);
          } else if (body?.field) {
            setErrors([body]);
          } else {
            setErrors([{ field: "form", message: body?.message || "Validation failed." }]);
          }
          setState("error");
        } else {
          const body = await response.json().catch(() => null);
          setServerError(body?.detail || `Server error (${response.status})`);
          setState("error");
        }
      } catch (err) {
        setServerError(err instanceof Error ? err.message : "Could not submit the form.");
        setState("error");
      }
    },
    [title, description, category, origin, branch, resetForm]
  );

  const fieldError = (field: string) =>
    errors.find((e) => e.field === field || e.field.endsWith(`.${field}`))?.message;

  const isSubmitting = state === "submitting";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Register Incident</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Report a new incident in the centralized system.
        </p>
      </div>

      {/* Success banner */}
      {state === "success" && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 p-4 text-emerald-700 dark:text-emerald-300">
          ✅ Incident registered successfully! Form will clear shortly.
        </div>
      )}

      {/* Server error */}
      {serverError && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300">
          ❌ {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 space-y-5"
      >
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
            required
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50"
            placeholder="Brief title of the incident"
          />
          {fieldError("title") && (
            <p className="text-xs text-red-500 mt-1">{fieldError("title")}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
            required
            rows={4}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50"
            placeholder="Detailed description of the incident"
          />
          {fieldError("description") && (
            <p className="text-xs text-red-500 mt-1">{fieldError("description")}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label htmlFor="category" className="block text-sm font-medium mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={isSubmitting}
            required
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50"
          >
            <option value="">Select a category</option>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldError("category") && (
            <p className="text-xs text-red-500 mt-1">{fieldError("category")}</p>
          )}
        </div>

        {/* Origin */}
        <div>
          <label htmlFor="origin" className="block text-sm font-medium mb-1">
            Origin <span className="text-red-500">*</span>
          </label>
          <select
            id="origin"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            disabled={isSubmitting}
            required
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50"
          >
            <option value="">Select origin</option>
            {Object.entries(ORIGINS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldError("origin") && (
            <p className="text-xs text-red-500 mt-1">{fieldError("origin")}</p>
          )}
        </div>

        {/* Branch — always visible and required */}
        <div
          className={
            origin === "branch"
              ? "rounded-lg border-2 border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/10 p-4 -mx-1"
              : ""
          }
        >
          <label htmlFor="branch" className="block text-sm font-medium mb-1">
            Branch <span className="text-red-500">*</span>
            {origin === "branch" && (
              <span className="ml-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                ⬥ Branch-origin incident
              </span>
            )}
          </label>
          <select
            id="branch"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            disabled={isSubmitting}
            required
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] disabled:opacity-50"
          >
            <option value="">Select a branch</option>
            {Object.entries(BRANCHES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldError("branch") && (
            <p className="text-xs text-red-500 mt-1">{fieldError("branch")}</p>
          )}
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-[var(--color-primary)] text-white px-6 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting…
              </span>
            ) : (
              "Register Incident"
            )}
          </button>
          <button
            type="button"
            onClick={resetForm}
            disabled={isSubmitting}
            className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg)] disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}