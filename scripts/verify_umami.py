#!/usr/bin/env python3
"""Audit the self-hosted Umami analytics integration for feedback-duck-web."""

import argparse
import os
import re
import sys
from pathlib import Path

GREEN = "\033[92m"
YELLOW = "\033[93m"
RED = "\033[91m"
BLUE = "\033[94m"
BOLD = "\033[1m"
RESET = "\033[0m"

ENDPOINT = "https://u.eslamx7.com/script.js"
UUID_REGEX = re.compile(
    r"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
)
UNSAFE_CALL = re.compile(r"(?<![?\w])window\.umami\.track\(")


def read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="ignore")
    except OSError:
        return ""


def extract_quoted(source: str, key: str) -> str:
    match = re.search(rf'{key}\s*[=:]\s*"([^"]*)"', source)
    return match.group(1) if match else ""


def audit(root: Path) -> int:
    domain_source = read_text(root / "src" / "infrastructure" / "config.ts")
    umami_source = read_text(root / "src" / "domain" / "umami.ts")
    layout_source = read_text(root / "src" / "layouts" / "BaseLayout.astro")
    translations_source = read_text(root / "src" / "i18n" / "translations.ts")

    endpoint = extract_quoted(umami_source, "UMAMI_ENDPOINT") or "unknown"
    domain = extract_quoted(domain_source, "domain")
    data_domains = extract_quoted(domain_source, "dataDomains")
    committed_website_id = extract_quoted(umami_source, "DEFAULT_UMAMI_WEBSITE_ID")
    env_website_id = (os.environ.get("PUBLIC_UMAMI_WEBSITE_ID") or "").strip()
    website_id = env_website_id or committed_website_id.strip()
    website_id_source = "PUBLIC_UMAMI_WEBSITE_ID" if env_website_id else "DEFAULT_UMAMI_WEBSITE_ID"

    print(f"{BOLD}{BLUE}=== Umami analytics audit ==={RESET}\n")

    errors = []

    print(f"[1] Endpoint: {endpoint}")
    if endpoint != ENDPOINT:
        errors.append(f"Umami endpoint must be {ENDPOINT}, found {endpoint}")
        print(f"  {RED}x wrong endpoint{RESET}")
    else:
        print(f"  {GREEN}+ self-hosted endpoint{RESET}")

    print(f"[2] Domain lock: data-domains={data_domains!r} domain={domain!r}")
    if not domain or not data_domains:
        errors.append("Missing domain or dataDomains in SITE_CONFIG")
        print(f"  {RED}x missing domain config{RESET}")
    elif domain != data_domains:
        errors.append(f"dataDomains ({data_domains}) must equal domain ({domain})")
        print(f"  {RED}x data-domains mismatch{RESET}")
    elif not domain.endswith("eslamx.com"):
        errors.append("Production domain must be a *.eslamx.com host")
        print(f"  {RED}x non-production domain{RESET}")
    else:
        print(f"  {GREEN}+ locked to production domain{RESET}")

    print("[3] Layout wiring (BaseLayout.astro)")
    missing_wiring = [
        marker
        for marker in ("data-domains", "data-website-id", "defer", "scriptUrl")
        if marker not in layout_source
    ]
    if missing_wiring:
        errors.append(f"BaseLayout.astro missing: {', '.join(missing_wiring)}")
        print(f"  {RED}x missing {', '.join(missing_wiring)}{RESET}")
    else:
        print(f"  {GREEN}+ script tag wired{RESET}")

    print("[4] Website ID")
    if not website_id:
        errors.append("No Umami website ID configured")
        print(f"  {RED}x missing website ID{RESET}")
    elif not UUID_REGEX.match(website_id):
        errors.append(f"Umami website ID is not a valid UUID: {website_id!r}")
        print(f"  {RED}x invalid UUID{RESET}")
    else:
        print(f"  {GREEN}+ valid UUID ({website_id_source}): {website_id}{RESET}")

    print("[5] Defensive tracking calls")
    unsafe = [line.strip() for line in layout_source.splitlines() if UNSAFE_CALL.search(line)]
    if unsafe:
        errors.append("Unsafe window.umami.track() call found")
        for line in unsafe[:3]:
            print(f"  {RED}x {line}{RESET}")
    else:
        print(f"  {GREEN}+ all calls use optional chaining{RESET}")

    print("[6] Privacy disclosure")
    if "umami" in translations_source.lower() and "u.eslamx7.com" in translations_source:
        print(f"  {GREEN}+ self-hosted Umami disclosed{RESET}")
    else:
        errors.append("Privacy copy does not disclose self-hosted Umami analytics")
        print(f"  {RED}x missing disclosure{RESET}")

    print()
    if errors:
        print(f"{BOLD}{RED}FAIL: {len(errors)} misconfiguration(s).{RESET}")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"{BOLD}{GREEN}PASS: Umami integration is correct.{RESET}")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Audit the Umami analytics integration.")
    parser.add_argument("--dir", default=".", help="Project root directory.")
    args = parser.parse_args()
    sys.exit(audit(Path(args.dir).resolve()))
