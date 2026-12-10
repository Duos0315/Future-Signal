import { TECHNOLOGY_FIELDS } from "./scripts/lib/technology-catalog.mjs";
import { getLearningPath, LEARNING_LEVELS, validateLearningPaths } from "./scripts/lib/learning-paths.mjs";
import { assessFrontierReadiness, createFrontierRecord, recordEvidenceReview, recordHumanNoveltyReview, validateFrontierRecord } from "./scripts/lib/discovery-frontier.mjs";

const $ = id => document.getElementById(id);
const safeText = value => typeof value === "string" ? value.trim() : "";
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const makeId = prefix => prefix + "-" + (globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12)));

function downloadJson(filename, value) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initLearning() {
  const fieldSelect = $("learning-field");
  const levelSelect = $("learning-level");
  const lesson = $("learning-lesson");
  const overview = $("learning-path-overview");
  if (!fieldSelect || !levelSelect || !lesson || !overview) return;
  if (!validateLearningPaths()) {
    lesson.textContent = "Learning content failed validation. Please report this issue.";
    return;
  }

  for (const field of TECHNOLOGY_FIELDS) {
    const option = document.createElement("option");
    option.value = field.id;
    option.textContent = field.name;
    fieldSelect.append(option);
  }

  function render() {
    const path = getLearningPath(fieldSelect.value);
    const currentLevel = levelSelect.value;
    const item = path?.lessons.find(entry => entry.level === currentLevel);
    if (!path || !item) {
      lesson.textContent = "No learning path is available for this selection.";
      return;
    }
    overview.innerHTML = "<strong>" + escapeHtml(path.fieldName) + "</strong><p>" +
      escapeHtml(path.description) + "</p><p><b>Path:</b> " +
      LEARNING_LEVELS.map(level => level.charAt(0) + level.slice(1).toLowerCase()).join(" → ") +
      "</p><p>Complete the earlier levels first when you are new to this field.</p>";

    lesson.innerHTML = '<span class="eyebrow">' + escapeHtml(item.levelLabel.toUpperCase()) +
      ' / FIELD GUIDE</span><h3>' + escapeHtml(item.title) + '</h3><p>' +
      escapeHtml(item.focus) + '</p><p><b>Prerequisite:</b> ' + escapeHtml(item.prerequisite) +
      '</p><h4>WHAT YOU WILL LEARN</h4><ul>' + item.objectives.map(value => "<li>" + escapeHtml(value) + "</li>").join("") +
      '</ul><h4>PLAIN-LANGUAGE EXPLANATION</h4><p>' + escapeHtml(item.plainLanguage) +
      '</p><h4>WORKED EXAMPLE</h4><p>' + escapeHtml(item.workedExample) +
      '</p><h4>GUIDED ACTIVITY</h4><p>' + escapeHtml(item.guidedActivity) +
      '</p><h4>RESEARCH FRONTIER QUESTION</h4><p>' + escapeHtml(item.researchQuestion) +
      '</p><h4>YOUR PRACTICE TASK</h4><p>' + escapeHtml(item.activity) +
      '</p><section class="learning-quiz"><h4>KNOWLEDGE CHECK</h4><p>' +
      escapeHtml(item.knowledgeCheck.question) + '</p>' +
      item.knowledgeCheck.options.map((option, index) =>
        '<label><input type="radio" name="learning-answer" value="' + index + '"> ' +
        escapeHtml(option) + "</label>").join("") +
      '<button type="button" class="button primary" id="check-learning-answer">Check answer</button>' +
      '<p id="learning-feedback" class="learning-feedback" aria-live="polite">Choose one answer. Your response stays in this browser session.</p></section>';
    $("check-learning-answer").addEventListener("click", () => {
      const chosen = lesson.querySelector('input[name="learning-answer"]:checked');
      const feedback = $("learning-feedback");
      if (!chosen) {
        feedback.textContent = "Select an answer before checking.";
        return;
      }
      const correct = Number(chosen.value) === item.knowledgeCheck.correctIndex;
      feedback.textContent = (correct ? "Correct. " : "Not quite. ") + item.knowledgeCheck.explanation;
    });
  }
  fieldSelect.addEventListener("change", render);
  levelSelect.addEventListener("change", render);
  render();
}

