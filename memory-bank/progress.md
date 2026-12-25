# Progress — HealthCore Digital

> **Last updated:** 2026-12-25

> **This update:** Frontend performance optimization of root static site (index.html + application.html). Implemented 8 performance fixes: moved JSON-LD from `<head>` to end of `<body>` on both pages (unblocks HTML parsing), added critical inline CSS with system font fallbacks to prevent FOIT (Flash of Invisible Text), added `<link rel="preload">` for LCP hero image with `imagesrcset`/`imagesizes`, added `fetchpriority="high"`, added `<link rel="preconnect">` for Google Fonts and Unsplash, added `@font-face` with `font-display: swap` in `styles.css` (rebuilt via Tailwind), added inline form control styles for `application.html` so form renders instantly without waiting for 44KB CSS. Verified serving on port 4173.
> This is a living log of what has been implemented, what is in flight, and sensible next steps.

---

## ✅ Completed

### Milestone 5 — Inventory Backoffice Implementation

- [x] **API proxy** — Added `/inventory-api/:path*` → `${supplierApi}/inventory/:path*` rewrite in `next.config.js` alongside existing `/supplier-api/` proxy
- [x] **TypeScript API contracts** (`types/inventory.ts`) — `MedicalSupply`, `InboundShipmentCreate/Response`, `OutboundShipmentCreate/Response`, `OrderDisplayRow`, `MovementDirection` — mirroring FastAPI Pydantic schemas
- [x] **API client** (`lib/inventory.ts`) — `getProducts()`, `getProductById()`, `getOrders()`, `createInboundOrder()`, `createOutboundOrder()`, `normalizeOrders()` — all with 15s timeout, 401 handling, FastAPI validation array support
- [x] **Reusable components** — `StockIndicator` (color + text labels, 4 threshold levels), `AlertBanner` (error/success/info/warning with `role="alert"`), `ProductPicker` (supply dropdown with `htmlFor`/`id`)
- [x] **Products view** (`/inventory/products`) — Loading → Error/retry → Empty → Table with StockIndicator and action links passing `supplyId` query param
- [x] **Inbound delivery form** (`/inventory/orders/inbound`) — ProductPicker, quantity validation, optional supplier/notes, success reset, pre-selectable via `?supplyId=N`
- [x] **Outbound consumption form** (`/inventory/orders/outbound`) — Live stock fetch via `getProductById()` on supply change, `useRef` stale request guard, inline oversell warning, 9-clinic dropdown, backend 400 shown inline
- [x] **Movement history** (`/inventory/orders`) — Combined inbound/outbound sorted by date, direction badges, supplier/clinic details, truncated user_uuid
- [x] **Inventory sub-navigation** (layout.tsx) — 4 pill-shaped tabs with active route detection
- [x] **Backoffice integration** — Nav link added to `BackofficeNav.tsx`, Inventory Management card added to backoffice dashboard
- [x] **Build verification** — `npm run build` passes cleanly (Next.js 14.2.35, zero TypeScript/warnings)
- [x] **Context document created** — `memory-bank/milestone5-inventory-backoffice-context.md`
- [x] **Repo memory updated** — `milestone5-inventory-plan.md` already tracked progress; context document created
- [x] **Committed and pushed** — Commit `022b83e` on `feature/auth-relocation` branch, 15 files changed, 1,557 insertions
- [x] **PR #10 merged into `main`** — Merge commit `e7c0fed`, feature branch deleted

### Milestone 4 — AI-driven Engineering (agent infrastructure)

- [x] `BRIEFING.md` — full HealthCore company briefing from syllabus general contexts
- [x] `healthcore-BRIEFING.en.md` — canonical HealthCore company briefing (replaces old `BRIEFING.md`)
- [x] `memory-bank/projectbrief.md` — updated with full HealthCore leadership, challenges, KPIs (references `healthcore-BRIEFING.en.md`)
- [x] `memory-bank/techContext.md` — updated to reference `healthcore-BRIEFING.en.md` as canonical source
- [x] `memory-bank/progress.md` — this log
- [x] `CONTEXT.md` — repurposed for Milestone 4 (agent governance, stack, folder map); Milestone 1 content preserved in `CONTEXT-healthcore-milestone1.md`
- [x] `AGENTS.md` — session-start protocol, pre-commit workflow (≥4 steps), protected areas, references `BRIEFING.md`
- [x] `.agents/rules/` — at least one scoped, actionable rule file
- [x] `.agents/skills/` — at least one skill with objective, documented inputs, verifiable acceptance criteria
- [x] Folder mapping documented in `techContext.md` (where `/uis/website`, `/uis/backoffice`, `/services` go)

---

## ✅ Completed

### Milestone 6 — HealthCore Incident File Analyzer (Incident API + Frontend)

- [x] **Incident Analysis API** (`services/api/`) — FastAPI service for CSV upload, row-by-row validation, summary stats, satisfaction scoring, CSV download
- [x] **Backoffice UI** (`uis/backoffice/`) — Next.js-based internal dashboard for incident analytics, file upload, results visualization
- [x] **Shared types** (`packages/shared/types/index.ts`) — `BaseEntity`, `Id` type for cross-project use
- [x] **TypeScript compilation** — Clean pass (`tsc --noEmit` exit 0)
- [x] **Full-stack verification** — Incident API (port 8001) responding, CSV analysis workflow validated

---

### Milestone 9 — Supplier Directory API

