import { validateResearchRecord } from "./research-status.mjs";

const DEFAULT_LIMITS = Object.freeze({ archive: 12, research: 8, sourcesPerRecord: 2 });
const text = value => typeof value === "string" ? value.trim() : "";
function sourceNodeId(url, used) {
  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) hash = Math.imul(hash ^ url.charCodeAt(i), 16777619) >>> 0;
  const base = "source:" + hash.toString(36);
  let id = base, suffix = 1;
  while (used.has(id) && used.get(id) !== url) id = base + "-" + suffix++;
  used.set(id, url);
  return id;
}

/**
 * Build only explicit, typed relationships:
 * - curated conceptual field links
 * - archive signal -> its recorded domain classification
 * - user research record -> its declared field
 * - user research record -> its attached source references
 *
 * This is a navigation graph, not a causal or evidence-strength graph.
 */
export function buildDiscoveryNetwork({
  archiveItems = [],
  researchRecords = [],
  technologyFields = [],
  limits = {}
} = {}) {
  if (!Array.isArray(archiveItems) || !Array.isArray(researchRecords) || !Array.isArray(technologyFields)) {
    throw new TypeError("Graph inputs must be arrays.");
  }
  const caps = { ...DEFAULT_LIMITS, ...limits };
  for (const [key, value] of Object.entries(caps)) {
    if (!Number.isInteger(value) || value < 0 || value > 100) throw new RangeError("Invalid graph limit: " + key);
  }
  const nodes = new Map(), edges = new Map();
  const addNode = node => { if (!nodes.has(node.id)) nodes.set(node.id, node); };
  const addEdge = (from, to, type, label) => {
    if (!nodes.has(from) || !nodes.has(to) || from === to) return;
    const id = [from, to, type].join("|");
    if (!edges.has(id)) edges.set(id, { id, from, to, type, label: text(label).slice(0, 240) });
  };
  const fields = technologyFields.filter(field => field && /^[a-z0-9-]+$/.test(field.id || "")).slice(0, 100);
  const fieldIds = new Set(fields.map(field => field.id));
  for (const field of fields) {
    addNode({ id: "field:" + field.id, type: "field", label: text(field.short) || text(field.name), detail: text(field.name) });
  }
  for (const field of fields) {
    for (const link of Array.isArray(field.connections) ? field.connections : []) {
      if (!link || !fieldIds.has(link.fieldId) || link.fieldId === field.id || link.relationship !== "conceptual") continue;
      const pair = ["field:" + field.id, "field:" + link.fieldId].sort();
      addEdge(pair[0], pair[1], "CONCEPTUAL_FIELD_LINK", link.reason);
    }
  }

  const domains = new Set();
  const signals = archiveItems.slice(0, caps.archive);
  for (const item of signals) {
    const id = text(item?.id), domain = text(item?.domain) || "UNCLASSIFIED";
    if (!id || id.length > 200) continue;
    const signalId = "signal:" + id, domainKey = domain.toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 80) || "unclassified", domainId = "domain:" + domainKey;
    addNode({ id: signalId, type: "signal", label: text(item?.title) || id, detail: text(item?.date) || id });
    addNode({ id: domainId, type: "domain", label: domain.slice(0, 80), detail: "Recorded archive classification" });
    domains.add(domainId);
    addEdge(signalId, domainId, "CLASSIFIED_AS", "Recorded domain label; no scientific relationship inferred");
  }

  const usedSources = new Map();
  const records = researchRecords.filter(validateResearchRecord).slice(-caps.research);
  for (const record of records) {
    const recordId = "record:" + record.recordId;
    addNode({
      id: recordId,
      type: "research",
      label: record.statement.slice(0, 90),
      detail: record.dataStatus + " · " + record.evidenceStatus
    });
    if (fieldIds.has(record.fieldId)) addEdge(recordId, "field:" + record.fieldId, "RECORDED_IN_FIELD", "Field selected by the record author");
    for (const source of record.sources.slice(0, caps.sourcesPerRecord)) {
      let url;
      try { url = new URL(source.url); } catch { continue; }
      if (url.protocol !== "https:" || !url.hostname || url.username || url.password) continue;
      const sourceId = sourceNodeId(url.href, usedSources);
      addNode({
        id: sourceId,
        type: "source",
        label: source.title.slice(0, 70),
        detail: url.hostname + " · " + record.evidenceStatus
      });
      addEdge(recordId, sourceId, "CITES_USER_SOURCE", "User-attached reference; source contents and claim support are not independently verified");
    }
  }

  const resultNodes = [...nodes.values()], resultEdges = [...edges.values()];
  return {
    schemaVersion: 1,
    nodes: resultNodes,
    edges: resultEdges,
    summary: {
      fields: resultNodes.filter(node => node.type === "field").length,
      domains: domains.size,
      signals: resultNodes.filter(node => node.type === "signal").length,
      researchRecords: resultNodes.filter(node => node.type === "research").length,
      sources: resultNodes.filter(node => node.type === "source").length,
      conceptualLinks: resultEdges.filter(edge => edge.type === "CONCEPTUAL_FIELD_LINK").length,
      classificationLinks: resultEdges.filter(edge => edge.type === "CLASSIFIED_AS").length,
      recordFieldLinks: resultEdges.filter(edge => edge.type === "RECORDED_IN_FIELD").length,
      sourceLinks: resultEdges.filter(edge => edge.type === "CITES_USER_SOURCE").length
    }
  };
}
