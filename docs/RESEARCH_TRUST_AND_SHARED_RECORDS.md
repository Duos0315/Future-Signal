# Research reliability, source integrity and shared records

**Status:** workflow controls implemented; scientific validation and source authentication remain evidence-dependent and are not automatically granted.

## 1. Scientific reliability

FUTURE//SIGNAL separates software correctness from scientific validity. The runtime gate in `scripts/lib/research-trust.mjs` checks whether a model dossier documents:

- Model name, immutable version/revision and bounded intended use.
- A predefined benchmark protocol, baseline, results, units and sample size.
- Calibration method, or a justified reason calibration does not apply.
- Held-out/external evaluation, or a justified reason it does not apply.
- Uncertainty, sensitivity and failure-mode analysis.
- Reproduction inputs, software revision, seeds and instructions.
- Limitations and unsupported uses.
- Independent domain reviewer, date, outcome and public review evidence.

The strongest automated state is **READY_FOR_INDEPENDENT_REVIEW**. It is not a validated state. Only a scoped, documented expert assessment may establish validation for a stated model version, dataset, metric and intended use. A changed model or dataset requires reassessment.

## 2. Source authenticity

A user-entered HTTPS URL is only a reference. The source assessment distinguishes:
- `INVALID_REFERENCE`: unsafe or malformed URL / missing title.
- `UNVERIFIED`: incomplete source metadata or no documented human inspection.
- `HUMAN_REVIEW_RECORDED_NOT_PLATFORM_AUTHENTICATED`: publisher, canonical URL, release/version, retrieval time and a human review declaration are present.

Even the last state does **not** authenticate publisher identity, prove content integrity, confirm peer-review status or validate a claim. The static browser cannot reliably attest remote identity, redirects, signed releases or immutable content. Future automated verification requires trusted provider metadata, server-side retrieval/redirect checks, content hashes over fetched bytes and a maintained trust policy. Hashes must be computed from bytes actually retrieved by the platform; a user-entered hash is not proof.

## 3. Shared persistence using GitHub Issues

GitHub Pages has no secure write-capable database. The project therefore uses GitHub Issues as the initial shared, auditable intake ledger:
1. A contributor exports a single Research Notebook record as JSON.
2. The contributor opens the repository's **Research submission** issue form.
3. The contributor pastes the record JSON and supplies the method, source register, limitations and review details.
4. The issue is stored in the repository, receives `research-submission` and `needs-review` labels, and receives an automatic acknowledgement.
5. Maintainers review it. Accepted records can later be curated into version-controlled datasets through a reviewed pull request.

This is shared repository persistence, not a cloud database, account system, private workspace or collaborative editor. Issue creation requires a GitHub account and repository issue submissions must be enabled. The issue history is public. Never submit confidential or sensitive data. Do not put a GitHub token in the browser or Pages code.

The intake form is at `.github/ISSUE_TEMPLATE/research-submission.yml`. The community workflow applies labels and acknowledges the submission. It does not auto-publish or scientifically approve submissions.

## 4. Operational boundaries

- Browser-local notebook records remain local until a contributor explicitly submits them.
- GitHub Issues provide shared persistence for submitted records; they do not synchronize all local records automatically.
- Maintainer acceptance and curation remain human-controlled.
- GitHub issue retention is governed by repository settings and GitHub service behavior; it is not a guaranteed archival SLA.
- A GitHub Issue is not a peer-reviewed publication or permanent scientific archive.

## 5. Release gates still required

- Define model-specific benchmark datasets and acceptance thresholds.
- Obtain independent domain review for each model intended for real-world use.
- Add trusted source-provider adapters and automated publisher/canonical metadata checks.
- Establish byte-level retrieval and hash verification before claiming content integrity.
- Add issue-to-curated-record review tooling and conflict/version policy.
- If private collaborative work is needed, deploy a separately secured backend with authentication, authorization, backups, retention policy and abuse controls. GitHub Pages alone cannot provide this.
