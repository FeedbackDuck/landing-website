#!/usr/bin/env bash
set -euo pipefail

echo "[verify:web] 0/9 Install dependencies from lockfile..."
if [[ -f pnpm-lock.yaml ]]; then
  pnpm install --frozen-lockfile
else
  pnpm install
fi

echo "[verify:web] 1/9 TypeScript + Astro check..."
pnpm exec tsc --noEmit && pnpm exec astro check

echo "[verify:web] 2/9 Biome lint & format..."
if [[ "${CI:-false}" == "true" ]]; then
  pnpm exec biome ci .
else
  pnpm exec biome check .
fi

echo "[verify:web] 3/9 Unit tests (node:test)..."
pnpm test

echo "[verify:web] 4/9 Astro production build..."
pnpm build

echo "[verify:web] 5/9 SEO checks (sitemap, meta, OG PNGs, JSON-LD, links)..."
node scripts/check-seo.mjs

echo "[verify:web] 6/9 Click tracking audit (dist/)..."
node scripts/audit-tracking.mjs

echo "[verify:web] 7/9 Wrangler dry-run (production)..."
pnpm exec wrangler deploy --dry-run

echo "[verify:web] 8/9 Secret-leak guard..."
if git ls-files | grep -E '(^|/)\.env(\.|$)|\.kdbx$|\.p8$|\.keystore$'; then
  echo "ERROR: Forbidden secret file tracked in git!"
  exit 1
fi

echo "[verify:web] 9/9 Umami analytics audit..."
python3 scripts/verify_umami.py --dir .

echo "[verify:web] ALL CHECKS PASSED"
