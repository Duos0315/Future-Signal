# FUTURE//SIGNAL — Living Universe Architecture

## Product definition

FUTURE//SIGNAL is a static, open research and learning universe. Visitors explore known technology fields, inspect curated conceptual connections, investigate frontier questions, review public research leads, run deterministic specialist roles, complete missions, build blueprints, test synthetic teaching models and preserve a local research trail.

Core loop: **Explore a field → inspect evidence → identify a gap → frame a testable question → design a model or experiment → compare outcomes → challenge the explanation → preserve results and limitations.**

## Product layers

1. **Technology Atlas:** curated fields, subtopics, research prompts, starting sources and cross-disciplinary conceptual links.
2. **Discovery Network:** typed graph connecting curated conceptual field links, archive signal-to-domain classifications, local research records and user-attached source references. Each edge states its relationship; this is a navigation graph, not a causal graph or proof of evidence quality.
3. **Daily Discoveries:** GitHub Actions collects RSS/Atom metadata from selected arXiv, NASA and NIST feeds. Records remain unreviewed research leads.
4. **Agent Council:** four deterministic roles — NOVA / Scout, ATLAS / Systems Architect, ECHO / Skeptic and FORGE / Builder — with sequential handoffs, structured specialist deliverables and a plan-completeness gate. The gate checks for a question, variables, falsification test, baseline, intervention, metric, limitations and evidence requirements; it is not scientific validation.
5. **Mission Arcade:** scan, prototype and discovery objectives, local XP and conceptual blueprints.
6. **Simulation Lab:** network, swarm and bounded-resource/energy synthetic teaching models, paired comparisons and sensitivity analysis.
7. **Evidence and archive:** signal archive, local discovery log, human-supplied evidence references, source-linked lead snapshot and exportable experiment records.
8. **Agent interchange:** versioned JSON task/result schemas for file-based exchange with external tools and agents.
9. **Research Notebook:** browser-local, schema-validated records that require provenance appropriate to observed, derived, imputed, synthetic, hypothetical or unknown data classes; multiple HTTPS sources and validated JSON backup/restore are supported.
10. **Data intelligence:** descriptive annual trend summaries, missing-year coverage, linear slope and accessible trend visualization for World Bank series.

## Implemented interfaces and modules

- index.html and styles.css — responsive static application.
- app.js — daily signal, archive, saved signals, simulations, comparisons, sensitivity analysis and exports.
- universe.js — deterministic specialist council, daily missions, persistent achievement progression, blueprints, local progression, evidence references and world backup/restore.
- scripts/lib/mission-arcade.mjs — pure achievement unlock conditions and XP reward rules.
- technology-universe.js — searchable Technology Atlas, interactive conceptual graph, source-lead display and JSON task/result interface.
- scripts/lib/discovery-network.mjs — pure typed graph builder with bounded inputs and explicit relationship semantics.
- scripts/lib/technology-catalog.mjs — field catalogue and explicit conceptual edges.
- scripts/lib/agent-council.mjs — sequential handoffs, structured role deliverables and plan-completeness checks.
- scripts/lib/research-status.mjs and schemas/research-record.v1.schema.json — provenance-aware research record contract.
- research-notebook.js — local research record creation, validation and JSON backup.
- scripts/lib/series-analysis.mjs — deterministic descriptive annual trend and missingness analysis.
- scripts/lib/discovery-feeds.mjs and scripts/fetch-discoveries.mjs — bounded RSS/Atom ingestion and snapshot generation.
- scripts/lib/agent-exchange.mjs and schemas/ — task/result contracts and validation.
- scripts/lib/csv.mjs — CSV-safe export serialization.
- scripts/lib/worldbank.mjs — World Bank Indicators API v2 adapter.
- GitHub Actions — scheduled daily signal generation, scheduled feed refresh and pull-request verification.

## GitHub Free architecture

GitHub Pages currently serves static HTML, CSS and JavaScript. GitHub Actions runs scheduled generation, public-feed refresh and tests. JSON files preserve public daily history and discovery leads. Browser modules execute simulations locally. GitHub Issues provide a human-reviewed contribution path. This deployment does not currently require a paid API, paid backend or always-on server; those are implementation choices, not permanent product restrictions. Future hosted services and external integrations must be evaluated explicitly.

## Honest boundaries

- Agents are explainable deterministic roles. They do not independently reason, browse or self-modify.
- Technology field links are curated conceptual relationships, not evidence of causal relationships or novelty.
- Frontier prompts do not prove that a topic is unexplored. Novelty requires documented literature review.
- Feed items are metadata leads. Preprints may not be peer reviewed; titles and summaries do not verify claims.
- Agent task/result JSON is a file exchange contract, not a remote API, queue, sandbox or autonomous agent runtime.
- Imported agent results remain untrusted and are not automatically published as discoveries.
- The world changes through date-seeded data and local interaction; it is not a persistent 3D physics simulation.
- XP is a local game mechanic, not scientific merit.
- Blueprints are structured concepts, not CAD models or deployable robotics.
- Simulation outputs are synthetic teaching models, not empirical findings, calibrated forecasts or safety assurances.
- Browser localStorage is device-specific, not cloud sync or multiplayer.
- Community proposals and evidence require human review.

## Data provenance and evidence classes

Observed, derived, imputed, synthetic, hypothetical and unknown records must remain distinguishable. Every future dataset adapter must preserve source identity, source URL, retrieval time, period, geography, units, missingness and licensing context. Synthetic and hypothetical data must never be merged invisibly with observed measurements.

The current evidence ledger validates HTTPS URL format only. It does not authenticate a source, inspect paper contents or verify peer-review status. A separate versioned research-record contract defines knowledge, data and evidence states; it provides a safe schema foundation but is not yet a complete source-verification service.

## Local state and compatibility

Personal progression, saved signals and user-submitted evidence are browser-local. World export/import preserves the local universe record. New data structures must be versioned, validate imports and avoid breaking existing schemaVersion 2 world exports.

## Next engineering gates

- Research notebook records are stored in browser localStorage and exported as JSON. Evidence status is user-entered; the platform does not authenticate sources or certify review.
- The Discovery Network reads those local records in the current browser only. It links records to their declared field and attached URLs; these are author-declared associations, not independently verified relationships.
- Trend analysis is descriptive and does not forecast values, fill missing observations or establish causality.

1. Add browser-level end-to-end tests for navigation, graph interactions, downloads, import validation and local storage.
2. Validate the public feed workflow on GitHub Actions and monitor feed reliability.
3. Expand source coverage with licensing, provenance and review metadata.
4. Add literature-search coverage records before any novelty claim.
5. Add domain-specific simulation models only with documented equations, calibration data and independent validation.
6. Expand mission progression and learning paths without treating XP as evidence.
7. Preserve the static, low-cost GitHub Pages experience as the default deployment profile where practical. Do not treat it as a permanent ban on optional AI/LLM providers, paid APIs or hosted services. Evaluate each proposed integration for cost, privacy, security, reliability, licensing, data provenance, user consent and a practical fallback path.
