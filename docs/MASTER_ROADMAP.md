# FUTURE//SIGNAL — Master Product & Engineering Roadmap

**Status:** Living plan; implementation status must be updated only when code, tests and evidence support the claim.

## North star

An open experimental platform that helps people understand complex systems, explore possible futures, test interventions and inspect the evidence and uncertainty behind every result.

FUTURE//SIGNAL is a decision-support and learning platform, not an oracle. A generated signal is a hypothesis prompt. A synthetic simulation is a teaching model. Neither is a verified discovery or a real-world forecast.

## Product pillars

1. **Research** — question formulation, experiments, datasets, evidence records and reproducible reports.
2. **Risk intelligence** — source-backed monitoring of changing indicators, with explicit freshness, coverage and uncertainty.
3. **World simulation** — connected system models, scenarios, failure propagation, recovery and interventions.
4. **Academy** — beginner, intermediate and expert explanations grounded in the same model and data.
5. **Open discovery** — public contributions, review, versioned experiments and reproducible publications.
6. **Decision support** — compare options and communicate trade-offs without automating high-stakes decisions.

## Engineering principles

- Preserve the static, low-cost GitHub Pages experience as the default deployment profile where practical. Optional AI/LLM capabilities, paid APIs and hosted services may be evaluated as future extensions, subject to explicit architecture, cost, privacy, security, reliability, licensing and safety review.
- Keep model code deterministic where possible; record seed, model version and effective parameters.
- Validate inputs at module boundaries; reject non-finite and structurally invalid values.
- Keep synthetic outputs visibly distinct from measured observations.
- Store source provenance, retrieval time, data coverage and verification state for external evidence.
- Never equate a URL with a verified source or a model score with real-world accuracy.
- Keep user-submitted evidence unverified until human review.
- Add new capabilities behind tests and preserve backwards compatibility for exported world records.
- Do not introduce credentials, private user data or secrets into the static client.
- No autonomous actuation or safety-critical recommendations.

## Delivery phases and acceptance gates

### Phase 1 — Scientific foundation

**Scope**
- Input validation and effective parameter reporting.
- Versioned experiment definitions and run metadata.
- Baseline/intervention comparison and sensitivity analysis.
- Benchmarks, edge-case tests and reproducibility checks.
- Evidence record schema and clear verification states.
- Beginner/expert interpretation and limitation disclosures.

**Exit gate**
- All supported models pass deterministic regression tests.
- Invalid input is rejected explicitly.
- Every saved run can identify its model version, seed, effective parameters and assumptions.
- No UI implies a synthetic result is an empirical forecast.

### Phase 2 — Real-world data and signal monitoring

**Implemented foundation:** a browser-side World Bank Indicators API v2 adapter and public data explorer for a curated set of World Development Indicators. It preserves source URL, retrieval timestamp, requested period, observation status and missing-value counts, with JSON/CSV export. This is a first provider integration, not a complete monitoring system.

**Scope**
- Public data adapters with source-specific contracts.
- Unit, timezone, geography and missing-data normalization.
- Retrieval timestamp, source publication timestamp and freshness policy.
- Source provenance and data licensing notes.
- Signal thresholds tested against historical data.

**Exit gate**
- Every displayed observation is traceable to a source and timestamp.
- Missing, stale or incomplete data is visible.
- Alert quality is measured with false-positive and false-negative analysis.
- No risk alert is described as a prediction without validated performance.

### Phase 3 — Connected system simulator

**Scope**
- Typed entities, links, dependencies and constraints.
- Geographic and temporal dimensions where data supports them.
- Cascading failures, targeted/random disruptions and recovery.
- Intervention comparison and parameter sensitivity.
- Domain adapters kept separate from generic simulation primitives.

**Exit gate**
- Each domain model has documented equations, calibration data, assumptions and independent validation.
- Model scope and unsupported conditions are visible.
- Experts review any real-world application before decision use.

### Phase 4 — Research and education

**Current delivery:** PR #27 adds a four-level Learning Universe across all nine curated fields and a Discovery Frontier workflow for documented searches, multiple evidence references, user-declared methods reviews and scoped human novelty assessments. These capabilities are a learning/research workflow foundation, not a credentialing system or automated literature-review service.

**Scope**
- Guided research questions and experiment templates.
- Shared beginner/intermediate/expert explanations.
- Exportable reports and reproducibility bundles.
- Learning checks and worked examples.

**Exit gate**
- A new user can reproduce a tutorial without hidden setup.
- Exports contain enough metadata to rerun the experiment.
- Educational content distinguishes analogy from domain evidence.

### Phase 5 — Open collaboration

**Scope**
- Reviewed submissions, project versions and contribution history.
- Peer review and moderation workflows.
- Public/private sharing only after privacy and backend architecture review.
- Citation and attribution support.

**Exit gate**
- Submission status and review history are auditable.
- Unreviewed content cannot appear as verified findings.
- Privacy, abuse and retention controls are documented.

### Phase 6 — AI-assisted research

**Status:** Optional future capability. The current implementation is deterministic and does not require an LLM; this is not a permanent product prohibition.

**Scope**
- Optional AI assistance for literature discovery, hypothesis drafting and experiment configuration.
- Source-grounded summaries with claim-level citations.
- Contradiction detection and human review.
- Sandboxed, permission-limited tool execution.

