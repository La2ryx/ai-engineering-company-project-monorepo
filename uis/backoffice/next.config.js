/** @type {import('next').NextConfig} */

// ── Routing Strategy ──────────────────────────────────────────
// In production (Docker), Caddy is the reverse proxy and handles
// all API routing at the edge:
//   /api/*          → services:8001   (Incident API)
//   /supplier-api/* → services:8002   (Supplier API / auth / inventory / talent)
//   /auth/*         → services:8002
//   /inventory-api/* → services:8002
//   /talent-api/*   → services:8002
//
// The rewrites below are ONLY needed for local development without
// Docker (i.e. running `next dev` directly on the host, with
// backend processes also running on the host).
//
// When deploying with Docker, these rewrites are NOT used because
// Caddy handles the routing. The NEXT_PUBLIC_* env vars used by
// client-side fetch() calls should be left empty (relative paths)
// so that requests go through the browser → Caddy → backend flow.
// ───────────────────────────────────────────────────────────────

const nextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || '',
    NEXT_PUBLIC_INCIDENT_API_URL: process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_INCIDENT_API_URL || '',
    NEXT_PUBLIC_TALENT_TRACKER_API_URL: process.env.NEXT_PUBLIC_TALENT_TRACKER_API_URL || '',
    NEXT_PUBLIC_INVENTORY_API_URL: process.env.NEXT_PUBLIC_INVENTORY_API_URL || '',
  },

  // ── Local development rewrites (host-only, NOT used in Docker) ──
  async rewrites() {
    const supplierApi = process.env.SUPPLIER_API_PROXY_TARGET || 'http://127.0.0.1:8002';
    const talentApi = process.env.NEXT_PUBLIC_TALENT_TRACKER_API_URL || '';
    const incidentApi = process.env.INCIDENT_API_PROXY_TARGET || process.env.API_PROXY_TARGET || 'http://127.0.0.1:8001';

    const rules = [];

    // Incident API proxy: /api/* → Incident API
    rules.push({
      source: '/api/:path*',
      destination: `${incidentApi}/api/:path*`,
    });

    // Keep supplier JSON and authentication separate from the /suppliers page.
    rules.push({
      source: '/supplier-api/:path*',
      destination: `${supplierApi}/:path*`,
    });

    // Talent Tracker API proxy: /talent-api/* → Talent Tracker API
    if (talentApi) {
      rules.push({
        source: '/talent-api/:path*',
        destination: `${talentApi}/:path*`,
      });
    }

    // Inventory API proxy: /inventory-api/* → Supplier API inventory endpoints
    rules.push({
      source: '/inventory-api/:path*',
      destination: `${supplierApi}/inventory/:path*`,
    });

    // Auth proxy for Supplier API (used by incidents login)
    rules.push({
      source: '/auth/:path*',
      destination: `${supplierApi}/auth/:path*`,
    });

    return {
      beforeFiles: [],
      afterFiles: rules,
      fallback: [],
    };
  },
};

module.exports = nextConfig;