let activeFrontierRecord = null;
let activeFrontierReadiness = null;
const FRONTIER_STORAGE_KEY = "future-signal.frontier-records.v1";
const FRONTIER_RECORD_LIMIT = 100;

function readFrontierRecords() {
  try {
    const raw = localStorage.getItem(FRONTIER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length > FRONTIER_RECORD_LIMIT) return [];
    return parsed.filter(item => item && validateFrontierRecord(item.record)).map(item => ({
      record: item.record,
      readiness: assessFrontierReadiness(item.record),
      savedAt: typeof item.savedAt === "string" ? item.savedAt : ""
    }));
  } catch {
    return [];
  }
}

function saveFrontierRecord(record, readiness) {
  const records = readFrontierRecords().filter(item => item.record.recordId !== record.recordId);
  records.unshift({ record, readiness, savedAt: new Date().toISOString() });
  localStorage.setItem(FRONTIER_STORAGE_KEY, JSON.stringify(records.slice(0, FRONTIER_RECORD_LIMIT)));
  renderFrontierHistory();
}

function renderFrontierHistory(selectedId = activeFrontierRecord?.recordId || "") {
  const select = $("frontier-record-history");
  if (!select) return;
  const records = readFrontierRecords();
  select.replaceChildren();
  if (!records.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No saved records yet";
    select.append(option);
    return;
  }
  for (const item of records) {
    const option = document.createElement("option");
    option.value = item.record.recordId;
    option.textContent = item.record.fieldId.toUpperCase() + " · " +
      item.record.question.slice(0, 76) + " · " + item.record.noveltyAssessment.status;
    select.append(option);
  }
  select.value = records.some(item => item.record.recordId === selectedId) ? selectedId : records[0].record.recordId;
}

function renderFrontierRecord() {
  const preview = $("frontier-preview");
  const panel = $("frontier-review-panel");
  if (!activeFrontierRecord) return;
  const record = activeFrontierRecord;
  const readiness = activeFrontierReadiness;
  preview.hidden = false;
  preview.innerHTML = '<span class="eyebrow">LOCAL RESEARCH RECORD · NOT A VERIFIED DISCOVERY</span><h4>' +
    escapeHtml(record.question) + '</h4><p><b>Field:</b> ' + escapeHtml(record.fieldId) +
    ' · <b>Novelty:</b> ' + escapeHtml(record.noveltyAssessment.status) +
    '</p><p><b>Search readiness:</b> ' + escapeHtml(readiness.status) +
    '</p><ul>' + (readiness.missing.length ? readiness.missing.map(item => "<li>" + escapeHtml(item) + "</li>").join("") :
      "<li>Search protocol and source references are structurally complete for human review.</li>") +
    '</ul><p>Evidence entries: ' + record.evidence.length +
    '. Source review declarations are user-supplied and are not independently authenticated.</p>';
  panel.hidden = record.evidence.length === 0 && !record.searchProtocol;
  const sourceSelect = $("frontier-evidence-source");
  sourceSelect.replaceChildren();
  for (const item of record.evidence) {
    const option = document.createElement("option");
    option.value = item.url;
    option.textContent = item.title + " · " + item.reviewStatus;
    sourceSelect.append(option);
  }
  $("frontier-review-status").textContent = "Novelty: " + record.noveltyAssessment.status +
    ". This assessment is limited to the written search scope.";
  $("frontier-status").textContent = "Record updated locally. Novelty: " + record.noveltyAssessment.status +
    "; " + readiness.status + ".";
  try {
    saveFrontierRecord(record, readiness);
  } catch {
    $("frontier-status").textContent += " Browser storage is unavailable or full; export the JSON as a backup.";
  }
}

