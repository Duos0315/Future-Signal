import { TECHNOLOGY_FIELDS } from "./scripts/lib/technology-catalog.mjs";
import { getLearningPath, LEARNING_LEVELS, validateLearningPaths } from "./scripts/lib/learning-paths.mjs";
import { assessFrontierReadiness, createFrontierRecord } from "./scripts/lib/discovery-frontier.mjs";

const $ = id => document.getElementById(id);
const safeText = value => typeof value === "string" ? value.trim() : "";
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const makeId = prefix => prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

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
      if (!question) throw new Error("Enter a specific research question.");
      if (Boolean(sourceTitle) !== Boolean(sourceUrl)) throw new Error("Provide both the source title and URL, or leave both empty.");
      let evidence = [];
      if (sourceTitle && sourceUrl) {
        const url = new URL(sourceUrl);
        if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
          throw new Error("Source URLs must use HTTPS and must not contain credentials.");
        }
        evidence = [{ title: sourceTitle, url: url.href, reviewStatus: "UNREVIEWED" }];
      }
      const hasProtocol = [databases, query, dateRange, inclusion, exclusion].some(Boolean);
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
      const readiness = assessFrontierReadiness(record);
      preview.hidden = false;
      preview.innerHTML = '<span class="eyebrow">LOCAL RESEARCH RECORD · NOT A VERIFIED DISCOVERY</span><h4>' +
        escapeHtml(record.question) + '</h4><p><b>Field:</b> ' + escapeHtml(record.fieldId) +
        ' · <b>Novelty:</b> NOT ASSESSED</p><p><b>Readiness:</b> ' + escapeHtml(readiness.status) +
        '</p><ul>' + (readiness.missing.length ? readiness.missing.map(item => "<li>" + escapeHtml(item) + "</li>").join("") :
          "<li>Search protocol and source references are structurally complete for human review.</li>") +
        '</ul><p>Export this JSON and preserve it with your research notes. The record is not automatically saved or published.</p>';
      const exportButton = document.createElement("button");
      exportButton.type = "button";
      exportButton.className = "button ghost";
      exportButton.textContent = "Export research record JSON";
      exportButton.addEventListener("click", () => downloadJson("future-signal-frontier-" + record.fieldId + ".json", {
        record, readiness, exportNote: "Human review is required. This file does not claim novelty or verify the attached sources."
      }));
      preview.append(exportButton);
      status.textContent = "Record created locally. Novelty remains NOT ASSESSED; " + readiness.status + ".";
    } catch (error) {
      preview.hidden = true;
      status.textContent = error.message || "Could not create the research record.";
    }
  });
}

initLearning();
initFrontier();
