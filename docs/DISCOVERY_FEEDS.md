# Public Discovery Feed Pipeline

## Purpose

The scheduled collector retrieves public RSS/Atom metadata from selected research and public-agency feeds. It creates **source-linked research leads**, not verified discoveries or validated scientific findings.

## Current feeds

- arXiv Artificial Intelligence (cs.AI) — Atom API; preprints, not necessarily peer reviewed.
- arXiv Robotics (cs.RO) — Atom API; preprints, not necessarily peer reviewed.
- arXiv Quantum Physics (quant-ph) — Atom API; preprints, not necessarily peer reviewed.
- NASA news — agency news; inspect the underlying paper or dataset.
- NIST news — agency news; inspect the underlying technical publication.

Feed URLs and allowed item hosts are declared in scripts/lib/discovery-feeds.mjs. Only HTTPS item links from the configured allow-list are accepted.

## Data contract

Published snapshot: data/discoveries.json

Each item includes a stable source-derived identifier, title, canonical URL, publication timestamp when available, short feed summary, source identity and explicit unreviewed status. The snapshot includes retrieval time and per-feed success/failure status.

## Schedule and failure behavior

GitHub Actions runs .github/workflows/discoveries.yml daily and can be started manually. The workflow:
1. checks the collector syntax,
2. retrieves feeds with bounded request timeouts,
3. retains prior entries when a feed is unavailable,
4. merges by stable item identifier and caps the snapshot,
5. commits the snapshot only when it changes.

If every feed is unavailable, the collector fails without replacing the prior snapshot. A successful HTTP response with an empty feed is not a scientific signal.

## Review requirements

- Feed summaries can be truncated, incomplete or misleading.
- Preprints are not automatically peer reviewed.
- Agency news is not a substitute for primary technical evidence.
- A title or abstract does not establish a claim.
- No feed item is automatically promoted to a daily signal or discovery.
- Human review must inspect original sources, methods, data, conflicts and limitations.

This static GitHub Pages design does not provide continuous monitoring, alert guarantees, a backend database or a real-time feed.
