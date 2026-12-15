import test from "node:test";
import assert from "node:assert/strict";
import {
  assessFrontierReadiness,
  createFrontierRecord,
  recordEvidenceReview,
  recordHumanNoveltyReview,
  validateFrontierRecord
} from "../scripts/lib/discovery-frontier.mjs";

const base = () => createFrontierRecord({
  recordId: "frontier-001",
  fieldId: "robotics",
  question: "How does sensor failure change the safe operating envelope of a low-cost mobile robot?",
  createdAt: "2026-12-05T09:00:00Z",
  context: ["A prompt from the curated Technology Atlas."]
});

const protocol = {
  databases: "IEEE Xplore; arXiv",
  query: "(mobile robot) AND (sensor failure) AND (safe operating envelope)",
  searchedAt: "2026-12-05T09:00:00Z",
  dateRange: "2015-01-01 to 2026-12-05",
  inclusionCriteria: ["Studies with mobile robot sensor failure experiments"],
  exclusionCriteria: ["Opinion pieces without methods"]
};

const evidence = [{
  title: "Example source record",
  url: "https://example.org/research",
  reviewStatus: "METHOD_REVIEWED",
  review: {
    reviewer: "Research reviewer",
    reviewedAt: "2026-12-05T09:05:00Z",
    notes: "Methods and relevance checked against the stated research question."
  }
}];

test("frontier timestamps reject impossible calendar dates and invalid clock values", () => {
  const record = base();
  assert.equal(validateFrontierRecord({ ...record, createdAt: "2026-02-30T09:00:00Z" }), false);
  assert.equal(validateFrontierRecord({ ...record, createdAt: "2026-12-15T25:00:00Z" }), false);
  assert.equal(validateFrontierRecord({ ...record, createdAt: "2026-12-15T09:00:00Z" }), true);
});

test("a new frontier record is explicitly not assessed for novelty", () => {
  const record = base();
  assert.equal(validateFrontierRecord(record), true);
  assert.equal(record.noveltyAssessment.status, "NOT_ASSESSED");
  assert.equal(assessFrontierReadiness(record).status, "LITERATURE_REVIEW_INCOMPLETE");
});

test("readiness requires a documented search protocol and reviewed source records", () => {
  const incomplete = { ...base(), searchProtocol: protocol, evidence: [{ title: evidence[0].title, url: evidence[0].url, reviewStatus: "UNREVIEWED" }] };
  const assessment = assessFrontierReadiness(incomplete);
  assert.equal(assessment.readyForHumanReview, false);
  assert.ok(assessment.missing.some(item => item.includes("methods and relevance")));

  const ready = { ...base(), searchProtocol: protocol, evidence };
  assert.equal(assessFrontierReadiness(ready).status, "READY_FOR_HUMAN_REVIEW");
});

test("invalid fields, questions, URLs and duplicate context are rejected", () => {
  const record = base();
  assert.equal(validateFrontierRecord({ ...record, fieldId: "unknown" }), false);
  assert.equal(validateFrontierRecord({ ...record, question: "short" }), false);
  assert.equal(validateFrontierRecord({ ...record, context: ["Same", "same"] }), false);
  assert.equal(validateFrontierRecord({ ...record, evidence: [{ ...evidence[0], url: "http://example.org" }] }), false);
});

test("a human review is required before any scoped literature-search outcome is recorded", () => {
  const ready = { ...base(), searchProtocol: protocol, evidence };
  const reviewed = recordHumanNoveltyReview(ready, {
    reviewer: "Research reviewer",
    reviewedAt: "2026-12-05T09:10:00Z",
    outcome: "NO_MATCH_IN_SEARCH_SCOPE",
    scope: "IEEE Xplore and arXiv, English-language results, 2015-2026.",
    notes: "No matching record was identified in the documented search scope. Expert review is still advisable."
  });
  assert.equal(validateFrontierRecord(reviewed), true);
  assert.equal(reviewed.noveltyAssessment.status, "NO_MATCH_IN_SEARCH_SCOPE");
  assert.equal(reviewed.noveltyAssessment.status === "NOVEL", false);
});

test("human review rejects unsupported outcomes and incomplete audit metadata", () => {
  const ready = { ...base(), searchProtocol: protocol, evidence };
  assert.throws(() => recordHumanNoveltyReview(ready, {
    reviewer: "R", outcome: "NOVEL", scope: "A documented search scope.", notes: "Review notes."
  }), /supported outcome/);
});

test("evidence review is auditable and only applies to an attached source", () => {
  const record = { ...base(), searchProtocol: protocol, evidence: [{
    title: "Example source record",
    url: "https://example.org/research",
    reviewStatus: "UNREVIEWED"
  }] };
  const reviewed = recordEvidenceReview(record, {
    sourceUrl: "https://example.org/research",
    reviewer: "Research reviewer",
    reviewedAt: "2026-12-05T09:05:00Z",
    status: "METHOD_REVIEWED",
    notes: "The methods section and relevance were checked."
  });
  assert.equal(validateFrontierRecord(reviewed), true);
  assert.equal(assessFrontierReadiness(reviewed).status, "READY_FOR_HUMAN_REVIEW");
  assert.throws(() => recordEvidenceReview(record, {
    sourceUrl: "https://missing.example.org/",
    reviewer: "Research reviewer",
    status: "SOURCE_CHECKED",
    notes: "This source does not belong to the record."
  }), /not attached/);
});

test("evidence review rejects unsubstantiated replication status", () => {
  const record = { ...base(), evidence: [{
    title: "Example source record",
    url: "https://example.org/research",
    reviewStatus: "UNREVIEWED"
  }] };
  assert.throws(() => recordEvidenceReview(record, {
    sourceUrl: "https://example.org/research",
    reviewer: "Research reviewer",
    status: "INDEPENDENTLY_REPLICATED",
    notes: "Replication claim without a replication record."
  }), /replication URL/);
});

test("source URLs must be unique and a basic source check is not a methods review", () => {
  const duplicate = { ...base(), evidence: [
    { title: "Source one", url: "https://example.org/paper", reviewStatus: "UNREVIEWED" },
    { title: "Duplicate URL", url: "https://example.org/paper", reviewStatus: "UNREVIEWED" }
  ] };
  assert.equal(validateFrontierRecord(duplicate), false);

  const checkedOnly = { ...base(), searchProtocol: protocol, evidence: [{
    title: "Example source record",
    url: "https://example.org/research",
    reviewStatus: "SOURCE_CHECKED",
    review: {
      reviewer: "Research reviewer",
      reviewedAt: "2026-12-05T09:05:00Z",
      notes: "The source URL and publication metadata were checked."
    }
  }] };
  assert.equal(assessFrontierReadiness(checkedOnly).readyForHumanReview, false);
  assert.throws(() => recordHumanNoveltyReview(checkedOnly, {
    reviewer: "Research reviewer",
    reviewedAt: "2026-12-05T09:10:00Z",
    outcome: "NO_MATCH_IN_SEARCH_SCOPE",
    scope: "A documented search scope across the listed databases.",
    notes: "No matching source was identified within the recorded scope."
  }), /method-review/);
});
