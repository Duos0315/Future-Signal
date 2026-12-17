import test from "node:test";
import assert from "node:assert/strict";
import { assessSourceAuthenticity, evaluateScientificReliability, summarizeResearchTrust } from "../scripts/lib/research-trust.mjs";

test("a bare user-supplied URL remains unverified", () => {
  const result = assessSourceAuthenticity({ title: "Example paper", url: "https://example.org/paper", sourceType: "paper" });
  assert.equal(result.status, "UNVERIFIED");
  assert.equal(result.authentic, false);
  assert.ok(result.missing.includes("Publisher or issuing organization"));
});

test("complete-looking user-entered metadata never authenticates a source", () => {
  const result = assessSourceAuthenticity({
    title: "Dataset", url: "https://data.example.org/v1", canonicalUrl: "https://data.example.org/v1",
    publisher: "Example Institute", sourceType: "dataset", versionOrRelease: "2026.1",
    retrievedAt: "2026-12-17T00:00:00Z", reviewedBy: "Independent reviewer",
    reviewedAt: "2026-12-17T01:00:00Z", reviewNotes: "Publisher page and release identifier inspected."
  });
  assert.ok(["UNVERIFIED", "HUMAN_REVIEW_RECORDED_NOT_PLATFORM_AUTHENTICATED"].includes(result.status));
  assert.equal(result.authentic, false);
  assert.ok(result.status !== "INVALID_REFERENCE");
});

test("unsafe and credential-bearing source URLs are rejected", () => {
  for (const url of ["http://example.org", "javascript:alert(1)", "https://user:pass@example.org/x"]) {
    assert.equal(assessSourceAuthenticity({ title: "x", url }).status, "INVALID_REFERENCE");
  }
});

test("an empty scientific dossier cannot pass the reliability gate", () => {
  const result = evaluateScientificReliability({});
  assert.equal(result.status, "NOT_ESTABLISHED");
  assert.equal(result.readyForIndependentReview, false);
  assert.ok(result.missing.length >= 10);
});

test("a complete dossier is only ready for independent review, never auto-validated", () => {
  const result = evaluateScientificReliability({
    modelName: "Example model", modelVersion: "v1.2.0 / abc123",
    intendedUse: "Educational comparison only; not a forecast.",
    benchmarkProtocol: "Compare against benchmark cases A-C before looking at results.",
    benchmarkResults: "3 cases; absolute error reported in units.",
    calibrationProtocol: "No fitted parameters; calibration is not applicable and this is justified.",
    heldOutEvaluation: "Held-out dataset D; no overlap with benchmark cases.",
    uncertaintyAnalysis: "One-factor sensitivity and bootstrap interval with assumptions stated.",
    reproducibilityPackage: "Commit abc123, input fixture hashes, seeds and run command.",
    limitations: "Toy abstraction; no operational deployment.",
    independentReviewer: "Domain reviewer", independentReviewDate: "2026-12-17",
    independentReviewOutcome: "Reviewed with limitations", reviewEvidenceUrl: "https://example.org/review"
  });
  assert.equal(result.status, "READY_FOR_INDEPENDENT_REVIEW");
  assert.equal(result.readyForIndependentReview, true);
  assert.equal(Object.hasOwn(result, "validated"), false);
});

test("trust summary never reports source authenticity or model validation as established", () => {
  const summary = summarizeResearchTrust({ sources: [{ title: "x", url: "https://example.org" }], models: [{}] });
  assert.equal(summary.sourceAuthenticityEstablished, 0);
  assert.equal(summary.modelsScientificallyValidated, 0);
});
