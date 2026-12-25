# Frontend Performance Audit — Public Website + Backoffice

> **Status:** ✅ Completed (2026-12-25)
> **Branch:** `feature/Frontend-Performance-Audit`
> **Scope:** Public Website (`uis/public-website/`) + Backoffice (`uis/backoffice/`)

## Overview

A comprehensive frontend performance audit addressing 12 issues across the public website and backoffice. The audit identified 6 Public Website issues (PW-1 through PW-6) and 6 Backoffice issues (BO-1 through BO-6), with 8 fixes applied across 16 files plus 2 architectural refactoring candidates deferred. All fixes verified with Lighthouse audits, TypeScript compilation, and the full 58-test suite.

---

## Issues Identified

| ID | Issue | Severity | Status |
|:---|:------|:--------:|:------:|
| PW-1 | Render-blocking Google Fonts | **P0** | ✅ Fixed |
| PW-2 | styled-jsx runtime overhead (~12KB) | **P0** | ✅ Fixed |
| PW-3 | No font-display strategy (FOIT) | **P0** | ✅ Fixed |
| PW-4 | Unnecessary preconnect to images.unsplash.com | **P2** | ✅ Fixed |
| PW-5 | Missing caching headers | **P1** | ✅ Fixed |
| PW-6 | Low color contrast on contact section | **P1** | ✅ Fixed |
| BO-1 | All pages use `'use client'` (no RSC) | **P2** | ⏳ Architectural |
| BO-2 | Duplicated incident label maps (4 files) | **P1** | ✅ Fixed |
| BO-3 | Duplicated StatCard component (2 files) | **P1** | ✅ Fixed |
| BO-4 | Inline styles in 5 components | **P2** | ✅ Fixed |
| BO-5 | No code splitting | **P2** | ⏳ Pending |
| BO-6 | No bundle analysis configured | **P2** | ⏳ Pending |

---

## Files Changed

### Public Website (6 files)

| File | Change | Issue |
|------|--------|:-----:|
| `uis/public-website/app/layout.tsx` | Added preconnect/preload for fonts; removed unsplash preconnect | PW-1, PW-4 |
| `uis/public-website/app/globals.css` | Added `font-display: swap`; migrated all styled-jsx styles; darkened contact section | PW-2, PW-3, PW-6 |
| `uis/public-website/app/page.tsx` | Removed `<style jsx>` blocks (styles now in globals.css) | PW-2 |
| `uis/public-website/next.config.js` | Added `Cache-Control` headers for static assets and HTML | PW-5 |
| `uis/public-website/next-env.d.ts` | Updated Next.js type declarations | — |
| `uis/public-website/tsconfig.json` | Updated TypeScript config | — |

### Backoffice — Incident Pages (4 files)

| File | Change | Issue |
|------|--------|:-----:|
| `uis/backoffice/app/(protected)/incidents/list/page.tsx` | Removed inline label/color maps; imported from `@/lib/incidents` | BO-2 |
| `uis/backoffice/app/(protected)/incidents/page.tsx` | Removed duplicated constants, StatCard, BreakdownSection; imported shared components | BO-2, BO-3 |
| `uis/backoffice/app/(protected)/incidents/register/page.tsx` | Removed inline CATEGORIES/ORIGINS/BRANCHES; imported from `@/lib/incidents` | BO-2 |
| `uis/backoffice/app/(protected)/incidents/summary/page.tsx` | Removed inline label maps and StatCard; imported shared | BO-2, BO-3 |

### Backoffice — Shared Components & Lib (7 files)

| File | Change | Issue |
|------|--------|:-----:|
| `uis/backoffice/lib/incidents.ts` | **NEW** — Centralized constants: labels, colors, orders, helpers (`pct`) | BO-2 |
| `uis/backoffice/components/incidents/StatCard.tsx` | **NEW** — Reusable stat card with configurable color | BO-3 |
| `uis/backoffice/components/incidents/BarChart.tsx` | **NEW** — Reusable bar chart with `React.memo`, replaces `BreakdownSection` | BO-3 |
| `uis/backoffice/components/CandidateForm.tsx` | Replaced inline `style={{}}` with Tailwind classes; removed `labelStyle` | BO-4 |
| `uis/backoffice/components/CandidateRow.tsx` | Replaced inline `style={{}}` with Tailwind classes | BO-4 |
| `uis/backoffice/components/FilterBar.tsx` | Replaced inline `style={{}}` with Tailwind classes | BO-4 |
| `uis/backoffice/components/NoteForm.tsx` | Replaced inline `style={{}}` with Tailwind classes | BO-4 |
| `uis/backoffice/components/NoteItem.tsx` | Replaced inline `style={{}}` with Tailwind classes | BO-4 |

### CSS (2 files)

