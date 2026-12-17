const text = (value, max = 500) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
const safeId = value => text(value, 120) && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value);
const safeHttps = value => {
  if (!text(value, 2048)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch { return false; }
};

export function validateWorldBackup(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
      payload.product !== "FUTURE//SIGNAL" || payload.schemaVersion !== 2 ||
      !payload.world || typeof payload.world !== "object" || Array.isArray(payload.world) ||
      !Array.isArray(payload.world.blueprints) || payload.world.blueprints.length > 20 ||
      !Array.isArray(payload.world.events) || payload.world.events.length > 30 ||
      !Array.isArray(payload.world.missions) || payload.world.missions.length > 3 ||
      !Array.isArray(payload.world.evidence) || payload.world.evidence.length > 100 ||
      !Array.isArray(payload.world.agentReports) || payload.world.agentReports.length > 20 ||
      !Array.isArray(payload.world.achievements) || payload.world.achievements.length > 100 ||
      !Number.isFinite(payload.world.xp) || payload.world.xp < 0 || payload.world.xp > 1_000_000_000 ||
      !Number.isSafeInteger(payload.world.exportCount) || payload.world.exportCount < 0 ||
      !text(payload.exportedAt, 40) || !Number.isFinite(Date.parse(payload.exportedAt))) {
    return { valid: false, error: "Backup structure or collection limits are invalid." };
  }
  return { valid: true, error: null };
}

export function normalizeWorldState(raw, { today, catalog, achievementIds, missionIds }) {
  const fresh = {
    schemaVersion: 2, missionCycle: today, xp: 0, missions: [], blueprints: [],
    events: [], evidence: [], agentReports: [], achievements: [], exportCount: 0
  };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fresh;
  const blueprints = Array.isArray(raw.blueprints) ? raw.blueprints.slice(0, 20).flatMap(blueprint => {
    if (!blueprint || !safeId(blueprint.id) || !text(blueprint.name, 80) ||
        !Object.hasOwn(catalog, blueprint.type) || !Array.isArray(blueprint.components)) return [];
    const definitions = catalog[blueprint.type];
    const seen = new Set();
    const components = blueprint.components.slice(0, 12).flatMap((item, index) => {
      const legacy = typeof item === "string";
      const moduleId = legacy
        ? definitions.find(def => def.label === item)?.id
        : item && definitions.some(def => def.id === item.moduleId) ? item.moduleId : null;
      const instanceId = !legacy && item && safeId(item.instanceId) ? item.instanceId : "mod-" + index;
      if (!moduleId || seen.has(instanceId)) return [];
      seen.add(instanceId);
      return [{ instanceId, moduleId }];
    });
    if (!components.length) return [];
    const connections = Array.isArray(blueprint.connections) ? blueprint.connections.slice(0, 60).filter(link =>
      link && seen.has(link.from) && seen.has(link.to) && link.from !== link.to &&
      ["depends-on", "cross-link"].includes(link.relation)
    ) : [];
    return [{
      id: blueprint.id, name: blueprint.name.trim(), type: blueprint.type, components, connections,
      constraints: { moduleLimit: 12, resourceBudget: 24 },
      tests: Number.isSafeInteger(blueprint.tests) ? Math.min(10000, Math.max(0, blueprint.tests)) : 0,
      lastScore: Number.isFinite(blueprint.lastScore) && blueprint.lastScore >= 0 && blueprint.lastScore <= 100 ? blueprint.lastScore : null,
      lastDelta: Number.isFinite(blueprint.lastDelta) && blueprint.lastDelta >= -100 && blueprint.lastDelta <= 100 ? blueprint.lastDelta : null
    }];
  }) : [];
  const events = Array.isArray(raw.events) ? raw.events.slice(0, 30).flatMap(event =>
    event && text(event.date, 40) && text(event.text, 500) ? [{ date: event.date, text: event.text }] : []
  ) : [];
  const evidence = Array.isArray(raw.evidence) ? raw.evidence.slice(0, 100).flatMap(item =>
    item && safeId(item.id) && text(item.title, 300) && safeHttps(item.url) &&
    ["peer-reviewed", "dataset", "preprint", "technical-report", "commentary"].includes(item.type) &&
    ["supports", "challenges", "context"].includes(item.relation) &&
    safeId(item.signalId) ? [{
      id: item.id, title: item.title.trim(), url: new URL(item.url).href,
      type: item.type, relation: item.relation, signalId: item.signalId,
      signalTitle: text(item.signalTitle, 300) ? item.signalTitle : "",
      date: text(item.date, 40) ? item.date : "", verification: "unverified"
    }] : []
  ) : [];
  const agentReports = Array.isArray(raw.agentReports) ? raw.agentReports.slice(0, 20).flatMap(report => {
    if (!report || !safeId(report.signalId) || !Array.isArray(report.outputs) || report.outputs.length > 8) return [];
    const outputs = report.outputs.flatMap(output =>
      output && text(output.name, 120) && text(output.title, 120) && text(output.text, 12000)
        ? [{ ...(safeId(output.id) ? { id: output.id } : {}), name: output.name, title: output.title, text: output.text }] : []
    );
    return outputs.length ? [{
      date: text(report.date, 40) ? report.date : "",
      signalId: report.signalId,
      domain: text(report.domain, 120) ? report.domain : "",
      outputs
    }] : [];
  }) : [];
  return {
    ...fresh,
    xp: Number.isFinite(raw.xp) ? Math.min(1_000_000_000, Math.max(0, raw.xp)) : 0,
    missionCycle: today,
    missions: raw.missionCycle === today && Array.isArray(raw.missions)
      ? [...new Set(raw.missions.filter(id => missionIds.includes(id)))] : [],
    blueprints, events, evidence, agentReports,
    achievements: Array.isArray(raw.achievements)
      ? [...new Set(raw.achievements.filter(id => achievementIds.includes(id)))] : [],
    exportCount: Number.isSafeInteger(raw.exportCount) ? Math.min(1_000_000, Math.max(0, raw.exportCount)) : 0
  };
}