**Exit gate**
- AI claims are traceable to sources.
- AI-generated content is labelled.
- No model can silently publish findings or execute real-world interventions.
- Evaluation includes citation correctness, omission and hallucination audits.

## First research tracks: Pakistan to global

Start with bounded, public-data case studies:
- Karachi urban heat and rainfall exposure (only where reliable spatial data exists).
- Water availability and demand indicators.
- Electricity generation/demand and outage resilience where licensed data is available.
- Urban mobility and transport network resilience where open network data exists.

Expand to regional and global comparisons only after source coverage and methodology are documented. Do not infer city-level conditions from national averages.

## Technology and discovery completion track

**Release status:** Merged into main through PR #3 (commit 74a9f1c, 2026-11-30). Pull-request CI passed: 43 tests, 0 failures. The public-feed workflow has completed live refreshes (2026-11-30). The latest snapshot contains 100 retained source-linked leads (snapshot cap 100); the latest successful collection reports 50 combined arXiv AI/robotics/quantum leads, 3 NASA leads and 40 NIST leads. The three-source refresh succeeded after consolidating arXiv into one Atom API request. The collector requests and parses up to 50 arXiv entries per refresh; retained snapshot records are deduplicated by canonical URL and capped at 100.

- Searchable curated Technology Atlas covering AI, robotics, quantum technologies, IoT, electronics, nanotechnology, energy/climate, space and biotechnology.
- Interactive conceptual graph with explicit, explained cross-field links.
- Frontier questions with a visible warning that prompts do not establish originality or absence of prior research.
- Scheduled RSS/Atom ingestion for selected arXiv, NASA and NIST public feeds. Entries are source-linked leads and remain unreviewed.
- Sequential NOVA → ATLAS → ECHO → FORGE specialist handoffs.
- Versioned external agent task/result JSON schemas, task export and untrusted result import validation.
- Provenance-aware research-record contract separating knowledge, data and evidence states.
- Shared CSV serialization that quotes commas, quotes and embedded newlines, mitigates spreadsheet formula injection, and keeps CSV and JSON exports separate.
- Pull-request CI and main-only daily publishing workflow boundary.
- Browser-local research notebook with class-specific provenance requirements and JSON record backups.
- Unified typed Discovery Network joining conceptual field links, archive classifications, local research records and user-attached source references.
- World Bank annual-series descriptive statistics, missing-year accounting and an accessible trend line.

These are bounded static-site capabilities, not autonomous scientific discovery. They do not provide full-text literature review, semantic novelty detection, external agent execution, a persistent backend or independent verification.

## Current verified baseline

The current `main` branch includes PR #27 (Learning Universe and Discovery Frontier), PR #43 (repository-wide verification), and PR #44 (shared specialist-report integrity). PR #45 is a pending World Bank data-integrity hardening change:
- Static HTML/CSS/JavaScript frontend.
- Searchable nine-field Technology Atlas and interactive conceptual cross-field graph, with typed research-record and source links in the Discovery Network.
- Frontier research prompts, with no unsupported originality claims.
- Scheduled RSS/Atom source-lead collector for selected arXiv, NASA and NIST feeds. The checked-in snapshot retrieved 2026-11-30 05:24 UTC contains 100 retained leads; the latest run recorded 50 arXiv, 3 NASA and 40 NIST items, all marked unreviewed.
- Versioned external agent task/result exchange and provenance-aware research record contracts.
- Sequential deterministic specialist handoffs with structured role outputs and a non-validation research-plan completeness gate.
- Deterministic daily hypothesis-prompt generator and rolling archive.
- Three synthetic experiment families: network, swarm and bounded-resource/energy.
- Paired deterministic baseline/intervention comparisons and sensitivity analysis.
- Browser-local universe progress, missions, blueprints, evidence entries and eleven permanent Mission Arcade achievements.
- World Bank Indicators API v2 data explorer with CSV/JSON exports.
- Learning Universe with Beginner, Intermediate, Advanced and Expert paths across all nine fields.
- Discovery Frontier with documented search protocol, multiple source references, human-declared methods review, scoped novelty assessment and local JSON backup/restore (PR #27 candidate).
- GitHub Actions generation and regression workflow.
- GitHub Issue Forms for proposals and bug reports.
- Merged PR #44 verification: repository-wide source/JSON checks, the Node regression suite, and Chromium, Firefox and WebKit browser smoke suites passed. Chromium axe-core audits are automated regression evidence, not a complete manual accessibility audit. This is automated evidence, not a complete manual accessibility audit.

The current platform does **not** provide a permanent backend, shared identity, multiplayer state, autonomous literature review, semantic novelty detection, validated real-world forecasts or independently verified discoveries. Feed records are source-linked leads until human review; the field graph is conceptual, not an empirical citation or causal graph. The repository is public but currently has no LICENSE file, so open-source reuse rights remain pending an owner-selected license.

## Change control

Every implementation batch should:
1. Start from a repository audit and current branch head.
2. Use a feature branch.
3. Include tests and documentation.
4. Run CI and inspect the result.
5. Open a reviewable pull request.
6. Merge only after checks pass and the diff is reviewed.

A roadmap item is not complete because it is described here; it is complete only when the acceptance gate is met.
