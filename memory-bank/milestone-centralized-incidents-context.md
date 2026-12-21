# Milestone — Centralized Incident Manager

> **Status:** ✅ Completed (2026-12-21)
> **Backend:** Incident Analysis API (port 8001, `services/api/src/incidents/manager.py`)
> **Frontend:** Backoffice (`uis/backoffice/`)
> **Commit:** `109f4bd` (branch: `main`)

## Overview

A centralized incident management system enabling HealthCare staff to register, track, and analyze operational incidents across all clinics. Provides a CRUD API with a strict status lifecycle, summary aggregation, CSV seed capability from the existing analyzer data, and three dedicated backoffice UI pages.

The manager operates alongside the existing Incident File Analyzer on the same FastAPI service (port 8001), sharing the `packages/shared/` models and validators.

---

## Backend API Contract

All endpoints live in `services/api/src/incidents/manager.py` (router prefix `/api/incidents`):

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/incidents` | None¹ | Create a new incident report |
| GET | `/api/incidents` | None¹ | List incidents (with optional filters) |
| GET | `/api/incidents/{id}` | None¹ | Get a single incident by UUID |
| PATCH | `/api/incidents/{id}/status` | None¹ | Update incident status (lifecycle only) |
| GET | `/api/incidents/summary` | None¹ | Aggregated totals grouped by status, category, origin, branch |

> ¹ The existing Incident Analyzer uses auth via the Supplier API. The manager endpoints follow the same pattern but do not enforce auth at the router level — the `IncidentCreate` / `IncidentStatusUpdate` Pydantic models enforce field-level validation.

### Status Lifecycle

```
open ──→ in_progress ──→ resolved
  │                       │
  └──→ discarded          └── (final)

in_progress ──→ discarded
                    │
                    └── (final)