| File | Change |
|------|--------|
| `styles.min.css` | Rebuilt TailwindCSS with new utility classes |
| `dist/styles.min.css` | Rebuilt TailwindCSS with new utility classes |

### Audit Artifacts (new)

| Path | Description |
|------|-------------|
| `audit/AUDIT.md` | Full audit report with 12 issues, Lighthouse scores, screenshots |
| `audit/REPORT.md` | Detailed findings per issue |
| `audit/before/` | Before-screenshots and Lighthouse JSON reports |
| `audit/after/` | After-screenshots and Lighthouse JSON reports |
| `scripts/capture-screenshots.sh` | Automation for screenshot capture |
| `scripts/run-full-audit.sh` | Full audit runner |
| `scripts/run-lighthouse-audit.sh` | Lighthouse audit automation |

---

## Lighthouse Score Improvements

### Public Website

| Metric | Before (Static) | After (Next.js) | Δ |
|--------|:---------------:|:---------------:|:-:|
| **Performance** | 98 | **100** | +2 |
| **Accessibility** | 100 | **100** | — |
| **Best Practices** | 96 | **96** | — |
| **SEO** | 100 | **100** | — |
| **LCP** | 2.2 s | **1.4 s** | -0.8 s |
| **First Load JS** | 156 KiB | **133 KiB** | -23 KiB |

### Backoffice

| Page | Performance | Accessibility | Best Practices | SEO |
|:-----|:-----------:|:-------------:|:--------------:|:---:|
| Incidents Dashboard | 99 | 100 | 96 | 100 |
| Incident List | 99 | 100 | 96 | 100 |
| Register Incident | 96 | 100 | 96 | 100 |
| Summary | **100** | 100 | 96 | 100 |
| Talent Pipeline | 99 | 100 | 96 | 100 |

---

## Key Design Decisions

1. **styled-jsx → globals.css**: Eliminated runtime JS overhead by moving all scoped styles to a global stylesheet. The trade-off is losing strict style scoping, but since the public website is a single-page marketing site with unique class names, the risk of collisions is negligible.
2. **Centralized constants → `lib/incidents.ts`**: All incident label maps, color maps, and display helpers now live in one file. Pages import only what they need. Single maintenance point reduces risk of drift between files.
3. **Shared components → `components/incidents/`**: `StatCard` and `BarChart` extracted from inline definitions in `page.tsx` and `summary/page.tsx`. `BarChart` wraps `React.memo` to prevent unnecessary re-renders from stable props.
4. **Inline styles → Tailwind classes**: Five backoffice components migrated from React `style={{}}` objects to semantic Tailwind utility classes. This enables future theme switching via CSS variables and reduces bundle size by eliminating inlined style objects.
5. **Caching strategy**: Static assets (js, css, images, fonts) get `max-age=31536000, immutable` — they never need revalidation. HTML pages get `max-age=0, must-revalidate` to ensure fresh content. This is a standard Jamstack caching approach.
6. **font-display: swap**: Prevents invisible text (FOIT) during font loading. Users see fallback text immediately, then the font swaps once loaded. Combined with preconnect/preload, the swap window is typically under 100ms.

---

## Refactoring Candidates (Deferred)

### Candidate A: Incident Label Maps → `lib/incidents.ts` ✅ **Done**

| Metric | Before | After |
|--------|--------|-------|
| Files with duplicate constants | 4 | 0 (shared) |
| Lines of constant definitions | ~200 (total) | ~80 (shared) |
| Maintenance risk | High (edit 4 files) | Low (edit 1 file) |

### Candidate B: StatCard → shared component ✅ **Done**

| Metric | Before | After |
|--------|--------|-------|
| Pages with duplicated StatCard | 2 | 0 (shared) |
| Pages with duplicated BreakdownSection | 1 | 0 (shared → BarChart) |
| Lines of duplicated component code | ~70 | ~50 (shared) |

### BO-1: React Server Components (RSC)

All incident pages currently use `'use client'` because they use hooks (`useState`, `useEffect`). Converting to RSC would require restructuring state management (e.g., using Next.js `searchParams` for filters and server-side data fetching). This is a significant architectural change with no immediate performance benefit — the pages already score 96–100 Performance.

### BO-5: Code Splitting

Heavy pages (`/incidents` with the data table, `/suppliers` with inline CRUD) could benefit from lazy loading. The total JS bundle is already small (87 kB shared + 88–100 kB per page), so this is low priority.

### BO-6: Bundle Analysis

Configure `@next/bundle-analyzer` for visual bundle inspection. Useful when performance regressions appear but not needed at current bundle sizes.

---

## Verification

- **TypeScript**: `tsc --noEmit` — zero errors
- **Tests**: `npm run test` — 58/58 pass
- **Lighthouse**: Public Website 100 Performance, 100 Accessibility, 100 SEO
- **Build**: `npm run build` — completes cleanly (TailwindCSS minification + TypeScript compilation)