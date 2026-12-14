import { validateResearchRecord } from "./research-status.mjs";

export function parseResearchSources(value) {
  if (typeof value !== "string") throw new TypeError("sources must be entered as text");
  const lines = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length > 20) throw new RangeError("A research record can contain at most 20 sources.");
  const seen = new Set();
  return lines.map((line, index) => {
    const parts = line.split("|").map(part => part.trim());
    if (parts.length < 2 || parts.length > 3) {
      throw new Error("Source line " + (index + 1) + " must contain a title, URL and optional source type.");
    }
    const [title, rawUrl, sourceType = "unspecified"] = parts;
    if (!title || title.length > 500 || !rawUrl || rawUrl.length > 2000 || sourceType.length > 100) {
      throw new Error("Source line " + (index + 1) + " contains missing or oversized fields.");
    }
    let url;
    try { url = new URL(rawUrl); } catch { throw new Error("Source line " + (index + 1) + " has an invalid URL."); }
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
      throw new Error("Source line " + (index + 1) + " must use a safe HTTPS URL without credentials.");
    }
    if (seen.has(url.href)) throw new Error("Duplicate source URL on line " + (index + 1) + ".");
    seen.add(url.href);
    return { title, url: url.href, sourceType };
  });
}

export function validateResearchBackup(payload, { maxRecords = 200 } = {}) {
  if (!Number.isInteger(maxRecords) || maxRecords < 1 || maxRecords > 1000) {
    throw new RangeError("maxRecords must be from 1 to 1000");
  }
  const records = Array.isArray(payload) ? payload : payload?.records;
  if (!Array.isArray(records)) return { valid: false, records: [], error: "Backup does not contain a records array." };
  if (records.length > maxRecords) return { valid: false, records: [], error: "Backup exceeds the " + maxRecords + " record limit." };
  if (!records.every(validateResearchRecord)) return { valid: false, records: [], error: "Backup contains an invalid research record." };
  if (new Set(records.map(record => record.recordId)).size !== records.length) return { valid: false, records: [], error: "Backup contains duplicate record IDs." };
  return { valid: true, records, error: null };
}

export function mergeResearchRecords(existing, incoming, { limit = 200 } = {}) {
  if (!Array.isArray(existing) || !Array.isArray(incoming)) throw new TypeError("Research record collections must be arrays.");
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("limit must be from 1 to 1000");
  if (![...existing, ...incoming].every(validateResearchRecord)) throw new TypeError("Only validated research records can be merged.");
  const merged = new Map(existing.map(record => [record.recordId, record]));
  for (const record of incoming) merged.set(record.recordId, record);
  return [...merged.values()].slice(-limit);
}
