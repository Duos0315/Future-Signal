# FUTURE//SIGNAL — Verified Feature Status

**Last reviewed:** 2027-01-01  
**Review scope:** `main` includes PR #27 (Learning Universe and Discovery Frontier), PR #43 (repository-wide source/JSON verification), and PR #44 (canonical specialist-report validation shared by achievements and World Cycle health). PR #45 (World Bank observation identity and numeric integrity checks) is merged. PR #46 (research trust gates and public shared submission intake) is merged. PR #46 (research trust gates and public shared submission intake) and PR #47 (source-feed integrity verification, public ledger display and model benchmark hardening) are merged. This document does not certify scientific validity.

## Core product feature matrix

| Product feature | Status | What exists now | Boundary / remaining work |
|---|---|---|---|
| Learning Universe | **Implemented** | Four learning levels across all nine curated fields, with plain-language explanations, objectives, worked examples, guided activities, research questions and knowledge checks. | Content breadth and subject-matter accuracy need ongoing expert review; checks are not certification. |
| Discovery Frontier | **Implemented** | Versioned frontier records, complete search protocol, multiple HTTPS sources, auditable user-declared source reviews, scoped human novelty outcomes, local storage and JSON backup/restore. | No automated literature search, identity authentication, source authenticity check, universal novelty detector or cloud collaboration. |
| Technology Universe | **Implemented** | Searchable nine-field atlas: AI, robotics, quantum, IoT, electronics, nanotechnology, energy/climate, space and biotechnology; subtopics, frontier prompts, starting sources and curated links. | Coverage is curated, not exhaustive. New domains and specialist literature reviews remain future work. |
| Mission Arcade | **Implemented** | Three daily directives (scan, prototype, discover), local XP/stages, blueprints, synthetic stress tests and eleven permanent achievements. | No multiplayer, cloud identity, seasonal competition or large campaign/level editor. |
| Simulation Lab | **Implemented — teaching scope** | Network, swarm and bounded-resource/energy models; deterministic seeds, 100-trial runs, paired baseline/intervention comparisons, one-factor sensitivity, CSV and JSON exports. | Models are synthetic teaching abstractions. They are not calibrated physical simulators, validated forecasts or safety tools. |
| Agent Collaboration | **Implemented — deterministic scope** | NOVA → ATLAS → ECHO → FORGE sequential handoffs, structured deliverables and an eight-point research-plan completeness gate. | These are deterministic JavaScript roles in the current implementation, not LLM-backed or autonomous workers. Optional AI-backed roles or external integrations may be evaluated later with explicit provenance, cost, privacy, security and human-oversight controls. The gate does not validate claims, sources or model accuracy. |
| Discovery Network | **Implemented — explicit-link scope** | Typed links between curated fields, archive classifications, browser-local research records and user-attached sources; text alternatives are provided. | Not a semantic literature graph, causal graph, citation-strength graph or novelty detector. |
| Daily Discoveries | **Implemented — source-lead and payload-integrity scope** | Scheduled RSS/Atom collection from selected arXiv, NASA and NIST feeds; final HTTPS host allow-list, XML content-type check, bounded streaming response, retrieval timestamp, exact-payload SHA-256 and unreviewed item status. | A feed payload hash proves which bytes were captured for that retrieval, not publisher identity, article authenticity, peer-review status or scientific truth. No full-text review or comprehensive literature coverage. |
| Agent Export | **Implemented — file interchange scope** | Versioned JSON task/result schemas, task export, bounded result import and structural/policy validation. | No remote API, task queue, sandbox, external execution or automatic publication. |
| Research Notebook | **Implemented — local records plus shared public submission** | Provenance-aware records, JSON backup/restore, source trust status and explicit submission to the GitHub Issue ledger. | Local records do not sync automatically; maintainers still review and curate submissions. Public issues are not private storage or a collaborative editor. |
| Public Data Explorer | **Implemented — initial provider scope** | World Bank Indicators API v2; seven curated indicators, selected country/global views, date ranges, missingness and retrieval metadata, descriptive trend statistics, chart, CSV and JSON exports. | Not a broad multi-provider observatory, real-time alert system or city-level data service. Browser E2E verifies mocked source retrieval and both export formats; live-source availability remains external. |
| CSV and JSON exports | **Implemented — browser smoke verified** | Separate CSV and JSON outputs for experiment and data workflows, with CSV quoting and formula-injection mitigation. Chromium, Firefox and WebKit smoke tests verify separate experiment CSV/JSON download filenames. | Expand coverage to World Bank exports, unusual Unicode/quotes, large datasets and browser-specific download edge cases. |
| Shared persistence | **Implemented — public shared intake ledger** | Dedicated research submission form, automatic triage/acknowledgement and a site view that reads the latest public GitHub Issues tagged `research-submission`. | This is shared public repository persistence, not a private database, automatic sync of browser-local records, authenticated researcher identity or live collaborative editing. Maintainer review/curation remains manual. |
| Static deployment and automation | **Implemented** | GitHub Pages frontend; GitHub Actions for pull-request tests, daily signal generation and scheduled public-feed refresh. | No always-on server, account system, backend database or multiplayer service. |

## Cross-cutting release status

