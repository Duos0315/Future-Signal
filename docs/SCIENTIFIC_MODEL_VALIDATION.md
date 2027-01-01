# Scientific validation dossier — current teaching models

**Review date:** 2027-01-01  
**Overall result:** `SCIENTIFIC_VALIDATION_NOT_ESTABLISHED`  
**Scope:** the three deterministic teaching models currently implemented in `scripts/lib/labs.mjs` version `1.2.0`.

This dossier establishes reproducible internal software checks and makes the scientific limits explicit. It does not claim that any model is empirically accurate, calibrated, predictive or suitable for real-world decisions.

## Current model definitions

### 1. Network resilience

- **Mechanism:** ring-lattice graph; each node connects to a fixed number of neighbours on either side. Nodes are independently retained or removed according to the configured failure rate.
- **Primary metric:** largest surviving connected component divided by the original node count, in percent.
- **Secondary metrics:** node survival rate, conditional connectivity among surviving nodes, and largest component size.
- **Internal invariants:** zero failures yields a connected full network; 100% failures yields zero survivors; identical seed and settings reproduce every trial.
- **Not suitable for:** real telecommunications, transport, power or other infrastructure risk and safety assessments.

### 2. Swarm exploration

- **Mechanism:** agents move sequentially on a 24×24 grid for 90 steps. Obstacles are seeded pseudo-randomly. Agents prefer unvisited neighbouring cells according to the configured exploration bias.
- **Primary metric:** visited unblocked cells divided by all unblocked cells, in percent.
- **Internal invariants:** a completely blocked grid has zero reachable area and zero exploration score; identical seed and settings reproduce every trial.
- **Not suitable for:** physical robot navigation, collision avoidance, fleet safety or real deployment.

### 3. Energy and resource resilience

- **Mechanism:** normalized storage, synthetic generation and synthetic demand are updated for 120 steps. Storage is bounded by the configured model capacity.
- **Primary metric:** percentage of steps where the model serves at least 99.9% of that step's demand.
- **Secondary metrics:** average stored reserve as a percentage of capacity and unmet demand in normalized model units.
- **Internal invariants:** storage remains within capacity; service score remains between zero and 100%; identical seed and settings reproduce every trial.
- **Not suitable for:** battery sizing, electrical-grid planning, generation forecasting or safety decisions.

## Statistical reporting

The current interval is an approximate normal interval computed as mean ± 1.96 × sample standard error. It describes variability across seeded simulation trials under the model's own assumptions. It is not a real-world confidence interval unless an appropriate stochastic sampling model and target population are established. The interval is not clipped to the metric range, and this should be considered when interpreting results near a boundary.

Paired baseline/intervention comparisons use the same seed for each trial index and report the distribution of paired score differences. A positive average difference is not by itself proof of statistical significance or real-world causation.

## What is verified in software

The automated test suite checks deterministic replay, supported parameter bounds, edge cases, metric ranges, paired comparisons, uncertainty arithmetic, and the model's declared boundary conditions. These tests detect regressions in implementation. They do not validate the scientific assumptions.

## Evidence still required before scientific validation

For each model version, an independent domain team must:
1. Define a target real-world use case and measurable acceptance criteria before evaluating results.
2. Select a representative, lawfully usable reference dataset or independently computed benchmark with known provenance.
3. Compare the model against a suitable baseline and established methods using predeclared metrics, units, sample sizes and error tolerances.
4. Evaluate calibration and held-out data where the model makes empirical claims.
5. Quantify uncertainty, sensitivity, bias, failure modes and out-of-domain behaviour.
6. Publish reproducible inputs, software revision, benchmark code and results.
7. Record independent reviewer identity/qualification, date, scope, outcome, conflicts and evidence URL.

No external benchmark dataset, acceptance threshold or independent review has been supplied for the current models. The machine-readable status in `data/model-validation.json` deliberately records these as null or `NOT_PERFORMED`. It must not be changed to validated by a code-only or self-review action.

## Safety and public language

Use phrases such as “the synthetic model produced this result under the stated assumptions.” Do not say “the system is resilient,” “the swarm is safe,” or “the energy model predicts performance” based only on these simulations. Never use them as the sole basis for medical, emergency, engineering, infrastructure, financial, legal or public-policy decisions.
