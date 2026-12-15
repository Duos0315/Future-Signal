const finite = value => typeof value === "number" && Number.isFinite(value);

export function analyzeAnnualSeries(observations, requestedPeriod = {}) {
  if (!Array.isArray(observations)) throw new TypeError("observations must be an array");
  const years = new Set();
  const rows = observations.map(row => {
    if (!row || !Number.isInteger(row.year) || row.year < 1 || row.year > 9999) {
      throw new TypeError("every observation needs a valid integer year");
    }
    if (years.has(row.year)) throw new RangeError("duplicate observation year: " + row.year);
    years.add(row.year);
    if (row.value !== null && !finite(row.value)) throw new TypeError("observation values must be finite numbers or null");
    return { year: row.year, value: row.value };
  }).sort((a, b) => a.year - b.year);

  const startYear = requestedPeriod.startYear ?? rows[0]?.year ?? null;
  const endYear = requestedPeriod.endYear ?? rows.at(-1)?.year ?? null;
  if (startYear !== null && (!Number.isInteger(startYear) || startYear < 1 || startYear > 9999)) {
    throw new RangeError("requested startYear is invalid");
  }
  if (endYear !== null && (!Number.isInteger(endYear) || endYear < 1 || endYear > 9999)) {
    throw new RangeError("requested endYear is invalid");
  }
  if (startYear !== null && endYear !== null && startYear > endYear) {
    throw new RangeError("requested startYear must not exceed endYear");
  }

  const periodRows = rows.filter(row =>
    (startYear === null || row.year >= startYear) &&
    (endYear === null || row.year <= endYear)
  );
  const periodYears = new Set(periodRows.map(row => row.year));
  const valid = periodRows.filter(row => row.value !== null);
  const missingRows = periodRows.filter(row => row.value === null).map(row => row.year);
  const missingCalendarYears = [];
  if (startYear !== null && endYear !== null && endYear - startYear <= 1000) {
    for (let year = startYear; year <= endYear; year += 1) {
      if (!periodYears.has(year)) missingCalendarYears.push(year);
    }
  }
  const expected = startYear !== null && endYear !== null ? endYear - startYear + 1 : periodRows.length;
  const missingCount = missingRows.length + missingCalendarYears.length;
  const values = valid.map(row => row.value);
  const mean = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const sortedValues = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sortedValues.length / 2);
  const median = sortedValues.length
    ? (sortedValues.length % 2 ? sortedValues[middle] : (sortedValues[middle - 1] + sortedValues[middle]) / 2)
    : null;
  const first = valid[0] ?? null;
  const last = valid.at(-1) ?? null;
  const absoluteChange = first && last ? last.value - first.value : null;
  const percentChange = first && last && first.value > 0
    ? (absoluteChange / first.value) * 100
    : null;

  let slopePerYear = null;
  if (valid.length >= 2) {
    const xMean = valid.reduce((sum, row) => sum + row.year, 0) / valid.length;
    const yMean = mean;
    const numerator = valid.reduce((sum, row) => sum + (row.year - xMean) * (row.value - yMean), 0);
    const denominator = valid.reduce((sum, row) => sum + (row.year - xMean) ** 2, 0);
    slopePerYear = denominator ? numerator / denominator : null;
  }
  const scale = values.length ? Math.max(1, ...values.map(Math.abs)) : 1;
  const direction = slopePerYear === null
    ? "INSUFFICIENT_DATA"
    : slopePerYear > scale * 1e-10
      ? "UPWARD"
      : slopePerYear < -scale * 1e-10
        ? "DOWNWARD"
        : "FLAT";

  return {
    observationCount: periodRows.length,
    validCount: valid.length,
    missingCount,
    missingYears: [...missingRows, ...missingCalendarYears].sort((a, b) => a - b),
    coveragePercent: expected > 0 ? (valid.length / expected) * 100 : null,
    first,
    last,
    absoluteChange,
    percentChange,
    mean,
    median,
    minimum: values.length ? Math.min(...values) : null,
    maximum: values.length ? Math.max(...values) : null,
    slopePerYear,
    direction,
    requestedPeriod: { startYear, endYear }
  };
}
