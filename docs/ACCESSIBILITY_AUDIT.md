# FUTURE//SIGNAL Accessibility Verification

## Current automated coverage

The pull-request browser suite runs axe-core in Chromium against the following WCAG tag sets:

- WCAG 2.0 Level A and AA
- WCAG 2.1 Level A and AA
- WCAG 2.2 Level AA

The browser journey covers the Learning Universe, Discovery Frontier, World Bank data explorer, Agent Council, simulation results and the mobile text alternative for the technology graph. Automated checks are a useful regression gate, not proof of full WCAG conformance.

The earlier PR #27 CI run (2026-12-05) reported zero axe-core violations in the single audited interactive state. The expanded multi-state run on 2026-12-10 exposed a serious keyboard-access issue on the horizontally scrollable World Bank table at mobile width. The table region has keyboard focus, a region label and a visible focus indicator, and the browser test asserts that it receives focus. The merged PR #44 verification run passed the full Chromium, Firefox and WebKit smoke matrix, including the Chromium axe-core audits. Continue treating automated scans as a regression gate, not a substitute for manual review.

## Manual release checklist

- [ ] Complete all primary journeys using keyboard only, without a pointer.
- [ ] Verify visible focus, logical focus order, skip/navigation behaviour and focus restoration after menus/dialog-like controls.
- [ ] Test headings, landmarks, form labels, error feedback and live-region announcements with at least one desktop screen reader.
- [ ] Test browser zoom and text resizing through 200% and reflow at narrow viewport widths.
- [ ] Check contrast, focus indicators, hover/focus equivalence and reduced-motion preferences.
- [ ] Review dynamic content and all interactive states, not only the initial page.
- [ ] Obtain an expert WCAG review before making a conformance claim.

## Reproduce the automated check

The pull-request workflow installs the pinned Playwright and axe-core packages and runs `scripts/browser-smoke.mjs` in Chromium, Firefox and WebKit. Chromium performs the axe-core audits; all three browsers run the end-to-end journeys.

No claim of complete WCAG conformance should be made until the manual checklist has been completed and recorded.