```

- **open** → `in_progress` | `discarded`
- **in_progress** → `resolved` | `discarded`
- **resolved** → (final — no transitions allowed)
- **discarded** → (final — no transitions allowed)

Invalid transitions return `400` with a descriptive `{ "field": "status", "message": "..." }` error.

### Key Schema Details

- **Incident**: `id` (UUIDv4), `title`, `description`, `category`, `status` (default `open`), `origin`, `branch`, `created_at`, `updated_at`
- **IncidentCreate**: `title` (min_length=1), `description` (min_length=1), `category` (validated against `VALID_INCIDENT_CATEGORIES`), `origin` (validated against `VALID_ORIGINS`), `branch` (validated against `VALID_BRANCHES`). `model_config = {"extra": "forbid"}`.
- **IncidentStatusUpdate**: `status` (validated against lifecycle rules)
- **SummaryResponse**: `by_status` (4 keys), `by_category` (8 keys), `by_origin` (3 keys), `by_branch` (13 keys) — all default to zeros for empty groups
- **IncidentError**: `{ "field": "...", "message": "..." }` returned on 400 validation errors
- **Storage**: In-memory dict (`_store`) per request; does not survive restarts

### Valid Categories, Origins & Branches

| Domain | Values |
|---|---|
| **Categories** (8) | `APPOINTMENT`, `BILLING`, `CLINICAL_CARE`, `ACCESSIBILITY`, `ADMINISTRATIVE`, `IT_SYSTEMS`, `COMPLIANCE`, `WORKFORCE` |
| **Origins** (3) | `customer`, `branch`, `internal` |
| **Branches** (13) | 9 US clinics, 3 UK clinics, `central` (Central Office) |

### Error Handling

- `400` — Validation errors (invalid category, origin, branch, missing fields, forbidden extra fields, invalid status transition)
- `404` — Incident not found (GET by ID or PATCH status on non-existent ID)
- `500` — Unhandled exceptions return generic `"Internal server error"` with server-side `logger.exception()` (no stack trace leak)

---

## Seed Script (`scripts/seed_incidents.py`)

Reads the existing analyzer CSV at `data/raw/incidents-healthcore.csv`, transforms each valid record into an `Incident` payload, and POSTs to the API.

### Transformation Mapping

| CSV Field | Incident Field | Notes |
|---|---|---|
| `incident_id` | — | Logged for tracking; not sent to API |
| `description` | `title` | Truncated to 200 chars |
| `description` | `description` | Full original description |
| `category` | `category` | Mapped via `CATEGORY_MAP` |
| `status` | `status` | Mapped via `STATUS_MAP` (OPEN→open, CLOSED→resolved, DISCARDED→discarded) |
| `date` | `created_at` | Assigned to created_at field |
| `clinic_id` | `branch` | Mapped via `CLINIC_TO_BRANCH` |
| — | `origin` | Always set to `"customer"` |

### Behaviour

- Reads CSV, validates rows using `validate_record()` from `packages/shared/`
- Invalid rows are collected and printed at the end (not inserted)
- Idempotent: checks for existing customer-origin incidents before inserting
- Usage: `python scripts/seed_incidents.py [path/to/csv]`

---

## Frontend Routes

All routes are protected by the existing `AuthProvider` + `AuthGuard` in `app/(protected)/layout.tsx`.

| Route | Page | Description |
|---|---|---|
| `/incidents/list` | `list/page.tsx` | Incident table with filters and status transitions |
| `/incidents/register` | `register/page.tsx` | New incident registration form |
| `/incidents/summary` | `summary/page.tsx` | Aggregated summary with stat cards and breakdowns |

### Nav Integration

Links added to `BackofficeNav.tsx`:

```tsx
{ href: "/incidents/list", label: "Incident List" },
{ href: "/incidents/register", label: "Register Incident" },
{ href: "/incidents/summary", label: "Summary" },
```

---

## Incident List Page (`/incidents/list`)

### States
- **Loading**: Centered spinner with "Loading incidents…"
- **Error**: Red banner with error message + Retry button
- **Empty**: Friendly "No incidents found" message with guidance to adjust filters or register a new incident
- **Data**: Full table with 7 columns

### Filters
Three dropdowns at the top:
- **Status**: All / Open / In Progress / Resolved / Discarded
- **Origin**: All / Customer / Branch / Internal
- **Branch**: All / 12 clinics + Central Office
- **Clear Filters** button resets all three

### Table Columns
Title, Category, Status (colored badge), Origin, Branch, Created (formatted date), Actions

### Status Transitions (Actions column)
- **Open** → shows "In Progress" and "Discarded" buttons
- **In Progress** → shows "Resolved" and "Discarded" buttons
- **Resolved / Discarded** → shows `—` (no actions, final state)
- Optimistic UI update with rollback on failure
- Buttons disabled during update with `"…"` indicator

---

## Register Incident Page (`/incidents/register`)

### Form Fields
- **Title** (text input, required) — "Brief title of the incident"
- **Description** (textarea, 4 rows, required) — "Detailed description of the incident"
- **Category** (dropdown, required) — 8 categories from the BRIEFING domains
- **Origin** (dropdown, required) — Customer / Branch / Internal
- **Branch** (dropdown, required) — 12 clinics + Central Office; highlighted with amber border when origin = "Branch"

### States
- **Idle**: Clean form
- **Submitting**: All fields disabled, spinner on submit button, "Submitting…" text
- **Success**: Green banner "Incident registered successfully! Form will clear shortly." — auto-clears after 2 seconds
- **Error (400)**: Per-field validation errors shown below each field
- **Error (server)**: Red banner with server error message
- **Auth guard**: Shows "You must be signed in." if no token

### UX Features
- Required fields marked with red `*`
- Clear button to reset all fields
- `fieldError()` helper displays per-field validation messages
- Places focus on relevant fields via `htmlFor`/`id` associations

---

## Summary Page (`/incidents/summary`)

### States
- **Loading**: Compact inline spinner with "Loading summary…"
- **Error**: Amber banner with error message + Retry button (does not break layout)
- **Done**: Full summary display

### Summary Components

**4 Stat Cards** (grid row):
- Open (blue), In Progress (amber), Resolved (emerald), Discarded (gray) — large numeric counts

**3 Breakdown Tables** (3-column grid):
- **By Status** — horizontal bars with counts
- **By Origin** — horizontal bars with counts
- **By Category** — horizontal bars with counts
- Each table shows percentage bar + count; "No data" message for empty groups

**By Branch Grid** (4-column grid):
- Each branch with count, sorted descending
- Branches with 0 count are hidden
- "No incidents registered yet." when all are zero

---

## Files Created / Modified

### New Files

| File | Lines | Purpose |
|---|---|---|
| `services/api/src/incidents/manager.py` | 226 | Centralized Incident Manager CRUD router |
| `services/api/tests/test_incident_manager.py` | 369 | 27 tests for all 5 endpoints + lifecycle |
| `scripts/seed_incidents.py` | 212 | Seed script to load CSV data into the manager |
| `uis/backoffice/app/(protected)/incidents/list/page.tsx` | 376 | Incident list page with filters |
| `uis/backoffice/app/(protected)/incidents/register/page.tsx` | 317 | Incident registration form |
| `uis/backoffice/app/(protected)/incidents/summary/page.tsx` | 263 | Summary dashboard |

### Modified Files

| File | Changes |
|---|---|
| `packages/shared/models.py` | +188 lines — Added Incident, IncidentCreate, IncidentStatusUpdate, SummaryResponse, IncidentError models; added VALID_INCIDENT_CATEGORIES, VALID_INCIDENT_STATUSES, VALID_ORIGINS, VALID_BRANCHES constants; added CSV_TO_MODEL_MAP, CLINIC_TO_BRANCH, STATUS_MAP, CATEGORY_MAP |
| `packages/shared/validator.py` | +71 lines — Added `validate_incident_create()`, `validate_status_transition()`, `INCIDENT_LIFECYCLE` |
| `packages/shared/metrics.py` | -1 line — Removed unused import |
| `services/api/src/app.py` | +7 lines — Imported and registered `incidents_manager_router` alongside existing `incidents_router` |
| `services/api/src/common/settings.py` | +3 lines — Added `identity_api_url` and `identity_service_token` settings |
| `uis/backoffice/components/BackofficeNav.tsx` | +3 lines — Added "Incident List", "Register Incident", "Summary" nav links |
| `services/supplier-directory-api/src/app.py` | -2 imports (unused) |
| `services/supplier-directory-api/src/auth/email_service.py` | -1 unused import |
| `services/supplier-directory-api/src/common/database.py` | -1 unused import |
| `services/supplier-directory-api/src/inventory/models.py` | Minor |
| `services/supplier-directory-api/src/inventory/service.py` | Minor |
| `services/supplier-directory-api/src/suppliers/router.py` | -1 unused import |

---

## Tests

**27 dedicated tests** in `services/api/tests/test_incident_manager.py` (all passing):

| Test Class | Count | Coverage |
|---|---|---|
| `TestCreate` | 7 | Success, missing title, missing required field, invalid category/origin/branch, extra fields forbidden |
| `TestList` | 4 | Empty DB returns [], list all, filter by status/origin/category |
| `TestGet` | 3 | Get existing, missing returns 404, empty DB returns 404 |
| `TestStatusLifecycle` | 8 | open→in_progress, open→discarded, open→resolved invalid, in_progress→resolved, in_progress→discarded, resolved is final, discarded is final, PATCH on non-existent 404 |
| `TestSummary` | 3 | Empty DB returns zeros, summary counts, summary after status update |
| `test_no_stack_trace_on_500` | 1 | Global handler verification |

**Full test suite**: 63 total tests pass (27 new + 36 existing), zero warnings, zero regressions.

---

## Configuration

The Incident Analysis API runs on port 8001 with:

```
HC_INCIDENT_APP_NAME=HealthCore Incident Analyzer
HC_INCIDENT_APP_VERSION=1.0.0
HC_INCIDENT_HOST=0.0.0.0
HC_INCIDENT_PORT=8001
HC_INCIDENT_LOG_LEVEL=info
HC_INCIDENT_IDENTITY_API_URL=http://localhost:8002
```

The API is a FastAPI service, launched via:
```bash
uvicorn src.app:app --reload --port 8001
```

---

## Shared Package Integration

The manager reuses several components from `packages/shared/`:

| Component | Use |
|---|---|
| `models.py` | All Pydantic models and constants |
| `validator.py` | Input validation and lifecycle enforcement |
| `loader.py` | CSV loading (used by seed script) |
| `metrics.py` | Not used by the manager directly |

The existing **Incident Analyzer** (`services/api/src/incidents/router.py`) and the **Centralized Incident Manager** (`services/api/src/incidents/manager.py`) coexist on the same service through separate routers, both included by `app.py`.