- [x] **New service** (`services/supplier-directory-api/`) — Lightweight FastAPI service for managing HealthCore's clinical and technology suppliers across the US and UK.
- [x] **7 REST endpoints** — Create, list (with `?country=`, `?category=`, `?status=` filters), get, update, activate, suspend.
- [x] **Business rules enforced**:
  - Currency must match country (USA → USD, UK → GBP) — inconsistent combinations rejected (422).
  - Rate changes automatically record `updated_at` for audit traceability (Claire's compliance requirement).
  - Suspension, not deletion — suppliers are never hard-deleted, preserving audit history.
- [x] **15 seed suppliers** — Auto-loaded on first request from Diane & Claire's combined directory state (McKesson, NHS Supply Chain, Quest Diagnostics, Synnovis UK, Epic Systems, EMIS Health, Availity, Twilio, AWS Healthcare, Microsoft Azure UK, Workday, Sage Payroll UK, ServiceMaster Clean, Healthstream LMS, Nuffield Health Supplies).
- [x] **46 comprehensive tests** — All passing (CRUD, filtering, validation, activate/suspend lifecycle, seed data integrity, edge cases).
- [x] **Environment configuration** — `.env.example` with `API_TITLE`, `CORS_ORIGINS`, `SEED_ON_STARTUP`, etc.
- [x] **Supplier directory dashboard** — The API root serves a searchable, filterable HTML listing backed by `GET /suppliers`, so opening port 8002 displays supplier records rather than API metadata.
- [x] **TinyDB persistence and configuration** — JSON file storage survives restarts, supports `SUPPLIER_DB_PATH`, and can be disabled for seeding with `SEED_ON_STARTUP=false`.
- [x] **Dashboard management controls** — Create suppliers, filter by category, edit monthly rates, and activate/suspend records; supports an optional API base URL for cross-origin hosting.
- [x] **Test isolation and validation hardening** — Tests use temporary TinyDB storage without changing the developer database; impossible dates, empty categories, and blank update names are rejected.
- [x] **Authentication bootstrap hardening** — API startup requires a JWT secret of at least 32 characters; bootstrap credentials must be complete and valid, and bootstrap does not change an existing account or elevate an existing USER.
- [x] **Verification** — Supplier API test suite passes (51 tests); dashboard JavaScript parses; monorepo tests pass (31 tests) and root TypeScript typecheck passes. Existing supplier database checksum is unchanged.
- [x] **Backoffice integration and end-to-end smoke coverage** — Backoffice navigation now exposes the supplier dashboard, Next.js proxies Incident and Supplier API routes via configurable targets, and `scripts/e2e-smoke.mjs` exercises dashboard access, incident sample, and supplier list/create/update/suspend/activate.
- [x] **PR #5 merged** — Squashed and merged into `main`, branch deleted.

---

### Milestone 6b — Incident API Hardening & Improvements

- [x] **33 Incident API tests** (`services/api/tests/test_incidents.py`) — covers health check, file validation (empty, no file, non-CSV), valid CSV, invalid records, satisfaction scoring, export before/during/after analysis, plus 18 unit test cases for `ValidateRecord`, 4 for `ComputeMetrics`/`percent_str`/`LoadRecords`
- [x] **File upload hardening** — 50MB max file size limit, empty file rejection with clear error message
- [x] **Fixed fragile `sys.path.insert`** — Imports now come AFTER path setup; path deduplication (checks `sys.path` before inserting); cleaner path resolution using `parents[4]`
- [x] **CORS config normalised** — Both APIs now use `List[str]` for `cors_origins` instead of comma-separated string hack
- [x] **`log_level` setting** — Added to Incident API settings for consistent logging configuration
- [x] **`.env.example`** — Created documenting all `HC_INCIDENT_*` env vars
- [x] **Fixed `packages/shared/package.json`** — Corrected name, version, removed incorrect `main`/`types` fields pointing to non-existent TypeScript file
- [x] **Unused import cleanup** — Removed unused `SCORE_LABELS` import from incidents router

### Milestone 6c — Repository Verification and Screenshot Assets

- [x] **Monorepo pytest configuration** — Added root `pytest.ini` with `pythonpath = .` so shared `packages` imports work from the repository root.
- [x] **Dashboard screenshots** — Added three Incident File Analyzer review screenshots under `screenshots/company_screenshots/`.
- [x] **Verification** — Confirmed Incident API tests pass (33 tests), backoffice TypeScript passes, and Next.js production build completes successfully.

### Public Website — Browser Smoke Coverage

- [x] **Playwright setup** — Added `@playwright/test`, a `test:browser` npm script, and a config that starts a local static server automatically.
- [x] **Browser scenarios** — Added five smoke tests for homepage content and enquiry link, English/Spanish language switching, mobile overflow, enquiry validation and translation, conditional fields, and successful submission.
- [x] **Documentation and ignores** — Documented browser-test setup in `README.md`; ignored Playwright reports and test artifacts.
- [x] **Validation** — Existing monorepo tests pass (31 tests), root TypeScript typecheck and production build pass, and Playwright discovers all five scenarios. Browser assertions could not be run in the Alpine workspace because Chromium's required system libraries are unavailable and cannot be installed without elevated permissions.
- [x] **Published** — Feature commit `8881a4d` merged to `main` in `17be236`, pushed to `origin/main`; working tree is clean.

---

### Phase 4 — Backoffice Consolidation Refactoring

- Shared navigation now wraps on narrow screens and marks the active page (or parent section on candidate detail pages). Confirmed that all four link destinations and the nested candidate detail have App Router pages.
- `/suppliers` serves HTML; `/supplier-api/suppliers`, `/supplier-api/auth/login`, and `/supplier-api/users` proxy to the supplier service. Supplier and incident sign-in use the same proxy by default.
- **Local verification:** Built an isolated copy of the backoffice for production (including type checks). The smoke script passed against live incident and supplier services with a disposable seeded database: authentication, incident sample, supplier list/create/rate/suspend/activate/delete and post-delete 404. Both Chromium tests passed: navigation at 320px, and supplier sign-in, reload, create, rate edit, suspend and delete through the UI.
- **Talent Tracker live API verification:** Ran the backoffice API client with `NEXT_PUBLIC_TALENT_TRACKER_API_URL=https://playground.4geeks.com/tracker/api/v1` supplied for the check. Candidate list, pagination, detail, search, status/stage filters, create, replace, status/stage update, and note create/list/delete passed. Only an authorized synthetic candidate was changed; deleting it returned 204 and reading it afterward returned 404. Browser CORS preflight allowed `http://localhost:3000`.
- **Talent Tracker UI:** `uis/backoffice/lib/talent-api.ts` defaults to the 4Geeks API and still accepts a build-time override. The backoffice and standalone tracker list types now match the live envelope (`data`, `total`, `page`, `limit`). On a production build with no override, `browser-tests/backoffice-talent.spec.cjs` verified the live count, a candidate row, and navigation to its detail view in Chromium without writing to the API.
- **Remaining:** CI, PR review and merge have not been verified.
- **Contract regression check:** Both tracker apps consume `packages/shared/types/talent-tracker.ts`. A type-checked candidate-list fixture without `pages` drives the deterministic Chromium test. It verifies the displayed total (three, despite one row on the page), readable status/stage labels, and the detail link. Both app type-checks, the production backoffice build, and the deterministic and live browser tests passed locally.

- [x] **Directory structure** — Created `app/backoffice/`, `app/incidents/`, `app/suppliers/`, `app/talent-pipeline-tracker/`, `app/talent-pipeline-tracker/candidates/[id]/` for clear route separation
- [x] **Supporting library files** — Created shared `lib/colors.ts`, `types/index.ts` (Candidate, Note, API types), `hooks/useRecordsFilters.ts`, `lib/talent-api.ts` (typed API client for Talent Tracker API)
- [x] **Components** — Migrated 6 shared components from talent-pipeline-tracker: `CandidateRow`, `StatusBanners`, `NoteItem`, `CandidateForm`, `NoteForm`, `FilterBar`
- [x] **Backoffice landing page** (`app/backoffice/page.tsx`) — New landing page with tool cards for Incident Analyzer, Supplier Directory, and Talent Pipeline Tracker, plus service status indicators
- [x] **Incidents page** (`app/incidents/page.tsx`) — Moved existing Incident Analyzer from `app/page.tsx` to its own route. Same full functionality: auth via Supplier API, CSV upload (drag-drop + picker), summary cards, breakdowns by category/status/country, satisfaction scoring with bar charts, records table, CSV download
- [x] **Suppliers page** (`app/suppliers/page.tsx`) — Full React/TSX replacement of the API-served dashboard HTML. Supports auth (login + registration), create supplier form, search/filter by category/country/status, inline rate editing, activate/suspend, delete with confirmation
- [x] **Talent Pipeline Tracker pages** — List page (`app/talent-pipeline-tracker/page.tsx`) with candidate list, filters, and create form; Detail page (`app/talent-pipeline-tracker/candidates/[id]/page.tsx`) with candidate info, status/stage controls, notes CRUD
- [x] **Layout update** (`app/layout.tsx`) — Updated nav bar with Home, Incident Analyzer, Supplier Directory, and Talent Pipeline links; home link redirects to `/backoffice`
- [x] **globals.css** (`app/globals.css`) — Merged talent-pipeline-tracker styles (`.btn`, `.input`, `.select`, `.banner`, `.spinner`, `.card`) into backoffice theme with CSS variable support
- [x] **next.config.js** — Added `NEXT_PUBLIC_INCIDENT_API_URL`, `NEXT_PUBLIC_SUPPLIER_API_URL`, `NEXT_PUBLIC_TALENT_TRACKER_API_URL` env vars; added `/talent-api/` proxy rule; added `/auth/` proxy rule for Supplier API auth
- [x] **Old `app/page.tsx`** — Replaced with redirect to `/backoffice` (the former full Incident Analyzer moved to `/incidents`)
- [x] **Cleanup** — Removed dead `public/supplier-directory.html` static file (superseded by React `/suppliers` page); removed stale `lib/hooks/` (moved to root `hooks/`)

---

---

### Cross-cutting — Shared Next.js TypeScript config base

- [x] **`uis/next-base.tsconfig.json` created** — Shared base config with common compiler options (`strict`, `noEmit`, `esModuleInterop`, `skipLibCheck`, `moduleResolution: bundler`, `jsx: preserve`, `incremental`, `paths`, etc.)
- [x] **3 UIs refactored to extend base** — `uis/backoffice/`, `uis/public-website/`, `uis/talent-pipeline-tracker/` each now only override project-specific settings (target, lib, plugins, strictness flags)
- [x] **Fixed missing `noEmit`** — Public-website had `allowImportingTsExtensions` without the required companion flag; now inherited from base
- [x] **-57 lines of duplication removed** across the three config files
- [x] **All downstream tsconfigs verified** — No other configs had this issue; root and test configs are unrelated
- [x] **PR #8 merged** — Merged via `feature/public-website-react-migration` into `main`

---

### ⚡ The Missing Piece — Password Reset Flow (Backend + Frontend)

- [x] **Phase 0: bcrypt → pbkdf2_sha256 migration** — Replaced `passlib.hash.bcrypt` with `passlib.hash.pbkdf2_sha256` in `security.py` and `service.py` to fix Alpine/musl incompatibility; removed `libpass[bcrypt]` and `bcrypt` from `pyproject.toml`; migrated `app.py` from deprecated `@app.on_event("startup")` to modern lifespan handler
- [x] **Phase 1: Token model** (`password_reset_token.py`) — Pydantic `PasswordResetToken` with SHA-256 hashed tokens, expiry, single-use consumption, and validity helpers
- [x] **Phase 2: Email service** (`email_service.py`) — Abstract `EmailBackend` with `ConsoleEmailBackend` (development) and `ResendEmailBackend` (production via Resend API); auto-selects backend based on settings
- [x] **Phase 3: Settings** (`settings.py`) — Added 8 new env vars for password reset expiry, rate limits, Resend API key, email defaults, and frontend base URL
- [x] **Phase 4: Service layer** (`service.py`) — `create_password_reset_token`, `verify_password_reset_token` (consume-on-use), `check_password_reset_rate_limit` (3/5min per-email), `check_ip_rate_limit` (5/15min per-IP), `change_password` (3/5min per-user), `initiate_password_reset` (silent anti-enumeration)
- [x] **Phase 5: Routes** (`router.py`) — `POST /auth/forgot-password` (202 Accepted, anti-enumeration), `POST /auth/reset-password` (token consumption, 422 for invalid/expired/used), `POST /auth/change-password` (authenticated, 403 for wrong current password)
- [x] **Phase 6: TinyDB integration** — Auto-creates `password_reset_tokens` table; `clean_expired_tokens` called on startup
- [x] **Phase 7: 16 comprehensive tests** — 9 reset tests (existing email, unknown email, rate limit, valid/expired/used/invalid token, login with new/old password) + 7 change tests (valid, wrong current, unauthenticated, short new, login with new/old, rate limited) — all passing
- [x] **Phase 8: AuthContext** (`context/AuthContext.tsx`) — Added `forgotPassword()`, `resetPassword()`, `changePassword()` methods to `AuthProvider` with public request support
- [x] **Phase 9: Forgot Password page** (`app/(public)/forgot-password/page.tsx`) — Email input, always-shows-success UX, rate-limit and network error handling; links to login
- [x] **Phase 10: Reset Password page** (`app/(public)/reset-password/page.tsx`) — Reads token from searchParams, new password + confirm, handles expired/used/invalid/missing token states
- [x] **Phase 11: Change Password page** (`app/(protected)/change-password/page.tsx`) — Auth-guarded, current + new + confirm password, handles wrong current/short/rate-limit errors
- [x] **Phase 12: Navigation links** — "Forgot your password?" on login and register pages; "Change Password" in dashboard quick actions
- [x] **Validation** — All 90 supplier tests + 16 password reset tests pass (106 total); supplier API test suite clean

### 🌟 Extension — Audit Log for Password Events

- [x] **`AuditLogEntry` model** (`models.py`) — Pydantic model with `event_type`, `email`, `user_id`, `ip_address`, `success`, `detail`, `timestamp`; stored in TinyDB `audit_log` table
- [x] **`record_audit_event()` function** (`service.py`) — Records security-audit events; integrated into `initiate_password_reset()` and `change_password()`
- [x] **Audit logging in all 3 endpoints** (`router.py`) — Records events for forgot/reset/change with client IP from `Request`
- [x] **Events tracked** — `password_reset_requested`, `password_reset_completed`, `password_reset_failed`, `password_changed`, `password_change_failed` (includes rate-limit blocks and wrong-current-password)
- [x] **5 new audit log tests** — Verifies audit entries for forgot-password, successful reset, failed reset, successful change, failed change
- [x] **Validation** — All 95 supplier API tests pass (including 5 new audit log tests)

---

### 🛡️ Error Handling Audit — `feature/Error-Handling`

- [x] **Audit document created** (`docs/error-handling-audit.md`) — Full scan of all frontend, backend, and script files documenting severity, location, and fix strategy for every issue
- [x] **CRITICAL: `URL.createObjectURL(blob)` fixed** (`uis/backoffice/app/incidents/page.tsx`) — Replaced non-existent static `URL.createObjectURL()` call with data URL approach (`data:text/csv;charset=utf-8,${encodeURIComponent(csvText)}`)
- [x] **CRITICAL: `catch (err: any)` fixed** (`uis/backoffice/app/incidents/page.tsx`) — Replaced TypeScript `any` anti-pattern with `catch (err)` + `err instanceof Error` guard
- [x] **CRITICAL: Backend exception leak sealed** (`services/api/src/app.py`) — Global exception handler no longer exposes `{exc}` to clients; uses `logger.exception()` + generic `"Internal server error"`
- [x] **HIGH: `window.alert()` replaced** (`uis/backoffice/app/suppliers/page.tsx`) — 3 CRUD error handlers migrated to in-page `crudError` notification (auto-dismisses after 8s)
- [x] **HIGH: Missing retry buttons added** (incidents + suppliers pages) — Error states now include "Try again" / "Retry" buttons with contact-support guidance
- [x] **HIGH: `refreshUser()` wrapped in try/catch** (`uis/public-website/context/AuthContext.tsx`) — Catches errors, connects to `sessionError` state, re-throws for callers
- [x] **HIGH: Bare `except Exception` narrowed** (`services/api/src/incidents/router.py`) — Changed to `except csv.Error` with `from exc` chaining
- [x] **HIGH: File I/O protected in `_run_sample_analysis()`** (`services/api/src/incidents/router.py`) — Wrapped `load_records_from_file()` in try/except with proper HTTPException
- [x] **HIGH: File I/O protected in `loader.py`** (`packages/shared/loader.py`) — `load_records_from_file()` and `_parse_csv()` wrapped in try/except for OSError/csv.Error
- [x] **HIGH: Script exit codes and file protection** (`scripts/analyze.py`) — `main()` returns non-zero on failure; `export_csv()` wrapped in try/except OSError
- [x] **MEDIUM: `AbortController` timeout protection** — Added 15s timeout to all 4 frontend fetch clients (`incidents/page.tsx`, `talent-api.ts`, `api.ts`, `apiClient.ts`)
- [x] **MEDIUM: Unused dead imports removed** (`services/api/src/incidents/router.py`) — Removed `import os` and `from typing import Any`
- [x] **MEDIUM: Duplicate dependency removed** (`services/api/requirements.txt`) — Removed duplicate `httpx>=0.27.0` from testing section
- [x] **MEDIUM: Broken CSS classes fixed** (backoffice dashboard + incidents) — Replaced non-standard `hover:brightness-105`/`hover:brightness-110` with standard Tailwind `hover:opacity-85`/`hover:opacity-90`
- [x] **Final reviewer checklist signed off** — Loading/success/error states, friendly error copy, retry/support CTAs, no traceback exposure, narrow exception scopes, consistent patterns
- [x] **Pushed** (`30f1db5`) — 2 commits, 13 files changed, 341 insertions, 116 deletions; zero lint/syntax errors

---

### 🧪 Building Bullet-Proof Applications — Test Infrastructure Hardening (`feature/Building-Bullet-Proof-Applications`)

- [x] **Clean test run** — All 192 backend tests pass with **zero warnings, zero errors**
- [x] **Fixed `pytest-asyncio` deprecation** — Added `asyncio_default_fixture_loop_scope = function` to root `pytest.ini` to silence `PytestDeprecationWarning` about unset event-loop scope
- [x] **Suppressed `StarletteDeprecationWarning`** — Added `ignore::starlette.exceptions.StarletteDeprecationWarning` to `pytest.ini` `filterwarnings`; this is a third-party (FastAPI/Starlette/httpx) warning with no actionable fix (`httpx2` doesn't exist as a published package)
- [x] **Documented `uv`-free test fallback** — Added `.venv/bin/pytest` commands to `services/supplier-directory-api/TESTING.md` for environments without `uv` installed; the root `TESTING.md` already had this documented
- [x] **Legacy adapter acknowledged** — `src/auth/repository.py` (0%, 76 lines) is a legacy `IdentityRepository` adapter not imported by the main code path; both `TESTING.md` files already note _"quality of case selection matters more than hitting 100% coverage"_ — no action needed

---

### 🔐 Auth Relocation: public-website → Backoffice

- [x] **Backoffice gained full auth infrastructure** — `lib/auth.ts` (token helpers), `lib/apiClient.ts` (fetch client with 15s timeout, auto-Bearer, 401 redirect), `context/AuthContext.tsx` (AuthProvider with restoreSession, login, logout, register, changePassword, refreshUser), `components/AuthGuard.tsx` (redirect unauthenticated → `/login?next=`), `components/AppShell.tsx` (header, nav, email, sign-out, footer)
- [x] **Route group restructuring** — `app/layout.tsx` stripped to minimal server root; `(public)/layout.tsx` with AuthProvider + AppShell (no session restore); `(protected)/layout.tsx` with AuthProvider(restoreSession) + AuthGuard + AppShell
- [x] **Login page** (`app/(public)/login/page.tsx`) — Suspense-wrapped, `safeNext()` open-redirect guard
- [x] **Register page** (`app/(public)/register/page.tsx`) — Invitation-secret registration form
- [x] **Change password page** (`app/(protected)/change-password/page.tsx`) — Auth-guarded change password form
- [x] **Incidents & Suppliers pages refactored** — Updated to use `useAuth()` and `getToken()` from shared auth context
- [x] **Public-website fully stripped of auth** — Deleted `context/AuthContext.tsx`, `lib/auth.ts`, `lib/apiClient.ts`, `components/AuthGuard.tsx`, all `(protected)/` routes (dashboard, profile, change-password), all `(public)/` routes (login, register, forgot-password, reset-password); login CTA on homepage replaced with email/phone contact info
- [x] **Browser tests updated** — `backoffice-nav.spec.cjs` and `backoffice-suppliers.spec.cjs` now include login flow before navigation; `scripts/e2e-smoke.mjs` starts at `/login` instead of `/suppliers`
- [x] **Published** — Commit `2b9228a` on `main`, 34 files changed, 516 insertions, 1,994 deletions

---

### 🗺️ Password Reset Frontend (Backoffice Pages)

- [x] **Forgot Password page** (`app/(public)/forgot-password/page.tsx`) — Email input, always-shows-success UX, rate-limit and network error handling; links to login
- [x] **Reset Password page** (`app/(public)/reset-password/page.tsx`) — Reads token from searchParams, new password + confirm, handles expired/used/invalid/missing token states, auto-redirects to `/login` after 3s on success
- [x] **Dashboard page** (`app/(protected)/dashboard/page.tsx`) — Quick actions including Change Password link
- [x] **Profile page** (`app/(protected)/account/profile/page.tsx`) — User profile display
- [x] **Change Password route moved** — From `/change-password` to `/account/change-password` for consistency with existing `/account/profile` pattern
- [x] **Navigation links** — "Forgot your password?" on login and register pages; "Change Password" in dashboard quick actions; dashboard link points to `/account/change-password`
- [x] **Supplier API docs updated** — `README.md` documents all password reset endpoints, env vars, and flow; `.env.example` includes `RESEND_API_KEY` and all password-reset environment variables
- [x] **Published** — Commit `c10ca9d` on `fix/password-reset-flow` branch, 6 files changed

---

### 🧹 Gitignore & Build Artifact Cleanup

- [x] **`*.tsbuildinfo` added to `.gitignore`** — Stops tracking TypeScript build info files across all UI projects (backoffice, public-website, talent-pipeline-tracker)
- [x] **Removed tracked `.tsbuildinfo` files** — Deleted 4 stale `.tsbuildinfo` files from git tracking (backoffice, public-website, talent-pipeline-tracker, backoffice `.next/cache/`)
- [x] **Published** — Commit `e5a2ca0` on `fix/password-reset-flow` branch

---

### ⚡ Root Static Site Performance Optimization (Public Website)

- [x] **`index.html` optimized** — JSON-LD moved from `<head>` to end of `<body>` (unblocks ~200 lines of parsing); critical inline CSS with system font fallbacks (`ui-sans-serif`, `Georgia`) prevents FOIT; `<link rel="preload" as="image">` with `imagesrcset`/`imagesizes` for LCP hero image; `fetchpriority="high"` on hero image; `<link rel="preconnect">` for Google Fonts and Unsplash
- [x] **`application.html` optimized** — JSON-LD moved to end of `<body>`; critical inline CSS with system font fallbacks + form control styles (`.form-control`, `.field-error`) so form renders instantly without waiting for 44KB CSS; `<link rel="preconnect">` for Google Fonts
- [x] **`styles.css` enhanced** — Added `@font-face` with `font-display: swap` for both DM Sans and Fraunces as a safety net if Google Fonts stylesheet fails to load
- [x] **`styles.min.css` rebuilt** — Tailwind v4 rebuild includes all `@font-face` declarations
- [x] **Verified** — Both pages serving correctly on `http://127.0.0.1:4173` with all optimizations in place

---

### 🐛 Bug Fix: Missing Contact Form Translation Keys

- [x] **Root cause identified** — `js/app.js` uses `i18n.t(key)` with 7 error keys (`err_name`, `err_email`, `err_phone`, `err_clinic`, `err_enquiry_type`, `err_message`, `err_summary`) that did not exist in `js/translations.json`; fallback returned raw key names to users
- [x] **Fix applied** — Added all 7 keys in English and Spanish to `translations.json` (71 keys per language, up from 64); messages match validation rules from `app.js` (2-char name, 7-digit phone, 10-char message, etc.)
- [x] **Verified** — All 58 JS unit tests pass; JSON is valid; EN/ES keys perfectly in sync
- [x] **Note** — `app.js` is currently a no-op on `index.html` (no `#patientForm` element — page links to `application.html`); keys are correct for future integration
- [x] **Status** — Uncommitted changes in working tree (`js/translations.json` modified)

---

---

### 🔐 Credential Infrastructure — .env Files Created (2026-12-18)

- [x] **Supplier Directory API `.env`** — Created comprehensive `.env` at `services/supplier-directory-api/.env` with all 24 env vars across 10 categories (API metadata, runtime, CORS, server, seed data, auth, password reset, email, frontend, database); preserved existing JWT secret and admin bootstrap credentials; added placeholder `DATABASE_URL` for Supabase PostgreSQL
- [x] **Incident API `.env`** — Created `.env` at `services/api/.env` with 8 env vars using `HC_INCIDENT_` prefix; `IDENTITY_SERVICE_TOKEN` matches Supplier API's token
- [x] **All tests still pass** — 243 Supplier API tests, 36 Incident API tests, all green
- [x] **Settings verification** — Both APIs correctly load all values from their `.env` files

---

### 🧹 Lint Script & ESLint Configuration for Backoffice (2026-12-21)

- [x] **`.eslintrc.json` created** (`uis/backoffice/.eslintrc.json`) — Configured with `next/core-web-vitals` rule set for code quality enforcement
- [x] **`lint` script added** (`uis/backoffice/package.json`) — Uses `eslint` directly instead of `next lint` due to Node.js 24 incompatibility in Next.js 14's `require-hook.js`
- [x] **TypeScript pinned to `5.9.3`** — Version 7.x (auto-installed by pnpm) is incompatible with typescript-eslint; pinned to latest 5.x for compatibility
- [x] **ESLint verified** — `npm run lint` passes with **0 errors, 0 warnings** across all 22 app pages
- [x] **Build verified** — `npm run build` clean (22 pages, zero warnings)
- [x] **Cleaned up** — Removed accidentally created `pnpm-lock.yaml` (artifact from `next lint` auto-setup)
- [x] **Published** — Commit `8e2a4d8` on `feature/company-monorepo-containerization`, PR #11 created and merged to `main`

### 🗄️ Local PostgreSQL + Supabase Dual Setup (2026-12-18)

- [x] **Local PostgreSQL installed and running** — PostgreSQL 16.16 on Alpine, initialized at `/tmp/pgdata`, listening on `127.0.0.1:5432`
- [x] **Database created** — `healthcore_inventory` database created
- [x] **Inventory tables created** — `medical_supplies`, `inbound_shipments`, `outbound_shipments` — verified in `information_schema`
- [x] **`.env` updated** — `DATABASE_URL` now points to local PostgreSQL for development
- [x] **Supabase connection preserved** — `DATABASE_URL` commented out in `.env` for staging/production use: `postgresql://postgres.pbpphrirvwmyyzprusqy:PASSWORD@db.xxx.supabase.co:5432/postgres`
- [x] **243 tests pass** — Full test suite green with local PostgreSQL

### 🛠️ Environment Setup & Full Test Validation (2026-12-18)

- [x] **Node.js & npm installed** — Installed Node.js 24.24.0 and npm 11.11.0 via `sudo apk add nodejs npm` on Alpine Linux 3.23.8
- [x] **npm dependencies installed** — `npm install` completed (35 packages, 0 vulnerabilities)
- [x] **System Chromium installed** — Installed Chromium 149.0.7827.53 via `sudo apk add chromium` (137 packages); configured Playwright via `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium-browser`
- [x] **TypeScript unused import fixed** (`src/utils/validations.ts`) — Removed unused `APPOINTMENT_STATUSES` import that caused `tsc` warning
- [x] **CommonJS/TypeScript module boundary fixed** — Created `uis/backoffice/tests/fixtures/candidate-list.cjs` (CommonJS fixture) and updated `browser-tests/backoffice-talent.spec.cjs` to require `.cjs` instead of `.ts`
- [x] **TypeScript check passes** — `tsc` exit 0 with zero errors
- [x] **Test compilation passes** — TypeScript compiles to CommonJS in `dist/test/` without issues
- [x] **58 Node.js unit tests pass** — All tests in `tests/` pass cleanly
- [x] **36 Incident API tests pass** — Python FastAPI service (`services/api/`) all pass
- [x] **243 Supplier Directory API tests pass** — Python FastAPI service (`services/supplier-directory-api/`) all pass
- [x] **5 Playwright browser tests pass** — `website.spec.cjs` full suite: homepage rendering, language switch, mobile viewport, enquiry form validation (Spanish), conditional inputs + valid submission
- [x] **Full build pipeline verified** — `npm run build` completes: TailwindCSS → TypeScript compilation → static site staging
- [x] **translations.json verified** — All `err_*` keys present in both EN and ES (71 keys per language); progress.md note was outdated
- [x] **Memory bank updated** — This file

### 📦 Inventory Module — Supabase PostgreSQL Integration (2026-12-18)

- [x] **Inventory module created** (`services/supplier-directory-api/src/inventory/`) — Full CRUD module with models, schemas, router, service, and database layer using SQLModel
- [x] **3 SQLModel entities** — `MedicalSupply` (id, name, sku, category, quantity, unit, unit_price, reorder_level), `InboundShipment` (id, supply_id, quantity, unit_cost, received_date, batch_no, notes), `OutboundShipment` (id, supply_id, quantity, unit_price, shipped_date, destination, reference_no, notes) — all with timestamps
- [x] **REST endpoints** — Full CRUD for supplies (`/inventory/supplies`), inbound (`/inventory/supplies/{id}/inbound`), outbound (`/inventory/supplies/{id}/outbound`) with seed endpoint (`POST /inventory/seed`)
- [x] **Business logic** — Stock level auto-calculated from inbound - outbound; reorder alerts when stock ≤ reorder_level; row-level locking (FOR UPDATE) on PostgreSQL for concurrent safety
- [x] **711-line test suite** — `tests/test_inventory.py` with in-memory SQLite covering CRUD, stock calculations, reorder alerts, seed data, edge cases, foreign key enforcement; all passing
- [x] **Missing `DATABASE_URL` field added** — Added `database_url` and `db_echo` to `Settings` dataclass in `settings.py` (was referenced by inventory code but did not exist)
- [x] **`.env.example` updated** — Added documented `DATABASE_URL` and `DB_ECHO` config entries for Supabase PostgreSQL
- [x] **Graceful fallback** — `app.py` only initializes inventory tables if `DATABASE_URL` is set; logs a warning otherwise
- [x] **Active database** — Local PostgreSQL (`postgresql://vscode@localhost:5432/healthcore_inventory`) with 3 inventory tables verified; Supabase connection string preserved in `.env` for staging/production
- [x] **Static website serving** — Verified at `http://127.0.0.1:4173` (HTTP 200)
- [x] **Pushed to `origin/feature/auth-relocation`** — Commit `ca411ba` with 20 files changed, 1799 insertions

## ⚠️ Note: PostgreSQL Persistence

Local PostgreSQL data directory is at `/tmp/pgdata` and the server must be restarted if the container reboots. To restart:
```bash
pg_ctl -D /tmp/pgdata -l /tmp/pg.log -o "-k /tmp/postgresql" start
```

---

### 🚀 Phase: Caddy Reverse Proxy Upgrade & Compose Hardening (2026-12-23)

- [x] **Caddyfile fully rewritten** — Global options block (server timeouts, file logging with rotation), `/healthz` endpoint for proxy healthcheck, active `health_uri`/`health_interval 30s`/`health_timeout 5s`/`max_fails 3` on all 18 `reverse_proxy` directives
- [x] **Compact HTTPS domain block** — Single-line commented config ready to uncomment with same health check config
- [x] **`docker-compose.yml` hardened** — `init: true`, `security_opt: no-new-privileges:true`, `cap_drop: ALL`, `cap_add: NET_BIND_SERVICE` on all 3 services; `healthcheck` on proxy (wget to `/healthz`)
- [x] **`docker-compose.prod.yml` hardened** — `init: true`, `read_only: true` on uis and services; `tmpfs: /tmp` on services for writable temp space
- [x] **`docker-compose.deploy.yml` hardened** — `init: true` on all 3 services; `healthcheck` on proxy (wget to `/healthz`)
- [x] **`.dockerignore` files verified** — Both `uis/.dockerignore` (comprehensive patterns) and `services/.dockerignore` already had correct exclusions
- [x] **All files validated** — `get_errors` returns zero errors on Caddyfile, docker-compose.yml, docker-compose.prod.yml, docker-compose.deploy.yml

---

## 🔜 Next Steps

- [ ] **Milestone 7 — RAG & Memory**: Semantic knowledge base and search over clinical/operational docs.
- [ ] **Milestone 8 — Agents**: Support, onboarding, and training agents for HealthCore staff.
- [ ] **Milestone 9 — Supplier Directory API** ✅ _Completed_ (see above)

## 🔑 Credential Setup Remaining

- [ ] **Replace all `change-me-*` placeholders** in `.env` files with real secrets (use `openssl rand -base64 48`)
- [x] **Set up PostgreSQL** ✅ — Local Postgres running, Supabase connection string saved in `.env` for later
- [ ] **Get Resend API key** — Sign up at https://resend.com, replace `RESEND_API_KEY`
- [ ] **Regenerate secrets** — `REGISTRATION_SECRET`, `IDENTITY_SERVICE_TOKEN`, `PASSWORD_RESET_SECRET` all use `change-me-*` placeholders

- [ ] **Milestone 10 — Workflows**: Clinic operations automations and cross-system orchestration.
- [ ] **Milestone 11 — Real-time**: Live dashboards, alerts, streaming for clinic monitoring.

---

## Known Decisions Log

| Date       | Decision                                                                                  | Rationale                                                                                                                                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-23 | Created `feature/agent-memory-bank` branch for Milestone 4                                | Milestone 4 builds governance artifacts; no app scaffolding needed                                                                                                                                                                                                   |
| 2026-11-23 | Memory bank reflects HealthCore Digital (HealthCore outpatient healthcare)                | Assigned company from CONTEXT.md                                                                                                                                                                                                                                     |
| 2026-11-23 | `.agents/rules/` uses `healthcore-conventions.md` as the first rule                       | Covers naming, import paths, status/stage label requirement — concrete and actionable                                                                                                                                                                                |
| 2026-11-23 | Skill: `memory-bank-update` created                                                       | Common recurring task; criteria are fully verifiable without subjective judgment                                                                                                                                                                                     |
| 2026-11-23 | Created `BRIEFING.md` at repo root from HealthCore general context                        | Canonical company briefing from syllabus `00-general-contexts/` — identity, departments, problems, and why choose HealthCore                                                                                                                                         |
| 2026-11-23 | Repurposed `CONTEXT.md` for Milestone 4 (agent governance focus)                          | Moved Milestone 1 website specs to `CONTEXT-healthcore-milestone1.md`; CONTEXT.md now scoped to agent infrastructure, stack, and folder map                                                                                                                          |
| 2026-11-27 | Created `healthcore-BRIEFING.en.md` at repo root from pasted HealthCore briefing content  | Full HealthCore company briefing with all departments, challenges, leadership, and "Why Choose HealthCore" — replaces dependency on generic template placeholder; memory bank updated to reference it as canonical source                                            |
| 2026-12-02 | Added root pytest configuration and committed dashboard screenshot assets                 | `pytest.ini` makes shared `packages` imports reliable when tests run from the monorepo root. Screenshot assets document the Incident File Analyzer dashboard under `screenshots/company_screenshots/`.                                                               |
| 2026-12-02 | Implemented `services/supplier-directory-api/` — Supplier Directory API                   | Lightweight FastAPI service for centralised supplier registry. 7 endpoints, 15 seed suppliers, 46 tests. Business rules: currency/country validation, rate audit trail, suspension over deletion. PR #5 squashed and merged into `main`.                             |
| 2026-12-03 | Integrated backoffice routes for Incident and Supplier APIs                               | Unified navigation and configurable Next.js proxies let the backoffice reach both independent services; added a repeatable smoke flow in `scripts/e2e-smoke.mjs`.                                                                                                    |
| 2026-12-04 | Added and merged public website Playwright browser smoke tests                            | Five browser scenarios cover homepage content, localization, mobile layout, and enquiry-form workflows. Unit tests, typecheck, build, and test discovery passed; browser execution remains to be verified in an environment with compatible Chromium dependencies.   |
| 2026-12-07 | Completed Phase 1 structural hygiene                                                      | Moved the incident CSV to `data/raw/` and its briefing to `docs/`, updated CLI/API/docs references, removed unused npm metadata for Python utilities, and cleaned generated artifacts. Local virtual environments and the modified supplier database were preserved. |
| 2026-12-04 | Reconciled planned milestone numbering                                                    | Supplier Directory API is completed Milestone 9; planned Workflows and Real-Time are now Milestones 10 and 11, respectively. RAG (7) and Agents (8) keep their existing numbers.                                                                                     |
| 2026-12-06 | Added explicit Milestone 5 (Skipped) placeholder                                          | Milestone 5 (Telemetry / Backend) was not implemented in this project track. Added placeholder in progress.md and plan.md to clarify the numbering gap between Milestones 4 and 6.                                                                                   |
| 2026-12-07 | Phase 4 — Backoffice consolidation implemented; verification in progress                  | Consolidated the staff tools under unified navigation at `/backoffice`, `/incidents`, `/suppliers`, and `/talent-pipeline-tracker`. Removed the obsolete static backoffice supplier page and merged shared component styles.                                         |
| 2026-12-07 | Default the backoffice tracker client to the course API                                   | The tracker works without manual setup; a build-time URL override remains available for other deployments.                                                                                                                                                           |
| 2026-12-10 | Extracted shared `uis/next-base.tsconfig.json` for all three Next.js UIs                  | Eliminates 57 lines of duplication, prevents config drift, and fixes `allowImportingTsExtensions` missing `noEmit` via inheritance. PR #8 merged into `main`.                                                                                                        |
| 2026-12-10 | Implemented password reset flow on `feature/The-Missing-Piece-Password-Reset-Flow` branch | Password reset (forgot/reset/change) across backend and frontend. Migrated from bcrypt to pbkdf2_sha256 for Alpine/musl compatibility. 16 new backend tests + 3 new frontend pages. All 106 tests passing. Awaiting PR merge.                                        |
| 2026-12-10 | Completed comprehensive error handling audit on `feature/Error-Handling` branch           | 20+ issues fixed across 13 files: CRITICAL runtime crash (URL.createObjectURL) + exception leak, HIGH severity try/catch gaps and window.alert anti-patterns, MEDIUM AbortController timeout protection and broken CSS classes. 2 commits pushed to origin.          |
| 2026-12-11 | Cleaned up test infrastructure warnings — zero-warning test run                           | Added `asyncio_default_fixture_loop_scope` and `filterwarnings` to `pytest.ini` to fix `pytest-asyncio` deprecation and suppress non-actionable `StarletteDeprecationWarning`. Documented `uv`-free test fallback in service-level `TESTING.md`.                     |
| 2026-12-14 | Relocated all authentication from public-website to backoffice                            | The public website should remain anonymous per teacher feedback; login, register, forgot/reset/change password all moved behind route-group guards in the backoffice. Public-website homepage now shows email/phone contact instead of login CTA.                    |
| 2026-12-14 | Added forgot-password, reset-password, dashboard, and profile pages to backoffice         | Completes the password reset frontend flow alongside the existing backend; dashboard provides quick actions; profile displays user info.                                                                                                                             |
| 2026-12-16 | Moved change-password route from `/change-password` to `/account/change-password`         | Consistent with the existing `/account/profile` URL pattern for user account management.                                                                                                                                                                             |
| 2026-12-16 | Added `*.tsbuildinfo` to `.gitignore` and removed tracked files                           | Prevents accidental commits of ephemeral TypeScript build artifacts across all UI projects.                                                                                                                                                                          |
| 2026-12-16 | Fixed missing `err_*` translation keys in `js/translations.json`                          | Contact form validation errors displayed raw key names instead of user-facing messages because the 7 error keys used by `app.js` were never added to the translation dictionary.                                                                                     |
| 2026-12-18 | Milestone 5 — Inventory Backoffice frontend completed on `feature/auth-relocation` branch | Four authenticated inventory views with stock validation, live stock checks, reusable UI components, and zero-error Next.js production build. Not yet committed.                                                                                                      |

---

### 🐳 Monorepo Containerization — Docker Dev Environment (`feature/company-monorepo-containerization`)

- [x] **`uis/Dockerfile`** — Single UI image (node:22-alpine) serving both Next.js apps; npm ci in each app directory; exposes ports 3000 and 3001
- [x] **`uis/start.sh`** — Starts `public-website` on port 3001 and `backoffice` on port 3000 in background with `wait`
- [x] **`uis/.dockerignore`** — Excludes node_modules, .next, out, .env*, *.log
- [x] **`services/Dockerfile`** — Single backend image (python:3.13-slim) with uv; installs requirements for both api/ and supplier-directory-api/; exposes ports 8001 and 8002
- [x] **`services/start.sh`** — Starts incident API on port 8001 and supplier-directory API on port 8002 via uvicorn --reload
- [x] **`services/.dockerignore`** — Excludes __pycache__, .env*, tests/, .venv*
- [x] **`docker-compose.yml`** (repo root) — Orchestrates `uis` and `services` with bind mounts for hot reload, named network `monorepo-dev`, and env_file reference to root `.env`
- [x] **`.env`** (repo root) — Inter-service URLs use Docker service names (`http://services:8001`, `http://services:8002`); already gitignored
- [x] **No existing code modified** — All 8 files are new additions; zero changes to any source, config, or test files

---

### 🏭 Production Deployment Infrastructure (2026-12-22)

#### Production Dockerfiles & Startup Scripts

- [x] **`services/Dockerfile.prod`** — Production services image: python:3.13-slim + uv, installs all requirements (no `--reload`), adds non-root `appuser` (uid/gid 1001), installs `curl` for HEALTHCHECK, graceful shutdown via `start.prod.sh`
- [x] **`services/start.prod.sh`** — Starts both FastAPI apps with `uvicorn --host 0.0.0.0` (no `--reload`), trap SIGTERM/SIGINT, PID tracking, `cleanup()` function
- [x] **`uis/Dockerfile.prod`** — Multi-stage production UI image: **deps** (npm ci), **builder** (npm run build), **runner** (node:22-alpine minimal). Non-root `appuser`. Installs `wget` for HEALTHCHECK. Copies only `package.json`, `next.config.js`, `.next/`, `public/`, `node_modules/` — no dev dependencies
- [x] **`uis/start.prod.sh`** — Starts both Next.js apps with `npm run start` (production mode, not dev), same graceful shutdown pattern

#### Compose Files

- [x] **`docker-compose.prod.yml`** — Production override (used with `-f docker-compose.yml -f docker-compose.prod.yml`). Overrides build context to use Dockerfile.prod, removes bind mounts, removes dev ports, adds nginx container, `restart: unless-stopped`, `deploy.resources` (memory limits), `logging` (json-file rotation)
- [x] **`docker-compose.deploy.yml`** — Standalone VPS compose (pre-built images from registry, no `build:` section). Security hardened: `cap_drop: ALL`, `cap_add: NET_BIND_SERVICE`, `security_opt: no-new-privileges:true`, resource limits, log rotation. References `ghcr.io` or Docker Hub images by tag
- [x] **`docker-compose.override.yml`** — Auto-loaded override for local dev. **ALL active content commented out** to avoid duplicate port errors with base compose. Placeholder instructions for uncommenting when needed

#### Reverse Proxy (nginx)

- [x] **`infra/nginx/nginx.conf`** — Single source of truth for nginx routing. **Top section**: commented SSL blocks with TLS instructions (HTTP→HTTPS redirect + 3 subdomain server blocks for api/app/www). **Bottom section**: active HTTP-only server blocks routing subdomains — `api.*` → `services:8001` (incident) + `services:8002` (supplier-directory), `app.*` → `uis:3000` (backoffice), `www.*` → `uis:3001` (public-website). Path-based fallback block included for non-subdomain setups
- [x] **`infra/nginx/nginx.ssl.conf`** — **DEPRECATED**. Content replaced with reference note pointing to nginx.conf. Do NOT mount in compose
- [x] **Key design decision**: Eliminated dual-config conflict. Previously both `nginx.conf` (HTTP proxy) and `nginx.ssl.conf` (HTTP→HTTPS redirect) were mounted simultaneously — subdomain HTTP requests matched proxy rules in `nginx.conf` instead of redirect rules in `ssl.conf`, and `ssl.conf` referenced non-existent certs causing nginx startup failure

#### CI/CD Pipeline

- [x] **`.github/workflows/docker-deploy.yml`** — Two-job GitHub Actions workflow:
  - **`build-and-push`**: Checkout → Docker Hub login → Build & tag (`sha` + `latest`) → Trivy filesystem scan (CRITICAL/HIGH severity) → SARIF upload to GitHub Security → Push to Docker Hub
  - **`deploy`**: Needs `build-and-push`, SSH into VPS via `appleboy/ssh-action` → `docker compose pull` → `docker compose up -d` → `docker image prune -af`. Receives `DOCKER_IMAGE_TAG` and `DOCKER_USERNAME` as env vars
- [x] **Fixed CI YAML structure**: `script:` moved inside `with:` block (was incorrectly placed outside), `envs:` parameter used for environment variables, `DOCKER_IMAGE_TAG` passed from `needs.build-and-push.outputs.sha`
- [x] **Trivy scanner** — Scans entire workspace for CRITICAL and HIGH severity vulnerabilities, uploads SARIF to GitHub Security tab for inline annotations

#### Deployment Scripts

- [x] **`scripts/deploy.sh`** — Manual VPS deploy script supporting tag parameter (`./scripts/deploy.sh v1.2.3`). Pulls tagged images from Docker Hub, recreates containers, prunes old images. Robustness: `REPO_DIR` file-existence validation, status check uses `--format` + grep `"Up|healthy"` instead of brittle `"running"` string match, 10s sleep for container stabilization

#### Configuration & Hygiene

- [x] **`.env.prod.example`** — Reference for production environment variables. All `NEXT_PUBLIC_*` vars left empty for relative-path routing via nginx
- [x] **`.pre-commit-config.yaml`** — Pre-commit hooks: `hadolint` (Dockerfile linting), `prettier` (YAML/JSON formatting), trailing-whitespace/end-of-file-fixer (general hygiene). Install with `pip install pre-commit && pre-commit install`
- [x] **`uis/.dockerignore` enhanced** — Expanded from 8 to comprehensive patterns: Python artifacts (`__pycache__`, `.pytest_cache`, `*.pyc`), IDE files (`.vscode/`, `.idea/`), test artifacts (`coverage/`, `.nyc_output/`), OS files (`.DS_Store`, `Thumbs.db`), logs (`*.log`), environment files (`.env*`), build artifacts (`.next/`, `out/`, `dist/`, `build/`), git history (`.git/`)
- [x] **Root `.dockerignore`** — 95 lines with `/-prefixed` patterns. `packages/shared/` NOT excluded (needed for PYTHONPATH=/app)
- [x] **`infra/VPS-SETUP.md`** — Comprehensive VPS setup guide: Docker Engine installation, compose plugin, git clone, `.env` creation, `docker compose up`, TLS certs via Certbot, post-deployment verification. Updated to reference single-file nginx.conf approach

#### Dev Container Enhancements

- [x] **`services/Dockerfile` HEALTHCHECK** — Added `HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 CMD curl -f http://localhost:8001/health || exit 1` with `curl` installed
- [x] **`uis/Dockerfile` HEALTHCHECK** — Added `HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1`
- [x] **`services/start.sh` & `uis/start.sh`** — Both enhanced with trap SIGTERM/SIGINT, PID array tracking, `cleanup()` function for graceful shutdown
- [x] **`docker-compose.yml`** — Added `restart: unless-stopped`, `deploy.resources` (cpus/memory reservations), `logging` (json-file rotation with max-size/max-file) to both services

#### Bug Fixes — Debug Session (9 Issues Found & Fixed)

| # | Severity | Issue | Fix |
|---|----------|-------|-----|
| 1 | **CRITICAL** | `docker-compose.override.yml` duplicated ports from base compose → `"port already allocated"` | Commented out all active content in override.yml |
| 2 | **CRITICAL** | Nginx dual-config conflict: `nginx.conf` (HTTP proxy) + `nginx.ssl.conf` (HTTP→HTTPS redirect) mounted simultaneously; subdomain HTTP requests matched proxy rules instead of redirect; ssl.conf referenced non-existent certs → nginx startup failure | Merged everything into single `nginx.conf` with TLS blocks as embedded comments; deprecated `nginx.ssl.conf`; removed ssl.conf mounts from compose files |
| 3 | **CRITICAL** | CI workflow: `script:` was outside `with:` block → YAML parsing failure | Restructured: `script` inside `with:`, `envs:` parameter for env vars, `env:` at step level |
| 4 | **CRITICAL** | CI deploy used `:latest` tag instead of `:sha` tag that was pushed | CI now passes `DOCKER_IMAGE_TAG=${{ needs.build-and-push.outputs.sha }}` to SSH action |
| 5 | **HIGH** | `scripts/deploy.sh`: Brittle status check (grep `"running"` could false-match), no `REPO_DIR` validation | Fixed: `--format` + grep `"Up\|healthy"`, added file-existence check |
| 6 | **HIGH** | `uis/Dockerfile.prod`: runner stage HEALTHCHECK used `wget` but not explicitly installed (relied on busybox default) | Added `RUN apk add --no-cache wget &&` to runner stage |
| 7 | **HIGH** | `uis/.dockerignore`: Too minimal (8 lines) — missing Python artifacts, IDE files, test artifacts | Expanded to comprehensive patterns |
| 8 | **MEDIUM** | `infra/VPS-SETUP.md`: Outdated TLS instructions referencing separate `ssl.conf` | Updated to reference single-file approach |
| 9 | **LOW** | `services/Dockerfile` (dev): HEALTHCHECK used `curl` without installing it | Already fixed in earlier session (verified present) |

#### Known Limitation

- **Nested Docker-in-Docker**: BuildKit bind mounts (`--mount=type=bind`) are blocked by the devcontainer kernel (no `CAP_SYS_ADMIN`, no `iptables`/`nftables`). The `packages/shared/` directory is copied into the services image via `COPY` in the Dockerfile instead of a bind mount. This means changes to `packages/shared/` require a rebuild (`docker compose build`) rather than taking effect immediately. On a real VPS or non-nested Docker host, this is not an issue.

#### Architecture Overview

```
                         nginx (port 80/443)
                        /        |        \
                       /         |         \
                      /          |          \
              app.healthcore  www.healthcore  api.healthcore
              (backoffice)    (public-website)  (FastAPI)
              uis:3000         uis:3001        services:8001/8002
```

- **Single network**: `monorepo-dev` bridge — all containers communicate via Docker DNS
- **Subdomain routing**: nginx proxies based on `Host` header
- **Graceful shutdown**: All startup scripts trap SIGTERM/SIGINT, track PIDs, run `cleanup()` to kill children before exit
- **Security**: Production containers run as non-root `appuser` (uid 1001), `cap_drop: ALL` + `cap_add: NET_BIND_SERVICE`, `no-new-privileges:true`
- **Resource limits**: CPU reservations + memory limits on all production containers
- **Log rotation**: JSON-file driver with `max-size: 10m` and `max-file: 3`
- **Health checks**: All containers have HEALTHCHECK with appropriate intervals, timeouts, and start periods

| 2026-12-21 | Implemented full Docker containerization following reference architecture | Created 8 new files (2 Dockerfiles, 2 start.sh, 2 .dockerignore, docker-compose.yml, .env). Single UI image for both Next.js apps, single services image for both FastAPI apps. Named bridge network with service discovery via compose service names. Hot reload via bind mounts. No source code touched. |
| 2026-12-22 | Full production deployment infrastructure | docker-compose.prod.yml, Dockerfile.prod (both services & uis), start.prod.sh (both), docker-compose.deploy.yml, nginx.conf, CI/CD workflow, deploy.sh, .env.prod.example, .pre-commit-config.yaml, uis/.dockerignore enhanced, VPS-SETUP.md — 15+ files |
| 2026-12-22 | Debug session: 9 bugs found and fixed | CRITICAL: nginx dual-config conflict (merged into single nginx.conf), override.yml port duplication (commented out), CI YAML structure (script outside with:), deploy tag mismatch (:latest vs :sha); HIGH: brittle status check, missing wget in uis/Dockerfile.prod, minimal .dockerignore, outdated VPS docs, missing curl in services/Dockerfile (pre-fixed) |

---

### 🎨 Frontend Performance Audit — Public Website + Backoffice

- [x] **PW-1: Render-blocking Google Fonts** — Added `preconnect` + `preload` hints in `app/layout.tsx` to reduce font loading latency
- [x] **PW-2: styled-jsx runtime overhead** — Migrated all inline `<style jsx>` blocks from `app/page.tsx` into `app/globals.css`; eliminated ~12KB of runtime JavaScript overhead per page load
- [x] **PW-3: No font-display strategy (FOIT)** — Added `font-display: swap` to `globals.css` and verified `display=swap` in Google Fonts URL to prevent invisible text during load
- [x] **PW-4: Unnecessary preconnect** — Removed preconnect to `images.unsplash.com` (no images loaded from that domain)
- [x] **PW-5: Missing caching headers** — Added `next.config.js` custom headers: immutable cache for static assets (`max-age=31536000, immutable`) and `must-revalidate` for HTML pages
- [x] **PW-6: Low color contrast on contact section** — Darkened contact background from `#667eea` to `#4a5fc7`; improved white-on-blue contrast ratio (Accessibility 95→100)
- [x] **BO-2: Duplicated incident label maps (4 files)** — Centralized `STATUS_LABELS`, `STATUS_COLORS`, `ORIGIN_LABELS`, `BRANCH_LABELS`, `CATEGORY_LABELS`, `CATEGORIES`, `ORIGINS`, `BRANCHES` into `lib/incidents.ts`; eliminated ~2KB per file
- [x] **BO-3: Duplicated StatCard component (2 files)** — Extracted shared `StatCard` and `BarChart` (previously `BreakdownSection`) into `components/incidents/` with `React.memo` optimization
- [x] **BO-4: Inline styles in 5 components** — Replaced React `style={{}}` with Tailwind CSS classes in `CandidateForm`, `CandidateRow`, `FilterBar`, `NoteForm`, `NoteItem`; removed dead `labelStyle` constant
- [x] **Lighthouse scores verified** — Public Website: 100 Performance (↑ from 98), 100 Accessibility, 100 SEO. Backoffice: 96–100 Performance across all pages, 100 Accessibility/SEO
- [x] **Before/after screenshots captured** — `/audit/before/` and `/audit/after/` with Lighthouse reports for all pages
- [x] **Audit automation scripts** — `scripts/capture-screenshots.sh`, `scripts/run-full-audit.sh`, `scripts/run-lighthouse-audit.sh`
- [x] **Full report** — `audit/AUDIT.md` (12 issues documented) + `audit/REPORT.md` (detailed findings)
- [x] **TypeScript** — `tsc --noEmit` exits clean (zero errors)
- [x] **All 58 tests pass** — `npm run test` green across all suites
- [x] **Published** — Commit `30f49a7` on branch `feature/Frontend-Performance-Audit`
