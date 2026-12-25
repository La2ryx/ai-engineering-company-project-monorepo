#!/bin/bash
# ── Capture screenshots of all pages using Chromium headless ──
set -e

CHROME_FLAGS="--headless --no-sandbox --disable-gpu --disable-dev-shm-usage --disable-software-rasterizer"
SCREENSHOT_DIR="/workspaces/ai-engineering-company-project-monorepo/audit"

capture() {
  local url="$1"
  local output="$2"
  echo "📸 Capturing: $url -> $output"
  chromium $CHROME_FLAGS --screenshot="$output" --window-size=1280,800 "$url" 2>/dev/null
  echo "   Saved ($(wc -c < "$output") bytes)"
}

# ── Before (static site) ──
echo "═══ Before (Static Site) ═══"
capture "http://127.0.0.1:4173/" "$SCREENSHOT_DIR/before/pw-homepage.png"
capture "http://127.0.0.1:4173/application.html" "$SCREENSHOT_DIR/before/pw-enquiry.png"

# ── After (Next.js apps) ──
echo "═══ After (Next.js Apps) ═══"
capture "http://127.0.0.1:3001/" "$SCREENSHOT_DIR/after/pw-homepage.png"
capture "http://127.0.0.1:3000/incidents" "$SCREENSHOT_DIR/after/bo-incidents.png"
capture "http://127.0.0.1:3000/incidents/list" "$SCREENSHOT_DIR/after/bo-incident-list.png"
capture "http://127.0.0.1:3000/incidents/register" "$SCREENSHOT_DIR/after/bo-register.png"
capture "http://127.0.0.1:3000/incidents/summary" "$SCREENSHOT_DIR/after/bo-summary.png"
capture "http://127.0.0.1:3000/talent-pipeline-tracker" "$SCREENSHOT_DIR/after/bo-talent.png"

echo ""
echo "✅ All screenshots captured!"
ls -la "$SCREENSHOT_DIR/before/"*.png "$SCREENSHOT_DIR/after/"*.png 2>/dev/null
