# Discovery Frontier

## Purpose and boundary

The Discovery Frontier turns a research question into a structured, auditable record. It does not search scholarly databases automatically, prove that a question is new, authenticate reviewer identity, authenticate source contents, or establish scientific validity.

Every new record begins with novelty status `NOT_ASSESSED`. A curated frontier prompt is a question to investigate—not a claim that no prior work exists.

## Required search protocol

When a literature search is recorded, the user must supply all of the following:

- Databases or search sources.
- Exact search query.
- Search timestamp.
- Date range.
- At least one inclusion criterion.
- At least one exclusion criterion.
- At least one inspected source reference.

A record can attach multiple unique HTTPS source URLs. URL validation rejects non-HTTPS links and embedded credentials. It does not fetch or authenticate a source.

## Evidence review states

- `UNREVIEWED` — source attached, not yet reviewed.
- `SOURCE_CHECKED` — source metadata/availability declaration recorded; not enough to mark a literature review ready.
- `METHOD_REVIEWED` — a reviewer declaration says the source methods and relevance were inspected.
- `INDEPENDENTLY_REPLICATED` — a reviewer declaration includes a separate HTTPS replication reference.

Each review declaration records a reviewer label, timestamp and notes. These are user-entered declarations; the application does not verify identity, independence, source quality or whether a replication was performed.

A record becomes `READY_FOR_HUMAN_REVIEW` only when its search protocol is complete, at least one source is attached, and every attached source has reached `METHOD_REVIEWED` or `INDEPENDENTLY_REPLICATED`.

## Scoped novelty outcomes

Only after readiness is reached can a human assessment be recorded:

- `PRIOR_WORK_FOUND`
- `NO_MATCH_IN_SEARCH_SCOPE`
- `INCONCLUSIVE`
- `EXPERT_REVIEW_REQUIRED`

`NO_MATCH_IN_SEARCH_SCOPE` means only that the reviewer did not identify a match within the stated databases, query, date range and criteria. It is not a universal novelty claim.

## Storage and interchange

- Records are stored in browser-local storage on the current device.
- The current interface retains up to 100 records.
- JSON backup import is size-bounded and validates every record before replacing/merging stored data.
- Exported backups can be used to transfer records between devices.
- There is no cloud sync, shared editing, reviewer authentication, remote publication or automatic literature search.

## Implementation

- Record contract and review gates: `scripts/lib/discovery-frontier.mjs`
- Browser workflow: `learning-frontier.js`
- Regression tests: `tests/discovery-frontier.test.mjs`
- Browser journeys: `scripts/browser-smoke.mjs`
