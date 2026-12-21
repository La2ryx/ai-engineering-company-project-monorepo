"use client";

import { useCallback, useEffect, useState } from "react";
import { getToken } from "@/lib/auth";

// ── Types ──────────────────────────────────────────────────

interface Incident {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  origin: string;
  branch: string;
  created_at: string;
  updated_at: string;
}

const STATUS_LABELS: Record<string, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  discarded: "Discarded",
};

const STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  in_progress:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  resolved:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  discarded:
    "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const ORIGIN_LABELS: Record<string, string> = {
  customer: "Customer",
  branch: "Branch",
  internal: "Internal",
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

const API_BASE = process.env.NEXT_PUBLIC_INCIDENT_API_URL || "";

type PageState = "loading" | "empty" | "data" | "error";

// Valid lifecycle transitions for the UI
const NEXT_STATUSES: Record<string, string[]> = {
  open: ["in_progress", "discarded"],
  in_progress: ["resolved", "discarded"],
  resolved: [],
  discarded: [],
};

export default function IncidentListPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [state, setState] = useState<PageState>("loading");
  const [errorMsg, setErrorMsg] = useState("");

  // Filters
  const [filterStatus, setFilterStatus] = useState("");
  const [filterOrigin, setFilterOrigin] = useState("");
  const [filterBranch, setFilterBranch] = useState("");

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const buildUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (filterStatus) params.set("status", filterStatus);
    if (filterOrigin) params.set("origin", filterOrigin);
    if (filterBranch) params.set("branch", filterBranch);
    const qs = params.toString();
    return `${API_BASE}/api/incidents${qs ? `?${qs}` : ""}`;
  }, [filterStatus, filterOrigin, filterBranch]);

  const fetchIncidents = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setState("loading");
    setErrorMsg("");

    try {
      const response = await fetch(buildUrl(), {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.detail || `Failed to load (${response.status})`);
      }

      const data: Incident[] = await response.json();
      setIncidents(data);
      setState(data.length === 0 ? "empty" : "data");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load incidents.");
      setState("error");
    }
  }, [buildUrl]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const handleStatusUpdate = useCallback(
    async (incidentId: string, newStatus: string) => {
      const token = getToken();
      if (!token) return;

      // Optimistic update
      const previousIncidents = [...incidents];
      setIncidents((prev) =>
        prev.map((i) => (i.id === incidentId ? { ...i, status: newStatus } : i))
      );
      setUpdatingId(incidentId);

      try {
        const response = await fetch(
          `${API_BASE}/api/incidents/${incidentId}/status`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status: newStatus }),
          }
        );

        if (!response.ok) {
          // Revert on failure
          setIncidents(previousIncidents);
          const body = await response.json().catch(() => null);
          const message = body?.message || body?.detail || "Status update failed.";
          alert(`❌ ${message}`);
        }
      } catch {
        // Revert on network error
        setIncidents(previousIncidents);
        alert("❌ Could not update status. Check your connection.");
      } finally {
        setUpdatingId(null);
      }
    },
    [incidents]
  );

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Incidents</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          View and manage reported incidents.
        </p>
      </div>

      {/* Filters */}
      <section className="flex flex-wrap gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-4">
        <div className="min-w-[140px]">
          <label htmlFor="filter-status" className="block text-xs font-medium mb-1 text-[var(--color-text-muted)]">
            Status
          </label>
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="min-w-[140px]">
          <label htmlFor="filter-origin" className="block text-xs font-medium mb-1 text-[var(--color-text-muted)]">
            Origin
          </label>
          <select
            id="filter-origin"
            value={filterOrigin}
            onChange={(e) => setFilterOrigin(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {Object.entries(ORIGIN_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="min-w-[180px]">
          <label htmlFor="filter-branch" className="block text-xs font-medium mb-1 text-[var(--color-text-muted)]">
            Branch
          </label>
          <select
            id="filter-branch"
            value={filterBranch}
            onChange={(e) => setFilterBranch(e.target.value)}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {Object.entries(BRANCH_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setFilterStatus("");
              setFilterOrigin("");
              setFilterBranch("");
            }}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-bg)]"
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Loading */}
      {state === "loading" && (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          <div className="animate-spin w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full mx-auto mb-3" />
          <p>Loading incidents…</p>
        </div>
      )}

      {/* Error */}
      {state === "error" && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300">
          <strong>Error:</strong> {errorMsg}
          <button
            type="button"
            onClick={fetchIncidents}
            className="ml-3 underline text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {state === "empty" && (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-lg font-medium">No incidents found</p>
          <p className="text-sm mt-1">
            No incidents match the current filters. Try adjusting your filter criteria or register a new incident.
          </p>
        </div>
      )}

      {/* Data */}
      {state === "data" && (
        <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
          <table className="min-w-full text-sm border-collapse">
            <thead className="bg-[var(--color-card)]">
              <tr>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Title</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Category</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Status</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Origin</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Branch</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Created</th>
                <th className="px-4 py-2 text-left font-medium border-b border-[var(--color-border)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc) => (
                <tr
                  key={inc.id}
                  className="border-b border-[var(--color-border)] hover:bg-[var(--color-primary-light)]/5"
                >
                  <td className="px-4 py-2 max-w-xs">
                    <div className="font-medium truncate" title={inc.title}>
                      {inc.title}
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    {CATEGORY_LABELS[inc.category] || inc.category}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[inc.status] || ""
                      }`}
                    >
                      {STATUS_LABELS[inc.status] || inc.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {ORIGIN_LABELS[inc.origin] || inc.origin}
                  </td>
                  <td className="px-4 py-2 max-w-[140px]">
                    <span className="truncate block" title={BRANCH_LABELS[inc.branch] || inc.branch}>
                      {BRANCH_LABELS[inc.branch] || inc.branch}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[var(--color-text-muted)] text-xs">
                    {formatDate(inc.created_at)}
                  </td>
                  <td className="px-4 py-2">
                    {NEXT_STATUSES[inc.status]?.length > 0 ? (
                      <div className="flex gap-1">
                        {NEXT_STATUSES[inc.status].map((nextStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            disabled={updatingId === inc.id}
                            onClick={() => handleStatusUpdate(inc.id, nextStatus)}
                            className="rounded-md border border-[var(--color-border)] px-2 py-1 text-xs hover:bg-[var(--color-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {updatingId === inc.id ? "…" : STATUS_LABELS[nextStatus]}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--color-text-muted)]">
                        —
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}