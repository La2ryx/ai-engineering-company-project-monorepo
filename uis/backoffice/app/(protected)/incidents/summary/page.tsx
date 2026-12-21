"use client";

import { useCallback, useEffect, useState } from "react";
import { getToken } from "@/lib/auth";

// ── Types ──────────────────────────────────────────────────

interface Summary {
  by_status: Record<string, number>;
  by_category: Record<string, number>;
  by_origin: Record<string, number>;
  by_branch: Record<string, number>;
}

const STATUS_LABELS: Record<string, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  discarded: "Discarded",
};

const ORIGIN_LABELS: Record<string, string> = {
  customer: "Customer",
  branch: "Branch",
  internal: "Internal",
};

const CATEGORY_LABELS: Record<string, string> = {
  APPOINTMENT: "Appointment",
  BILLING: "Billing",
  CLINICAL_CARE: "Clinical Care",
  ACCESSIBILITY: "Accessibility",
  ADMINISTRATIVE: "Administrative",
  IT_SYSTEMS: "IT Systems",
  COMPLIANCE: "Compliance",
  WORKFORCE: "Workforce",
};

const BRANCH_LABELS: Record<string, string> = {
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

type PageState = "loading" | "done" | "error";

export default function IncidentSummaryPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [state, setState] = useState<PageState>("loading");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchSummary = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setState("loading");
    setErrorMsg("");

    try {
      const response = await fetch(`${API_BASE}/api/incidents/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.detail || `Failed to load summary (${response.status})`);
      }

      const data: Summary = await response.json();
      setSummary(data);
      setState("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load summary.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const total = summary
    ? Object.values(summary.by_status).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Incident Summary</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Aggregated totals across all incidents.
        </p>
      </div>

      {/* Loading — must not break the rest of the page */}
      {state === "loading" && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-8">
          <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
            <div className="animate-spin w-5 h-5 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
            <span>Loading summary…</span>
          </div>
        </div>
      )}

      {/* Error — inline, does not break page */}
      {state === "error" && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4 text-amber-700 dark:text-amber-300">
          <strong>Summary unavailable:</strong> {errorMsg}
          <button
            type="button"
            onClick={fetchSummary}
            className="ml-3 underline text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary data */}
      {state === "done" && summary && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard label="Open" value={summary.by_status.open ?? 0} color="text-blue-600" />
            <StatCard label="In Progress" value={summary.by_status.in_progress ?? 0} color="text-amber-600" />
            <StatCard label="Resolved" value={summary.by_status.resolved ?? 0} color="text-emerald-600" />
            <StatCard label="Discarded" value={summary.by_status.discarded ?? 0} color="text-gray-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* By Status */}
            <SummaryTable
              title="By Status"
              data={summary.by_status}
              labels={STATUS_LABELS}
              total={total}
            />

            {/* By Origin */}
            <SummaryTable
              title="By Origin"
              data={summary.by_origin}
              labels={ORIGIN_LABELS}
              total={total}
            />

            {/* By Category */}
            <SummaryTable
              title="By Category"
              data={summary.by_category}
              labels={CATEGORY_LABELS}
              total={total}
            />
          </div>

          {/* By Branch */}
          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
            <h3 className="text-sm font-semibold mb-3">By Branch</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-sm">
              {Object.entries(summary.by_branch)
                .filter(([, count]) => count > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([branch, count]) => (
                  <div
                    key={branch}
                    className="flex justify-between rounded-md border border-[var(--color-border)] px-3 py-1.5"
                  >
                    <span className="text-[var(--color-text-muted)] truncate mr-2">
                      {BRANCH_LABELS[branch] || branch}
                    </span>
                    <span className="font-mono font-medium">{count}</span>
                  </div>
                ))}
              {Object.values(summary.by_branch).every((v) => v === 0) && (
                <span className="text-sm text-[var(--color-text-muted)] col-span-full">
                  No incidents registered yet.
                </span>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
      <p className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wide">
        {label}
      </p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function SummaryTable({
  title,
  data,
  labels,
  total,
}: {
  title: string;
  data: Record<string, number>;
  labels: Record<string, string>;
  total: number;
}) {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  if (entries.length === 0) {
    return (
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
        <h3 className="text-sm font-semibold mb-2">{title}</h3>
        <p className="text-sm text-[var(--color-text-muted)]">No data</p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5">
      <h3 className="text-sm font-semibold mb-3">{title}</h3>
      <div className="space-y-2 text-sm">
        {entries.map(([key, count]) => (
          <div key={key} className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-[var(--color-text-muted)]">
              {labels[key] || key}
            </span>
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded h-4 overflow-hidden">
              <div
                className="bg-[var(--color-primary)] h-full rounded transition-all"
                style={{
                  width: total > 0 ? `${(count / total) * 100}%` : "0%",
                }}
              />
            </div>
            <span className="font-mono w-8 text-right">{count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}