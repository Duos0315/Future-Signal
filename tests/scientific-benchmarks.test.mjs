import test from "node:test";
import assert from "node:assert/strict";
import { runLab, compareLabs, MODEL_VERSION } from "../scripts/lib/labs.mjs";
import { readFile } from "node:fs/promises";

test("network model meets exact all-survive and all-fail internal invariants", () => {
  const intact = runLab({ family: "network", scale: 60, noise: 4, pressure: 0, trials: 12, seed: "invariant" });
  assert.equal(intact.mean, 100);
  assert.ok(intact.results.every(row => row.survivors === 60 && row.largestCluster === 60 && row.score === 100));
  const failed = runLab({ family: "network", scale: 60, noise: 4, pressure: 100, trials: 12, seed: "invariant" });
  assert.equal(failed.mean, 0);
  assert.ok(failed.results.every(row => row.survivors === 0 && row.largestCluster === 0 && row.score === 0));
});

test("swarm model reports zero exploration when every grid cell is blocked", () => {
  const result = runLab({ family: "swarm", scale: 30, noise: 5, pressure: 100, trials: 20, seed: "blocked-grid" });
  assert.equal(result.mean, 0);
  assert.ok(result.results.every(row => row.score === 0));
});

test("energy model keeps all reported state and metrics within declared bounds", () => {
  const result = runLab({ family: "energy", scale: 120, noise: 10, pressure: 80, trials: 100, seed: "energy-bounds" });
  assert.equal(result.modelVersion, MODEL_VERSION);
  assert.ok(result.results.every(row => Number.isFinite(row.score) && row.score >= 0 && row.score <= 100));
  assert.ok(result.meanSecondary >= 0 && result.meanSecondary <= 100);
  assert.ok(result.meanTertiary >= 0);
});

test("paired comparison with identical inputs is exactly zero across every trial", () => {
  const settings = { scale: 60, noise: 4, pressure: 20 };
  const result = compareLabs({ family: "network", baseline: settings, intervention: settings, trials: 50, seed: "paired-null" });
  assert.equal(result.meanDelta, 0);
  assert.ok(result.deltas.every(delta => delta === 0));
  assert.equal(result.improvedTrials, 0);
  assert.equal(result.tiedTrials, 50);
  assert.equal(result.declinedTrials, 0);
});

test("model validation manifest never implies external validation or independent review", async () => {
  const manifest = JSON.parse(await readFile("data/model-validation.json", "utf8"));
  assert.equal(manifest.overallStatus, "SCIENTIFIC_VALIDATION_NOT_ESTABLISHED");
  assert.equal(manifest.models.length, 3);
  for (const model of manifest.models) {
    assert.equal(model.version, MODEL_VERSION);
    assert.equal(model.externalBenchmarkDataset, null);
    assert.equal(model.acceptanceThresholds, null);
    assert.equal(model.independentReview.status, "NOT_PERFORMED");
  }
});
