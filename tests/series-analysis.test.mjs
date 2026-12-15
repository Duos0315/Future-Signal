import assert from "node:assert/strict";
import test from "node:test";
import { analyzeAnnualSeries } from "../scripts/lib/series-analysis.mjs";

test("annual analysis reports direction, change and coverage without forecasting", () => {
  const result = analyzeAnnualSeries([
    { year: 2020, value: 10 },
    { year: 2021, value: 12 },
    { year: 2022, value: 14 }
  ], { startYear: 2020, endYear: 2022 });
  assert.equal(result.direction, "UPWARD");
  assert.equal(result.absoluteChange, 4);
  assert.equal(result.percentChange, 40);
  assert.equal(result.slopePerYear, 2);
  assert.equal(result.coveragePercent, 100);
  assert.equal(result.minimum, 10);
  assert.equal(result.maximum, 14);
});

test("missing observations and absent calendar years remain visible", () => {
  const result = analyzeAnnualSeries([
    { year: 2019, value: 8 },
    { year: 2020, value: null },
    { year: 2022, value: 12 }
  ], { startYear: 2019, endYear: 2022 });
  assert.equal(result.validCount, 2);
  assert.equal(result.missingCount, 2);
  assert.deepEqual(result.missingYears, [2020, 2021]);
  assert.equal(result.coveragePercent, 50);
});

test("requested periods exclude observations outside the selected date range", () => {
  const result = analyzeAnnualSeries([
    { year: 2018, value: 1000 },
    { year: 2020, value: 10 },
    { year: 2021, value: 20 },
    { year: 2024, value: -500 }
  ], { startYear: 2020, endYear: 2021 });
  assert.equal(result.observationCount, 2);
  assert.equal(result.validCount, 2);
  assert.equal(result.first.year, 2020);
  assert.equal(result.last.year, 2021);
  assert.equal(result.mean, 15);
  assert.equal(result.coveragePercent, 100);
  assert.deepEqual(result.missingYears, []);
});

test("zero and negative baselines do not produce misleading percentage change", () => {
  const zero = analyzeAnnualSeries([{ year: 2020, value: 0 }, { year: 2021, value: 5 }]);
  const negative = analyzeAnnualSeries([{ year: 2020, value: -5 }, { year: 2021, value: 5 }]);
  assert.equal(zero.percentChange, null);
  assert.equal(negative.percentChange, null);
});

test("flat and insufficient series receive explicit states", () => {
  assert.equal(analyzeAnnualSeries([{ year: 2020, value: 4 }, { year: 2021, value: 4 }]).direction, "FLAT");
  assert.equal(analyzeAnnualSeries([{ year: 2020, value: null }]).direction, "INSUFFICIENT_DATA");
});

test("annual analysis rejects malformed, non-finite and duplicate observations", () => {
  assert.throws(() => analyzeAnnualSeries({}), /array/);
  assert.throws(() => analyzeAnnualSeries([{ year: 2020, value: Infinity }]), /finite/);
  assert.throws(() => analyzeAnnualSeries([{ year: 2020, value: 1 }, { year: 2020, value: 2 }]), /duplicate/);
  assert.throws(() => analyzeAnnualSeries([], { startYear: 2022, endYear: 2020 }), /must not exceed/);
});