function exportActiveFrontier() {
  if (!activeFrontierRecord) return;
  downloadJson("future-signal-frontier-" + activeFrontierRecord.fieldId + ".json", {
    record: activeFrontierRecord,
    readiness: activeFrontierReadiness,
    exportNote: "Human review declarations are not identity-authenticated. No novelty or scientific-validity guarantee is made."
  });
}

function initFrontier() {
  const create = $("create-frontier-record");
  if (!create) return;
  create.addEventListener("click", () => {
    const status = $("frontier-status");
    const preview = $("frontier-preview");
    try {
      const question = safeText($("frontier-question").value);
      const contextText = safeText($("frontier-context").value);
      const databases = safeText($("frontier-databases").value);
      const query = safeText($("frontier-query").value);
      const dateRange = safeText($("frontier-date-range").value);
      const inclusion = safeText($("frontier-inclusion").value);
      const exclusion = safeText($("frontier-exclusion").value);
      const sourceTitle = safeText($("frontier-source-title").value);
      const sourceUrl = safeText($("frontier-source-url").value);
      const additionalSourcesText = safeText($("frontier-additional-sources").value);
      if (!question) throw new Error("Enter a specific research question.");
      if (Boolean(sourceTitle) !== Boolean(sourceUrl)) throw new Error("Provide both the source title and URL, or leave both empty.");
      const evidence = [];
      const sourceLines = [
        ...(sourceTitle && sourceUrl ? [sourceTitle + " | " + sourceUrl] : []),
        ...additionalSourcesText.split("\\n").map(line => line.trim()).filter(Boolean)
      ];
      if (sourceLines.length > 100) throw new Error("A frontier record can contain at most 100 sources.");
      const seenSources = new Set();
      for (const line of sourceLines) {
        const parts = line.split("|").map(value => value.trim());
        if (parts.length !== 2 || !parts[0] || !parts[1]) {
          throw new Error("Each additional source must use: title | HTTPS URL.");
        }
        let url;
        try { url = new URL(parts[1]); } catch { throw new Error("A source URL is malformed."); }
        if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
          throw new Error("Source URLs must use HTTPS and must not contain credentials.");
        }
        if (seenSources.has(url.href)) throw new Error("Duplicate source URL: " + url.href);
        seenSources.add(url.href);
        evidence.push({ title: parts[0], url: url.href, reviewStatus: "UNREVIEWED" });
      }
      const hasProtocol = [databases, query, dateRange, inclusion, exclusion].some(Boolean);
      if (hasProtocol && [databases, query, dateRange, inclusion, exclusion].some(value => !value)) {
        throw new Error("Complete all five search protocol fields, or leave all five empty.");
      }
      if (hasProtocol && evidence.length === 0) {
        throw new Error("Attach at least one inspected source when recording a literature search.");
      }
      const searchProtocol = hasProtocol ? {
        databases, query, searchedAt: new Date().toISOString(), dateRange,
        inclusionCriteria: inclusion ? [inclusion] : [],
        exclusionCriteria: exclusion ? [exclusion] : []
      } : null;
      const record = createFrontierRecord({
        recordId: makeId("frontier"),
        fieldId: $("learning-field").value,
        question,
        context: contextText ? [contextText] : [],
        searchProtocol,
        evidence
      });
      activeFrontierRecord = record;
      activeFrontierReadiness = assessFrontierReadiness(record);
      renderFrontierRecord();
    } catch (error) {
      preview.hidden = true;
      status.textContent = error.message || "Could not create the research record.";
    }
  });

  renderFrontierHistory();
  $("export-frontier-backup").addEventListener("click", () => {
    downloadJson("future-signal-frontier-backup.json", {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      records: readFrontierRecords()
    });
  });

  $("import-frontier-backup").addEventListener("change", async event => {
    const feedback = $("frontier-status");
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw new Error("Frontier backup exceeds the 2 MB import limit.");
      const payload = JSON.parse(await file.text());
      if (!payload || payload.schemaVersion !== 1 || !Array.isArray(payload.records) ||
          payload.records.length > FRONTIER_RECORD_LIMIT) throw new Error("Unsupported or oversized frontier backup.");
      const validById = new Map();
      for (const item of payload.records) {
        if (!item || !item.record || !item.readiness ||
            !item.record.recordId || !item.record.schemaVersion ||
            !["NOT_ASSESSED", "PRIOR_WORK_FOUND", "NO_MATCH_IN_SEARCH_SCOPE", "INCONCLUSIVE", "EXPERT_REVIEW_REQUIRED"].includes(item.record.noveltyAssessment?.status) ||
            !Array.isArray(item.record.evidence)) throw new Error("Backup contains an invalid research record.");
        if (!validateFrontierRecord(item.record)) throw new Error("Backup contains a record that failed validation.");
        validById.set(item.record.recordId, {
          record: item.record,
          readiness: assessFrontierReadiness(item.record),
          savedAt: typeof item.savedAt === "string" ? item.savedAt : new Date().toISOString()
        });
      }
      const valid = [...validById.values()];
      const existing = readFrontierRecords();
      const merged = [...valid, ...existing.filter(old => !valid.some(item => item.record.recordId === old.record.recordId))].slice(0, FRONTIER_RECORD_LIMIT);
      localStorage.setItem(FRONTIER_STORAGE_KEY, JSON.stringify(merged));
      renderFrontierHistory(merged[0]?.record.recordId || "");
      if (merged[0]) {
        activeFrontierRecord = merged[0].record;
        activeFrontierReadiness = merged[0].readiness;
        renderFrontierRecord();
      }
      feedback.textContent = "Validated frontier backup imported locally. No sources or reviewer identities were authenticated.";
    } catch (error) {
      feedback.textContent = error.message || "Could not import frontier backup.";
    } finally {
      event.target.value = "";
    }
  });

  $("frontier-record-history").addEventListener("change", () => {
    const found = readFrontierRecords().find(item => item.record.recordId === $("frontier-record-history").value);
    if (!found) return;
    activeFrontierRecord = found.record;
    activeFrontierReadiness = assessFrontierReadiness(activeFrontierRecord);
    renderFrontierRecord();
  });

  $("review-frontier-evidence").addEventListener("click", () => {
    const feedback = $("frontier-review-status");
    try {
      if (!activeFrontierRecord || activeFrontierRecord.evidence.length === 0) {
        throw new Error("Attach an inspected source before recording an evidence review.");
      }
      activeFrontierRecord = recordEvidenceReview(activeFrontierRecord, {
        sourceUrl: $("frontier-evidence-source").value,
        reviewer: safeText($("frontier-reviewer").value),
        status: $("frontier-evidence-status").value,
        notes: safeText($("frontier-review-notes").value),
        replicationUrl: safeText($("frontier-replication-url").value) || null
      });
      activeFrontierReadiness = assessFrontierReadiness(activeFrontierRecord);
      renderFrontierRecord();
      feedback.textContent = "Source review declaration recorded locally. It is not identity-authenticated.";
    } catch (error) {
      feedback.textContent = error.message || "Could not record source review.";
    }
  });

  $("record-frontier-novelty").addEventListener("click", () => {
    const feedback = $("frontier-review-status");
    try {
      if (!activeFrontierRecord) throw new Error("Create a research record first.");
      if (!activeFrontierReadiness.readyForHumanReview) {
        throw new Error("Complete the search protocol and review every attached source before recording a novelty outcome.");
      }
      activeFrontierRecord = recordHumanNoveltyReview(activeFrontierRecord, {
        reviewer: safeText($("frontier-reviewer").value),
        outcome: $("frontier-novelty-outcome").value,
        scope: safeText($("frontier-novelty-scope").value),
        notes: safeText($("frontier-novelty-notes").value)
      });
      activeFrontierReadiness = assessFrontierReadiness(activeFrontierRecord);
      renderFrontierRecord();
      feedback.textContent = "Scoped human assessment recorded. It is not a universal novelty claim.";
    } catch (error) {
      feedback.textContent = error.message || "Could not record the assessment.";
    }
  });

  $("export-frontier-record").addEventListener("click", exportActiveFrontier);

}

initLearning();
initFrontier();
