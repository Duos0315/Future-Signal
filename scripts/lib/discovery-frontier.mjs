import { TECHNOLOGY_FIELDS } from "./technology-catalog.mjs";

export const FRONTIER_SCHEMA_VERSION = "1.0.0";
export const FRONTIER_REVIEW_OUTCOMES = Object.freeze([
  "PRIOR_WORK_FOUND",
  "NO_MATCH_IN_SEARCH_SCOPE",
  "INCONCLUSIVE",
  "EXPERT_REVIEW_REQUIRED"
]);

const text = (value, min = 1, max = 4000) =>
  typeof value === "string" && value.trim().length >= min && value.length <= max;
const isoDate = value => {
  if (typeof value !== "string" ||
      !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 19) === value.slice(0, 19);
};
const safeHttps = value => {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
};
const uniqueStrings = (items, maxItems, maxLength, minItems = 0) => {
  if (!Array.isArray(items) || items.length < minItems || items.length > maxItems) return false;
  const seen = new Set();
  for (const item of items) {
    if (!text(item, 1, maxLength)) return false;
    const key = item.trim().toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
};
const validEvidence = item => {
  if (!item || typeof item !== "object" ||
      !text(item.title, 1, 300) ||
      !safeHttps(item.url) ||
      !["UNREVIEWED", "SOURCE_CHECKED", "METHOD_REVIEWED", "INDEPENDENTLY_REPLICATED"].includes(item.reviewStatus)) return false;
  if (item.reviewStatus === "UNREVIEWED") return item.review == null;
  const review = item.review;
  return Boolean(review && typeof review === "object" &&
    text(review.reviewer, 2, 160) &&
    isoDate(review.reviewedAt) &&
    text(review.notes, 10, 2000) &&
    (item.reviewStatus !== "INDEPENDENTLY_REPLICATED" || safeHttps(review.replicationUrl)));
};
export function createFrontierRecord({
  recordId,
  fieldId,
  question,
  createdAt = new Date().toISOString(),
  context = [],
  searchProtocol = null,
  evidence = [],
  humanReview = null
} = {}) {
  const record = {
    schemaVersion: FRONTIER_SCHEMA_VERSION,
    recordId,
    fieldId,
    question,
    createdAt,
    context,
    searchProtocol,
    evidence,
    noveltyAssessment: {
      status: "NOT_ASSESSED",
      note: "A frontier prompt is not evidence of novelty. Absence of a search result is not proof that no prior work exists."
    },
    humanReview
  };
  if (!validateFrontierRecord(record)) {
    throw new TypeError("Frontier record is invalid. Check its field, question, dates, evidence and review metadata.");
  }
  return record;
}

export function validateFrontierRecord(record) {
  if (!record || typeof record !== "object" ||
      record.schemaVersion !== FRONTIER_SCHEMA_VERSION ||
      !text(record.recordId, 3, 120) ||
      !/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/.test(record.recordId) ||
      !TECHNOLOGY_FIELDS.some(field => field.id === record.fieldId) ||
      !text(record.question, 12, 2000) ||
      !isoDate(record.createdAt) ||
      !uniqueStrings(record.context, 20, 1000) ||
      !Array.isArray(record.evidence) || record.evidence.length > 100 ||
      !record.evidence.every(validEvidence) ||
      new Set(record.evidence.map(item => item.url)).size !== record.evidence.length ||
      !record.noveltyAssessment ||
      record.noveltyAssessment.status !== "NOT_ASSESSED" &&
        !["PRIOR_WORK_FOUND", "NO_MATCH_IN_SEARCH_SCOPE", "INCONCLUSIVE", "EXPERT_REVIEW_REQUIRED"].includes(record.noveltyAssessment.status) ||
      !text(record.noveltyAssessment.note, 10, 1000)) return false;

  if (record.searchProtocol !== null) {
    const protocol = record.searchProtocol;
    if (!protocol || typeof protocol !== "object" ||
        !text(protocol.databases, 2, 500) ||
        !text(protocol.query, 3, 2000) ||
        !isoDate(protocol.searchedAt) ||
        !text(protocol.dateRange, 2, 200) ||
        !uniqueStrings(protocol.inclusionCriteria, 20, 500, 1) ||
        !uniqueStrings(protocol.exclusionCriteria, 20, 500, 1)) return false;
  }

  if (record.humanReview !== null) {
    const review = record.humanReview;
    if (!review || typeof review !== "object" ||
        !text(review.reviewer, 2, 160) ||
        !isoDate(review.reviewedAt) ||
        !FRONTIER_REVIEW_OUTCOMES.includes(review.outcome) ||
        !text(review.scope, 10, 2000) ||
        !text(review.notes, 10, 4000)) return false;
    if (record.noveltyAssessment.status !== review.outcome) return false;
  } else if (record.noveltyAssessment.status !== "NOT_ASSESSED") {
    return false;
  }
  return true;
}

export function assessFrontierReadiness(record) {
  if (!validateFrontierRecord(record)) {
    return {
      status: "INVALID_RECORD",
      readyForHumanReview: false,
      missing: ["Record failed structural validation."],
      note: "Structural validity is not scientific validity."
    };
  }
  const missing = [];
  const protocol = record.searchProtocol;
  if (!protocol) {
    missing.push("Document at least one literature or source database.");
    missing.push("Record the exact search query and search date.");
    missing.push("Define the search date range.");
    missing.push("Record inclusion and exclusion criteria.");
  }
  if (record.evidence.length === 0) {
    missing.push("Attach source records inspected during the search.");
  }
  if (record.evidence.some(item => !["METHOD_REVIEWED", "INDEPENDENTLY_REPLICATED"].includes(item.reviewStatus))) {
    missing.push("Review the methods and relevance of every attached source.");
  }
  const ready = missing.length === 0;
  return {
    status: ready ? "READY_FOR_HUMAN_REVIEW" : "LITERATURE_REVIEW_INCOMPLETE",
    readyForHumanReview: ready,
    missing,
    note: "Readiness means the search process is documented for human review. It does not establish novelty, correctness, completeness or peer-review quality."
  };
}

export function recordEvidenceReview(record, {
  sourceUrl,
  reviewer,
  reviewedAt = new Date().toISOString(),
  status,
  notes,
  replicationUrl = null
} = {}) {
  if (!validateFrontierRecord(record)) throw new TypeError("A valid frontier record is required.");
  if (!safeHttps(sourceUrl) || !text(reviewer, 2, 160) || !isoDate(reviewedAt) ||
      !["SOURCE_CHECKED", "METHOD_REVIEWED", "INDEPENDENTLY_REPLICATED"].includes(status) ||
      !text(notes, 10, 2000) ||
      (status === "INDEPENDENTLY_REPLICATED" && !safeHttps(replicationUrl))) {
    throw new TypeError("Evidence review requires a valid source, reviewer, date, supported status, notes and replication URL when applicable.");
  }
  let found = false;
  const evidence = record.evidence.map(item => {
    if (item.url !== sourceUrl) return item;
    found = true;
    return {
      ...item,
      reviewStatus: status,
      review: { reviewer, reviewedAt, notes, ...(replicationUrl ? { replicationUrl } : {}) }
    };
  });
  if (!found) throw new TypeError("The reviewed source is not attached to this record.");
  const reviewed = { ...record, evidence };
  if (!validateFrontierRecord(reviewed)) throw new TypeError("Evidence review failed record validation.");
  return reviewed;
}

export function recordHumanNoveltyReview(record, {
  reviewer,
  reviewedAt = new Date().toISOString(),
  outcome,
  scope,
  notes
} = {}) {
  if (!validateFrontierRecord(record)) throw new TypeError("A valid frontier record is required.");
  if (!assessFrontierReadiness(record).readyForHumanReview) {
    throw new TypeError("Complete the documented search protocol and method-review every attached source before recording a novelty outcome.");
  }
  if (!FRONTIER_REVIEW_OUTCOMES.includes(outcome) ||
      !text(reviewer, 2, 160) ||
      !isoDate(reviewedAt) ||
      !text(scope, 10, 2000) ||
      !text(notes, 10, 4000)) {
    throw new TypeError("A bounded reviewer, review date, supported outcome, search scope and notes are required.");
  }
  const reviewed = {
    ...record,
    noveltyAssessment: {
      status: outcome,
      note: "Human assessment applies only to the documented search scope. It is not an automatic or universal novelty claim."
    },
    humanReview: { reviewer, reviewedAt, outcome, scope, notes }
  };
  if (!validateFrontierRecord(reviewed)) throw new TypeError("Human review metadata failed validation.");
  return reviewed;
}
