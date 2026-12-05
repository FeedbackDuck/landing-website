#!/usr/bin/env bash
set -euo pipefail

echo "[verify:web] 0/7 Install dependencies from lockfile..."
if [[ -f pnpm-lock.yaml ]]; then
  pnpm install --frozen-lockfile
else
  pnpm install
fi

echo "[verify:web] 1/7 TypeScript + Astro check..."
pnpm exec tsc --noEmit && pnpm exec astro check

echo "[verify:web] 2/7 Biome lint & format..."
if [[ "${CI:-false}" == "true" ]]; then
  pnpm exec biome ci .
else
  pnpm exec biome check .
fi

echo "[verify:web] 3/7 Unit tests (node:test)..."
pnpm test

echo "[verify:web] 4/7 Astro production build..."
pnpm build

echo "[verify:web] 5/7 Wrangler dry-run (production)..."
pnpm exec wrangler deploy --dry-run

echo "[verify:web] 6/7 Secret-leak guard..."
if git ls-files | grep -E '(^|/)\.env(\.|$)|\.kdbx$|\.p8$|\.keystore$'; then
  echo "ERROR: Forbidden secret file tracked in git!"
  exit 1
fi

echo "[verify:web] 7/7 Umami analytics audit..."
python3 scripts/verify_umami.py --dir .

echo "[verify:web] ALL CHECKS PASSED"
