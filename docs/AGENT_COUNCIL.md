# Agent Council — Roles, Handoffs and Quality Gate

## Purpose

The council turns a daily signal or user-selected research question into a structured plan that a person can inspect, challenge and improve. All four roles are deterministic JavaScript functions. They do not browse the web, call an LLM, execute experiments or verify facts.

## Specialist responsibilities

| Role | Responsibility | Structured deliverable |
|---|---|---|
| NOVA / Scout | Separate the domain, question, variables and evidence gaps; warn against unsupported novelty claims | Frontier map |
| ATLAS / Systems Architect | Organize inputs, process, outputs, dependencies and feedback loops | Systems map |
| ECHO / Skeptic | Preserve caveats, propose competing explanations and define a falsification observation | Falsification plan |
| FORGE / Builder | Define a baseline, one-variable intervention, primary metric, evidence needs and limitations | Controlled-test blueprint |

## Handoff order

1. NOVA receives the signal.
2. ATLAS receives NOVA's output.
3. ECHO receives NOVA and ATLAS outputs.
4. FORGE receives all earlier specialist outputs.

Each result records the IDs of the specialists whose handoffs it received. The council stores the text and structured deliverables in the local world report.

## Research-plan completeness gate

The gate checks eight planning elements:

- Research question defined.
- At least one input variable listed.
- Falsification test proposed.
- Baseline condition defined.
- Single-variable intervention defined.
- Primary outcome metric defined.
- Model limitations recorded.
- Evidence requirements listed.

A complete result is labelled `STRUCTURE_COMPLETE_NOT_VALIDATED`. Missing elements are labelled `NEEDS_INPUT`.

**Important:** this is a completeness check, not scientific validation. It does not authenticate sources, assess the truth of claims, validate a model, prove novelty or establish that an experiment is safe. Human review and independent evidence remain necessary.

## Boundaries

- No LLM, paid API or remote agent execution.
- No autonomous actions, file access or write-back to external systems.
- No automatic publication of imported agent results.
- A well-formed plan is not an established finding.
- Simulated outputs remain synthetic and must be labelled as such.
