const count = value => Array.isArray(value) ? value.length : 0;

export function getWorldHealth({ signal, state }) {
  const outputs = state?.agentReports?.find(report => report.signalId === signal?.id);
  const blueprintCount = count(state?.blueprints);
  const testedBlueprints = (state?.blueprints || []).filter(item => Number(item.tests) > 0).length;
  const simulationRecorded = (state?.events || []).some(item =>
    typeof item.text === "string" && item.text.startsWith("Simulation result recorded")
  );
  const missionCount = count(state?.missions);
  const evidenceCount = count(state?.evidence);
  const validSignal = Boolean(
    signal?.id && signal?.date && signal?.world?.cycle === signal.date &&
    signal?.title && signal?.experiment && signal?.question &&
    signal?.status === "hypothesis-prompt"
  );

  const items = [
    { id: "daily-signal", label: "DAILY SIGNAL", state: validSignal ? "READY" : "UNAVAILABLE",
      detail: validSignal ? signal.id + " · hypothesis prompt loaded" : "Required signal fields are missing or inconsistent." },
    { id: "agent-council", label: "AGENT COUNCIL", state: outputs ? "COMPLETED" : "READY",
      detail: outputs ? "Four-role report exists for this signal." : "Available; run the council to create a report." },
    { id: "mission-board", label: "MISSION BOARD", state: missionCount >= 3 ? "COMPLETED" : missionCount ? "IN PROGRESS" : "READY",
      detail: missionCount + " of 3 objectives cleared in this browser." },
    { id: "blueprint-engine", label: "BLUEPRINT ENGINE", state: blueprintCount ? "COMPLETED" : "READY",
      detail: blueprintCount + " local blueprint(s) saved." },
    { id: "simulation-engine", label: "SIMULATION ENGINE", state: testedBlueprints || simulationRecorded ? "COMPLETED" : "READY",
      detail: testedBlueprints + " blueprint stress test(s)" + (simulationRecorded ? " · a signal simulation is recorded." : " recorded; synthetic models only.") },
    { id: "evidence-ledger", label: "EVIDENCE LEDGER", state: evidenceCount ? "UNVERIFIED" : "EMPTY",
      detail: evidenceCount + " user-submitted source(s); none are verified by this status." }
  ];
  const ready = items.filter(item => ["READY", "COMPLETED", "IN PROGRESS"].includes(item.state)).length;
  return { items, summary: ready + "/" + items.length + " components available · " +
    items.filter(item => item.state === "COMPLETED").length + " completed" };
}
