#!/usr/bin/env bash
set -euo pipefail

echo "[verify:web] 0/8 Install dependencies from lockfile..."
if [[ -f pnpm-lock.yaml ]]; then
  pnpm install --frozen-lockfile
else
  pnpm install
fi

echo "[verify:web] 1/8 TypeScript + Astro check..."
pnpm exec tsc --noEmit && pnpm exec astro check

echo "[verify:web] 2/8 Biome lint & format..."
if [[ "${CI:-false}" == "true" ]]; then
  pnpm exec biome ci .
else
  pnpm exec biome check .
fi

echo "[verify:web] 3/8 Unit tests (node:test)..."
pnpm test

echo "[verify:web] 4/8 Astro production build..."
pnpm build

echo "[verify:web] 5/8 Click tracking audit (dist/)..."
node scripts/audit-tracking.mjs

echo "[verify:web] 6/8 Wrangler dry-run (production)..."
pnpm exec wrangler deploy --dry-run

echo "[verify:web] 7/8 Secret-leak guard..."
if git ls-files | grep -E '(^|/)\.env(\.|$)|\.kdbx$|\.p8$|\.keystore$'; then
  echo "ERROR: Forbidden secret file tracked in git!"
  exit 1
fi

echo "[verify:web] 8/8 Umami analytics audit..."
python3 scripts/verify_umami.py --dir .

echo "[verify:web] ALL CHECKS PASSED"
