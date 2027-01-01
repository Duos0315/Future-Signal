# FUTURE//SIGNAL

**A free, public, browser-based technology universe for exploring research frontiers, testing ideas and understanding possible futures.**

FUTURE//SIGNAL is a static digital research and learning ecosystem designed for GitHub Pages and GitHub Free. It combines a curated technology atlas, deterministic specialist roles, interactive missions, reproducible teaching simulations, source-linked public research leads, an evidence-aware discovery workflow and open JSON exchange formats.

## What you can explore

- **Technology Universe:** searchable fields covering AI, robotics, quantum technologies, IoT, electronics, nanotechnology, energy and climate, space, and biotechnology. Each field includes subtopics, frontier questions, trusted starting points and curated conceptual links to adjacent fields.
- **Discovery Network:** a typed research graph connecting curated technology fields, explicit archive classifications, browser-local research records and user-attached sources. Every edge has a named relationship type; no causal or evidence-strength link is inferred.
- **Learning Universe:** structured Beginner, Intermediate, Advanced and Expert learning paths across all nine fields, with plain-language explanations, worked examples, guided activities, research questions and knowledge checks. These checks are educational feedback, not certification.
- **Discovery Frontier:** create research records with an explicit literature-search protocol, multiple source references, auditable human source-review declarations and a scoped novelty assessment. New records start as `NOT_ASSESSED`; no automated novelty detector or source authentication is claimed. Records are stored locally and can be exported/imported as JSON.
- **Mission Arcade:** daily scan, prototype and discovery missions, local XP progression, eleven permanent achievements, named system blueprints and stress tests.
- **Simulation Lab:** three deterministic browser-side teaching models — network resilience, swarm exploration and bounded-resource/energy resilience. Runs use seeded trials and support baseline comparisons, one-factor sensitivity analysis, CSV export, JSON reproducibility records and shareable setup URLs.
- **Agent Collaboration:** four deterministic specialist roles — NOVA / Scout, ATLAS / Systems Architect, ECHO / Skeptic and FORGE / Builder — with structured frontier maps, system maps, falsification plans and controlled-test blueprints. A completeness gate checks research-plan structure, never scientific validity. The current implementation is rule-based; optional AI-backed capabilities may be evaluated separately with explicit provenance, human oversight and safeguards.
- **Daily Discoveries:** scheduled collection of source-linked RSS/Atom research leads from selected arXiv, NASA and NIST feeds. The collector checks the final HTTPS host against a source-specific allow-list, enforces XML content types and response-size limits, and stores a SHA-256 digest of the exact retrieved feed bytes. This proves the integrity of the captured feed payload for that retrieval, not publisher identity or the truth of an article; feed items remain unreviewed leads.
- **Agent Export:** versioned JSON task and result schemas. Export a research task for an external agent, import a result for structural checks and human review. This is not a remote execution API or agent runtime.
- **Research provenance contract:** separate knowledge states (established, known unknown, unmapped, potential unexplored, anomaly), data states (observed, derived, imputed, synthetic, hypothetical, unknown) and evidence review states.
- **Public Data Explorer:** retrieve selected World Development Indicators through the official World Bank API v2 with source URL, retrieval time, observation coverage, missing values, descriptive trend statistics, an accessible annual chart, CSV and JSON export.
- **Research Notebook and Community Ledger:** create locally stored, provenance-aware records and export/restore validated JSON backups. Contributors can submit records to a public GitHub Issue ledger; the site displays recent submissions from that shared ledger. Local records do not silently upload, and public issues are not private storage or scientific approval.
- **Archive and evidence trail:** daily signal history, saved signals, local discovery log, user-submitted evidence references, world-record backup/restore and GitHub Issue Forms for community proposals.

## The research loop

**Explore a field → inspect known evidence → identify a knowledge gap → frame a testable question → design a model or experiment → compare outcomes → challenge the explanation → preserve the evidence and limitations.**

The system supports known fields and research-frontier exploration. A frontier question is not automatically novel or undiscovered. A documented literature review is required before making a novelty claim.

## Scientific integrity

FUTURE//SIGNAL distinguishes:
- **Observed:** a measurement or record retrieved from a named source.
- **Derived:** a value calculated from identified observations.
- **Imputed:** a statistical estimate for missing information.
- **Synthetic:** computer-generated teaching or test data.
- **Hypothetical:** an assumed scenario.
- **Unknown:** insufficient evidence to make a reliable claim.

Daily signal prompts are generated by deterministic templates; they do not independently discover scientific facts or perform literature review. Public feed items are source-linked leads, not verified discoveries. A URL is not proof of source quality, and an arXiv preprint is not automatically peer reviewed.

The three simulation families are simplified synthetic teaching models. They are not validated forecasts, physical engineering simulators, CAD systems, safety cases or evidence of real-world performance. Real-world applications require measured parameters, domain expertise, calibration, independent validation and safety review.

## Architecture and constraints

- Static HTML, CSS and JavaScript frontend hosted by GitHub Pages.
- GitHub Actions for scheduled signal generation, source-feed refresh and regression tests.
- FUTURE//SIGNAL has an extensible integration architecture: AI/LLM providers, public or commercial APIs, hosted services and local deterministic capabilities can be evaluated and integrated as the product evolves. Each integration must pass architecture, cost, privacy, security, reliability, licensing and human-oversight review. GitHub Pages remains a supported low-cost deployment profile, not a product-wide limitation.
- Research simulations run locally in the visitor's browser.
- Personal progression, saved signals and notebook records remain browser-local unless a contributor explicitly submits a record to the public GitHub Issue ledger. The issue ledger is shared public intake, not automatic notebook sync, private cloud storage or multiplayer state.
- External agent exchange is file-based JSON. No external agent is called automatically and imported results are not auto-published.
- No credentials or private user data are required in the static client.

