/**
 * Shared incident constants — label maps, order arrays, and display helpers.
 *
 * Centralized to eliminate duplication across incident pages.
 * Single source of truth for all incident-related enums.
 * Part of BO-2 fix: reduces ~2KB per file, single maintenance point.
 */

// ── Categories ──────────────────────────────────────────

export const CATEGORIES: Record<string, string> = {
  APPOINTMENT: "Appointment",
  BILLING: "Billing",
  CLINICAL_CARE: "Clinical Care",
  ACCESSIBILITY: "Accessibility",
  ADMINISTRATIVE: "Administrative",
  IT_SYSTEMS: "IT Systems",
  COMPLIANCE: "Compliance",
  WORKFORCE: "Workforce",
};

/** Same as CATEGORIES, alias for consistent naming */
export const CATEGORY_LABELS = CATEGORIES;

export const CATEGORY_ORDER = [
  "APPOINTMENT",
  "BILLING",
  "CLINICAL_CARE",
  "ACCESSIBILITY",
  "ADMINISTRATIVE",
];

// ── Origins ─────────────────────────────────────────────

export const ORIGINS: Record<string, string> = {
  customer: "Customer",
  branch: "Branch",
  internal: "Internal",
};

export const ORIGIN_LABELS = ORIGINS;

// ── Branches ────────────────────────────────────────────

export const BRANCHES: Record<string, string> = {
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

export const BRANCH_LABELS = BRANCHES;

// ── Statuses ────────────────────────────────────────────

export const STATUS_LABELS: Record<string, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  discarded: "Discarded",
};

export const STATUS_ORDER = ["OPEN", "CLOSED", "DISCARDED"];

export const STATUS_COLORS: Record<string, string> = {
  open: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  in_progress: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  discarded: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

// ── Scores ──────────────────────────────────────────────

export const SCORE_LABELS: Record<number, string> = {
  1: "Very dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very satisfied",
};

// ── Country order ───────────────────────────────────────

export const COUNTRY_ORDER = ["US", "UK"];

// ── Helpers ─────────────────────────────────────────────

export function pct(part: number, total: number): string {
  if (!total) return "0.0%";
  return ((part / total) * 100).toFixed(1) + "%";
}
