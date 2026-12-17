const hasText = value => typeof value === "string" && value.trim().length > 0;
const safeHttps = value => {
  if (!hasText(value) || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
};
const isoUtc = value => typeof value === "string" &&
  /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/.test(value) &&
  Number.isFinite(Date.parse(value));

/**
 * Assess source metadata completeness without claiming that a URL or publisher
 * has been authenticated. Browser-only clients cannot reliably attest remote
 * publisher identity, redirects, content integrity or editorial provenance.
 */
export function assessSourceAuthenticity(source) {
  if (!source || typeof source !== "object" || Array.isArray(source) ||
      !hasText(source.title) || !safeHttps(source.url)) {
    return {
      status: "INVALID_REFERENCE",
      authentic: false,
      missing: ["A title and credential-free HTTPS URL are required."],
      note: "An invalid reference cannot be assessed."
    };
  }

  const missing = [];
  if (!hasText(source.publisher)) missing.push("Publisher or issuing organization");
  if (!safeHttps(source.canonicalUrl)) missing.push("Canonical HTTPS URL");
  if (!isoUtc(source.retrievedAt)) missing.push("UTC retrieval timestamp");
  if (!hasText(source.versionOrRelease)) missing.push("Dataset version, release or publication identifier");
  if (!hasText(source.sourceType)) missing.push("Source type");
  if (!hasText(source.reviewedBy) || !isoUtc(source.reviewedAt) || !hasText(source.reviewNotes)) {
    missing.push("Named human source review, date and review notes");
  }

  const humanReviewRecorded = missing.length === 0;
  return {
    status: humanReviewRecorded ? "HUMAN_REVIEW_RECORDED_NOT_PLATFORM_AUTHENTICATED" : "UNVERIFIED",
    authentic: false,
    humanReviewRecorded,
    missing,
    note: "Metadata completeness and a user-entered review do not authenticate publisher identity, prove that content is unchanged, or validate the source's claims. Independent checks remain necessary."
  };
}

/**
 * A conservative readiness gate for a scientific model dossier. It never
 * returns a 'validated' state: validation is a scoped expert decision backed
 * by evidence, not a boolean that software can award.
 */
export function evaluateScientificReliability(dossier) {
  const missing = [];
  if (!dossier || typeof dossier !== "object" || Array.isArray(dossier)) {
    return {
      status: "NOT_ESTABLISHED",
      readyForIndependentReview: false,
      missing: ["A model validation dossier is required."],
      note: "Software checks are not empirical validation."
    };
  }
  if (!hasText(dossier.modelName)) missing.push("Model name");
  if (!hasText(dossier.modelVersion)) missing.push("Immutable model version or commit");
  if (!hasText(dossier.intendedUse)) missing.push("Bounded intended use and non-use");
  if (!hasText(dossier.benchmarkProtocol)) missing.push("Predefined benchmark protocol and baseline");
  if (!hasText(dossier.benchmarkResults)) missing.push("Benchmark results with units and sample size");
  if (!hasText(dossier.calibrationProtocol)) missing.push("Calibration method or a justified statement that calibration is not applicable");
  if (!hasText(dossier.heldOutEvaluation)) missing.push("Held-out or external evaluation, or a justified explanation why it is not applicable");
  if (!hasText(dossier.uncertaintyAnalysis)) missing.push("Uncertainty, sensitivity and failure-mode analysis");
  if (!hasText(dossier.reproducibilityPackage)) missing.push("Reproduction instructions, inputs, software revision and seeds");
  if (!hasText(dossier.limitations)) missing.push("Known limitations and unsupported uses");
  if (!hasText(dossier.independentReviewer) || !hasText(dossier.independentReviewDate) ||
      !hasText(dossier.independentReviewOutcome)) {
    missing.push("Independent domain reviewer, date and outcome");
  }
  if (!safeHttps(dossier.reviewEvidenceUrl)) missing.push("Publicly accessible review or benchmark evidence URL");
  return {
    status: missing.length === 0 ? "READY_FOR_INDEPENDENT_REVIEW" : "NOT_ESTABLISHED",
    readyForIndependentReview: missing.length === 0,
    missing,
    note: "READY_FOR_INDEPENDENT_REVIEW means the dossier is documented for an independent assessment. It does not mean the model is validated, safe, accurate or suitable for deployment."
  };
}

export function summarizeResearchTrust({ sources = [], models = [] } = {}) {
  const sourceAssessments = sources.map(assessSourceAuthenticity);
  const modelAssessments = models.map(evaluateScientificReliability);
  return {
    sourceCount: sourceAssessments.length,
    sourceMetadataComplete: sourceAssessments.filter(item => item.humanReviewRecorded).length,
    sourceAuthenticityEstablished: 0,
    modelCount: modelAssessments.length,
    modelsReadyForIndependentReview: modelAssessments.filter(item => item.readyForIndependentReview).length,
    modelsScientificallyValidated: 0,
    note: "This summary reports workflow completeness only. It does not certify sources or scientific validity."
  };
}