| Area | Status | Evidence / next step |
|---|---|---|
| Software regression tests | **Implemented** | Node test suite and pull-request CI cover core models, provenance, feeds, graph relationships, exports and specialist handoffs. |
| Browser end-to-end tests | **Implemented — Chromium, Firefox and WebKit verified** | Pull-request CI passes the smoke suite in Chromium, Firefox and WebKit, including Technology Atlas, Agent Council, Mission Arcade, Learning Universe quiz, Discovery Frontier source review and backup import/export, World Bank mock-data CSV/JSON, Research Notebook, world export and mobile graph text fallback. | Edge coverage and deeper keyboard/assistive-technology journeys remain outstanding.
| Source authenticity | **Partial — feed transport and payload integrity; publisher authenticity not established** | Scheduled feed fetches require a configured HTTPS host allow-list, validate final response host and XML content type, cap response bytes, and record retrieval URL/time, content type, byte length and SHA-256 of exact feed bytes. | This authenticates neither the publisher as an organization nor individual article content/claims. Per-item publisher signatures, trusted registry checks, canonical article fetch verification and independent source review remain outstanding. User-entered notebook URLs remain unverified. |
| Scientific validation | **Not established — internal verification strengthened** | Model version 1.3.0 has explicit model definitions, metric units/ranges, intended/non-intended uses, deterministic boundary benchmarks and a machine-readable validation dossier. Regression tests cover exact boundary invariants and paired replay. | No empirical benchmark datasets, predeclared real-world acceptance thresholds, calibration, external validation or independent domain reviews exist yet. Software verification is not scientific validation. |
| Accessibility | **Partial — multi-state scan remediation in progress** | Chromium pull-request smoke runs axe-core against WCAG 2.0/2.1/2.2 A/AA tags across learning/frontier/data, agent, simulation and mobile states. The World Bank table region is focusable, labelled and visibly focused, with a browser assertion. The merged PR #47 verification (2027-01-01) passed the 133-test Node regression suite and Chromium, Firefox and WebKit smoke suites; the Chromium axe-core A/AA scan also passed without critical or serious violations. | Automated scans are not a full manual WCAG audit; manual keyboard-only, screen-reader, zoom/reflow and expert review remain outstanding. |
| Security and privacy | **Implemented for current static boundary; review ongoing** | No credentials or remote agent execution; imported results are untrusted; local notebook data stays in browser storage. Continue security review as features evolve. |
| Open-source licensing | **Owner decision required** | Repository is public, but no `LICENSE` file is present. Public visibility alone does not grant reuse rights. The owner must choose and add a license before claiming legally licensed open-source distribution. |
| Digital FTE / autonomous orchestration | **Deferred by product decision** | Not part of the current Digital Universe scope. Do not build a parallel FTE subsystem unless the owner reopens that decision. |

### World Cycle status semantics

The six World Cycle cards report component availability separately from completion. A valid daily prompt, a ready-to-run council, an empty evidence ledger and unused tools are available states; they are not completed work. The evidence ledger remains explicitly empty or unverified until a person reviews its sources. The council is completed only when one report for the active signal contains exactly one non-empty output for each registered specialist ID, name and title. Fragmented, renamed, unknown-role, partial or mismatched-signal reports do not count. This is a structural integrity check, not a scientific-quality score.

## What “complete” can honestly mean

The current static Digital Universe baseline is designed for GitHub Pages and does not require paid APIs, an always-on backend or an LLM. These are current implementation choices, not permanent product prohibitions. Public GitHub Issues provide a shared submission ledger; private collaborative persistence would require a separately secured backend.

The overall project must **not** be described as a scientifically validated discovery engine, autonomous research platform or fully complete open-source release until the remaining cross-cutting gates above are addressed. In particular, empirical validation, browser end-to-end testing and the owner-selected license are separate release decisions—not features that can be honestly marked complete by adding UI code.

## Release checklist

- [x] Main feature modules and their explicit boundaries documented.
- [x] Learning and frontier workflow merged through PR #27; browser workflows verified in Chromium, Firefox and WebKit.
- [x] Research data classes and provenance rules documented.
- [x] Synthetic-model limitations disclosed.
- [x] CSV and JSON export paths remain separate.
- [x] Pull-request regression checks pass for merged feature batches.
- [x] Chromium end-to-end smoke suite for core user journeys.
- [x] Cross-browser smoke coverage for Chromium, Firefox and WebKit.
- [x] Expanded multi-state axe-core WCAG 2.0/2.1/2.2 A/AA scan passed in the latest merged PR #44 verification; keep it as a regression gate.
- [ ] Add Edge coverage and deeper interaction journeys.
- [ ] Model-specific benchmark datasets, acceptance thresholds and external validation.
- [x] Verify public discovery-feed transport hosts, XML response type, bounded payload size and SHA-256 of the exact retrieved feed bytes.\n- [ ] Authenticate publisher identity and individual source documents with trusted registries, signed releases or equivalent independent evidence.
- [x] Provide a public shared GitHub Issue intake and a read-only site view of recent research submissions.\n- [ ] Review and curate accepted GitHub Issue submissions into version-controlled shared records.
- [ ] Complete manual accessibility review: keyboard-only operation, screen-reader semantics/announcements, zoom/reflow and expert WCAG review.
- [ ] Owner selects and adds a repository license.
