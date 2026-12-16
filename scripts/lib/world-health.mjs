import { SPECIALIST_ROLES } from "./agent-council.mjs";

const count = value => Array.isArray(value) ? value.length : 0;
const nonEmpty = value => typeof value === "string" && value.trim().length > 0;
const expectedCouncilNames = new Set(SPECIALIST_ROLES.map(role => role.name));
const validDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export function isValidDailySignal(signal) {
  if (!signal || typeof signal !== "object" || Array.isArray(signal)) return false;
  const date = signal.date;
  const modifier = signal.world?.modifier;
  return validDate(date) &&
    signal.id === "FS-" + date.replaceAll("-", "") &&
    ["network", "swarm", "energy"].includes(signal.family) &&
    nonEmpty(signal.domain) && nonEmpty(signal.title) && nonEmpty(signal.hook) &&
    nonEmpty(signal.experiment) && nonEmpty(signal.question) && nonEmpty(signal.caveat) &&
    Array.isArray(signal.variables) && signal.variables.length >= 3 &&
    signal.variables.every(nonEmpty) &&
    Array.isArray(signal.lenses) && signal.lenses.length === 3 &&
    signal.lenses.every(lens => lens && typeof lens === "object" && nonEmpty(lens.role) && nonEmpty(lens.task)) &&
    signal.status === "hypothesis-prompt" &&
    signal.world?.version === 1 && signal.world?.cycle === date &&
    nonEmpty(signal.world?.biome) && nonEmpty(signal.world?.anomaly) &&
    modifier?.parameter === "pressure" && Number.isFinite(modifier?.delta) &&
    modifier.delta >= -10 && modifier.delta <= 10 &&
    nonEmpty(modifier.label) && nonEmpty(modifier.description);
}

export function getWorldHealth({ signal, state }) {
  const report = state?.agentReports?.find(item => item?.signalId === signal?.id);
  const validCouncilReport = Boolean(report && Array.isArray(report.outputs) &&
    report.outputs.length === expectedCouncilNames.size &&
    new Set(report.outputs.map(output => output?.name)).size === expectedCouncilNames.size &&
    report.outputs.every(output => output && expectedCouncilNames.has(output.name) &&
      nonEmpty(output.title) && nonEmpty(output.text)
    ));
  const blueprints = Array.isArray(state?.blueprints) ? state.blueprints : [];
  const blueprintCount = blueprints.length;
  const testedBlueprints = blueprints.filter(item => Number.isSafeInteger(item?.tests) && item.tests > 0).length;
  const simulationRecorded = (Array.isArray(state?.events) ? state.events : []).some(item =>
    typeof item?.text === "string" && item.text.startsWith("Simulation result recorded")
  );
  const missionCount = count(state?.missions);
  const evidenceCount = count(state?.evidence);
  const validSignal = isValidDailySignal(signal);

  const items = [
    { id: "daily-signal", label: "DAILY SIGNAL", state: validSignal ? "READY" : "UNAVAILABLE",
      detail: validSignal ? signal.id + " · validated daily prompt structure loaded" : "Required signal fields, date, variables, lenses or world metadata are invalid." },
    { id: "agent-council", label: "AGENT COUNCIL", state: validCouncilReport ? "COMPLETED" : "READY",
      detail: validCouncilReport ? "Four non-empty specialist outputs exist for this signal." : "Available; a complete four-role report has not been recorded for this signal." },
    { id: "mission-board", label: "MISSION BOARD", state: missionCount >= 3 ? "COMPLETED" : missionCount ? "IN PROGRESS" : "READY",
      detail: missionCount + " of 3 objectives cleared in this browser." },
    { id: "blueprint-engine", label: "BLUEPRINT ENGINE", state: blueprintCount ? "COMPLETED" : "READY",
      detail: blueprintCount + " local blueprint(s) saved." },
    { id: "simulation-engine", label: "SIMULATION ENGINE", state: testedBlueprints || simulationRecorded ? "COMPLETED" : "READY",
      detail: testedBlueprints + " blueprint stress test(s)" + (simulationRecorded ? " · a simulation result exists in local history." : " recorded; synthetic models only.") },
    { id: "evidence-ledger", label: "EVIDENCE LEDGER", state: evidenceCount ? "UNVERIFIED" : "EMPTY",
      detail: evidenceCount + " user-submitted source(s); none are verified by this status." }
  ];
  const ready = items.filter(item => ["READY", "COMPLETED", "IN PROGRESS"].includes(item.state)).length;
  return { items, summary: ready + "/" + items.length + " components available · " +
    items.filter(item => item.state === "COMPLETED").length + " completed" };
}