The World Bank explorer and public discovery collector require internet access and depend on external source availability. Scheduled GitHub Actions may be delayed or unavailable under platform limits.

## Daily workflows

- **Generate daily signal:** scheduled for 00:17 UTC (05:17 Pakistan Standard Time), with manual workflow dispatch.
- **Refresh public discovery leads:** scheduled daily at 06:17 UTC, with manual workflow dispatch.
- **Verify pull requests:** JavaScript syntax checks and Node.js regression tests run for pull requests targeting `main`; a Playwright end-to-end matrix also exercises the core journeys in Chromium, Firefox and WebKit.

The discovery collector retains prior records when an individual feed is unavailable. If every configured feed fails, it exits without replacing the existing snapshot. Each successful feed snapshot includes its retrieval URL, final allow-listed host, response content type, byte length, retrieval time and SHA-256 payload digest; this is transport/payload provenance, not publisher authentication.

## Run locally

Requirements: Node.js 20 or newer.

Serve the repository root with any static server:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

Run tests and generate a deterministic daily signal:

```bash
npm run check
npm test
npm run generate
```

Refresh source-linked discovery leads:

```bash
npm run fetch:discoveries
```

## Project map

- `index.html`, `styles.css` — responsive application interface (accessibility improvements and manual assistive-technology review are ongoing)
- `app.js`, `universe.js`, `data-explorer.js`, `technology-universe.js`, `research-notebook.js`, `research-community.js` — signals, simulations, universe, trend explorer, technology atlas, local notebook and public shared research ledger
- `scripts/lib/mission-arcade.mjs` — permanent achievement rules and XP rewards
- `scripts/lib/technology-catalog.mjs` — technology field catalogue and conceptual graph
- `scripts/lib/agent-council.mjs` — sequential specialist handoffs, structured deliverables and a non-validation plan completeness gate
- `scripts/lib/agent-exchange.mjs` — task/result validation contracts
- `scripts/lib/research-status.mjs`, `scripts/lib/research-notebook.mjs`, `scripts/lib/series-analysis.mjs` and `schemas/research-record.v1.schema.json` — research provenance, validated multi-source notebook backups, annual trend analysis and knowledge/data/evidence states
- `scripts/lib/discovery-frontier.mjs`, `scripts/lib/learning-paths.mjs`, `learning-frontier.js` — frontier research records, human review gates, local backup/restore and structured learning content
- `scripts/lib/discovery-feeds.mjs`, `scripts/lib/source-verification.mjs`, `scripts/fetch-discoveries.mjs` — allow-listed RSS/Atom ingestion, bounded payload retrieval and SHA-256 feed integrity records
- `scripts/lib/csv.mjs` — CSV-safe export serialization
- `scripts/lib/worldbank.mjs` — World Bank Indicators API v2 adapter
- `scripts/lib/network.mjs`, `scripts/lib/labs.mjs`, `data/model-validation.json` — versioned deterministic teaching models and explicit model-validation evidence status
- `data/daily.json`, `data/archive/index.json` — daily signal and rolling history
- `data/discoveries.json` — source-linked, unreviewed discovery leads
- `schemas/` — versioned external agent task/result JSON schemas
- `scripts/check-project.mjs` — repository-wide JavaScript syntax and JSON parsing checks (`npm run check`)
- `tests/` — zero-dependency Node.js regression tests
- `scripts/browser-smoke.mjs` — Chromium/Firefox/WebKit end-to-end smoke suite including mocked World Bank CSV/JSON exports, plus a Chromium axe-core WCAG A/AA gate blocking critical/serious violations (run in pull-request CI)
- `scripts/lib/discovery-network.mjs` — typed graph builder for explicit field, archive, research-record and source relationships
- `docs/LEARNING_UNIVERSE.md`, `docs/DISCOVERY_FRONTIER.md` — learning levels, research protocol and review boundaries
- `docs/ACCESSIBILITY_AUDIT.md` — automated accessibility coverage and manual WCAG release checklist
- `docs/TECHNOLOGY_UNIVERSE.md` — technology atlas and graph semantics
- `docs/DISCOVERY_FEEDS.md` — source ingestion and review policy
- `docs/AGENT_EXCHANGE.md` — external agent interchange contract
- `docs/AGENT_COUNCIL.md` — specialist responsibilities, sequential handoffs and plan-completeness gate
- `docs/RESEARCH_PROTOCOL.md`, `docs/NETWORK_MODEL.md`, `docs/SCIENTIFIC_MODEL_VALIDATION.md`, `docs/RESEARCH_TRUST_AND_SHARED_RECORDS.md` — evidence, model-specific validation requirements, source integrity and public shared-record boundaries
- `docs/MASTER_ROADMAP.md`, `docs/UNIVERSE_ARCHITECTURE.md` — product and system design
- `docs/FEATURE_STATUS.md` — verified implementation matrix, known limitations and release acceptance gates

## Implementation status

See [`docs/FEATURE_STATUS.md`](docs/FEATURE_STATUS.md) for the verified feature matrix, browser-test coverage, scientific-validation boundaries and remaining release gates. Automated browser smoke tests cover Chromium, Firefox and WebKit; this does not mean the application has passed a complete WCAG audit or manual screen-reader testing.

## Contribute

Use the repository's **Propose a signal** issue form for a testable question, hypothesis, method, variables, references and limitations. Use **Report a bug** for reproducible issues. Community proposals require human review before they can be considered for inclusion.

## License and attribution

The repository currently has no project license file. It is publicly viewable, but do not assume the source code is licensed for reuse or redistribution until the owner selects and adds a license. Third-party datasets, publications and feeds retain their own terms. Source links do not imply endorsement.
