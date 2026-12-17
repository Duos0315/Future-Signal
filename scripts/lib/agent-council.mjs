const clean = (value, fallback = "Not specified") => typeof value === "string" && value.trim() ? value.trim() : fallback;
const list = value => Array.isArray(value) ? value.map(x => clean(x, "")).filter(Boolean).slice(0, 20) : [];

export const SPECIALIST_ROLES = [
  {
    id: "scout", name: "NOVA / SCOUT", title: "HORIZON SCANNER",
    prompt: signal => "RESEARCH INTAKE: " + clean(signal.domain, "unknown domain") + ". Frontier question: " + clean(signal.question, clean(signal.title, "Define a research question")) + ". Unknowns to map: " + list(signal.variables).join(", ") + ". Separate established context from unanswered questions; list what primary evidence is still needed.",
    fallback: "Map the unknown boundary."
  },
  {
    id: "systems", name: "ATLAS / SYSTEMS", title: "SYSTEMS ARCHITECT",
    prompt: (signal, prior) => "SYSTEM MAP: inputs " + list(signal.variables).join(", ") + ". Proposed process: " + clean(signal.experiment, "Define an observable output") + ". NOVA handoff: " + (prior[0]?.text || "No scout context") + ". Convert the frontier question into components, dependencies, feedback loops and measurable outputs.",
    fallback: "Map inputs, outputs and dependencies."
  },
  {
    id: "skeptic", name: "ECHO / SKEPTIC", title: "COUNTER-HYPOTHESIS",
    prompt: (signal, prior) => "INDEPENDENT CHALLENGE: " + clean(signal.caveat, "Evidence is not yet established") + ". Review previous handoffs: " + prior.map(x => x.name + ": " + x.text).join(" | ") + ". Identify unsupported assumptions, competing explanations and one observation that would falsify the leading explanation.",
    fallback: "Write a falsification test."
  },
  {
    id: "builder", name: "FORGE / BUILDER", title: "PROTOTYPE DESIGNER",
    prompt: (signal, prior) => "EXPERIMENT DESIGN: " + clean(signal.experiment, clean(signal.title, "Define an experiment")) + ". Inputs to measure: " + list(signal.variables).join(", ") + ". Council handoffs: " + prior.map(x => x.name + ": " + x.text).join(" | ") + ". Propose a bounded test with a baseline, one changed factor, outcome metric, required evidence and explicit model limitations.",
    fallback: "Turn one variable into a controlled test."
  }
];

export function isCompleteCouncilReport(report, expectedSignalId = null) {
  if (!report || typeof report !== "object" ||
      typeof report.signalId !== "string" || !report.signalId.trim() ||
      (expectedSignalId !== null && report.signalId !== expectedSignalId) ||
      !Array.isArray(report.outputs) || report.outputs.length !== SPECIALIST_ROLES.length) return false;

  const outputs = new Map();
  for (const output of report.outputs) {
    if (!output || typeof output !== "object" ||
        typeof output.id !== "string" || outputs.has(output.id)) return false;
    outputs.set(output.id, output);
  }

  return SPECIALIST_ROLES.every(role => {
    const output = outputs.get(role.id);
    return Boolean(output &&
      output.name === role.name &&
      output.title === role.title &&
      typeof output.text === "string" && output.text.trim());
  });
}

function buildDeliverable(roleId, signal, prior) {
  const variables = list(signal.variables);
  const question = clean(signal.question, clean(signal.title, "Define a research question"));
  const domain = clean(signal.domain, "Unclassified domain");
  const experiment = clean(signal.experiment, "Define a bounded experiment");
  const caveat = clean(signal.caveat, "Evidence and model limits require review");
  const handoffFrom = prior.map(item => item.id);
  if (roleId === "scout") return {
    kind: "FRONTIER_MAP", title: "Known context and open questions", handoffFrom,
    points: [
      "Domain: " + domain,
      "Research question: " + question,
      "Variables needing operational definitions: " + (variables.join(", ") || "None supplied; define before testing"),
      "Evidence needed: primary literature, source methods, dataset coverage and a documented baseline",
      "Novelty warning: a frontier prompt does not prove that nobody has studied the topic"
    ]
  };
  if (roleId === "systems") return {
    kind: "SYSTEMS_MAP", title: "Components, dependencies and outputs", handoffFrom,
    points: [
      "Inputs: " + (variables.join(", ") || "Define measurable inputs"),
      "Process: " + experiment,
      "Outputs: define at least one observable outcome before running the test",
      "Dependencies: record which inputs constrain each other and what assumptions connect them",
      "Feedback: identify any output that can change a later input"
    ]
  };
  if (roleId === "skeptic") return {
    kind: "FALSIFICATION_PLAN", title: "Alternative explanations and falsification", handoffFrom,
    falsificationTest: "The leading explanation is weakened if the predicted outcome is absent under the predeclared baseline and measurement protocol.",
    points: [
      "Caveat to preserve: " + caveat,
      "Alternative explanation: measurement error, missing coverage or instrument bias",
      "Alternative explanation: confounding conditions or selection effects",
      "Falsification test: " + "The leading explanation is weakened if the predicted outcome is absent under the predeclared baseline and measurement protocol."
    ]
  };
  if (roleId === "builder") return {
    kind: "CONTROLLED_TEST", title: "Bounded experiment blueprint", handoffFrom,
    baseline: "Measure the selected outcome under the reference condition before changing any input.",
    intervention: "Change one declared variable while holding other conditions constant.",
    primaryMetric: variables.length ? "Predefine a measurable outcome linked to: " + variables[0] : "Define one measurable primary outcome before execution.",
    limitations: [caveat, "A synthetic model result is not a real-world finding or forecast."],
    requiredEvidence: ["Primary source or dataset with coverage and retrieval date", "Measurement method, units and baseline definition", "Alternative explanations and a result that would weaken the hypothesis"],
    points: [
      "Baseline: measure the outcome under the reference condition",
      "Intervention: change one variable and hold other conditions constant",
      "Primary metric: " + (variables.length ? "predefine an outcome linked to " + variables[0] : "define one measurable outcome"),
      "Required evidence: source provenance, method, units and coverage",
      "Limitations: " + caveat
    ]
  };
  return { kind: "GENERAL_HANDOFF", title: "Specialist notes", handoffFrom, points: [question] };
}

export function runSpecialistCouncil(signal, roles = SPECIALIST_ROLES) {
  if (!signal || typeof signal !== "object" || !Array.isArray(roles) || roles.length === 0) {
    throw new TypeError("A signal and specialist role list are required");
  }
  if (roles.length > 8) throw new TypeError("Only one to eight specialist roles are supported");
  const outputs = [], seen = new Set();
  for (const role of roles) {
    if (!role || typeof role.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(role.id) || seen.has(role.id) || typeof role.name !== "string" || role.name.length > 120 || typeof role.title !== "string" || role.title.length > 120 || typeof role.prompt !== "function") {
      throw new TypeError("Every specialist needs a unique id, name, title and prompt function");
    }
    seen.add(role.id);
    const prior = outputs.map(item => ({ id: item.id, name: item.name, text: item.text }));
    const text = role.prompt(signal, prior);
    if (typeof text !== "string" || !text.trim() || text.length > 12000) throw new TypeError("Specialist output must be non-empty bounded text");
    outputs.push({
      id: role.id, name: role.name, title: role.title, text,
      handoffFrom: prior.map(item => item.id),
      deliverable: buildDeliverable(role.id, signal, prior)
    });
  }
  return outputs;
}

export function evaluateCouncilCompleteness(signal, outputs) {
  const roles = Array.isArray(outputs) ? outputs : [];
  const variables = list(signal?.variables);
  const skeptic = roles.find(item => item.id === "skeptic")?.deliverable;
  const builder = roles.find(item => item.id === "builder")?.deliverable;
  const checks = [
    { id: "question", label: "Research question defined", passed: Boolean(clean(signal?.question, clean(signal?.title, ""))) },
    { id: "variables", label: "At least one input variable listed", passed: variables.length > 0 },
    { id: "falsification", label: "Falsification test proposed", passed: Boolean(skeptic?.falsificationTest) },
    { id: "baseline", label: "Baseline condition defined", passed: Boolean(builder?.baseline) },
    { id: "intervention", label: "Single-variable intervention defined", passed: Boolean(builder?.intervention) },
    { id: "metric", label: "Primary outcome metric defined", passed: Boolean(builder?.primaryMetric && variables.length > 0) },
    { id: "limitations", label: "Model limitations recorded", passed: Boolean(builder?.limitations?.length) },
    { id: "evidence", label: "Evidence requirements listed", passed: Boolean(builder?.requiredEvidence?.length) }
  ];
  const complete = checks.every(check => check.passed);
  return {
    status: complete ? "STRUCTURE_COMPLETE_NOT_VALIDATED" : "NEEDS_INPUT",
    passed: checks.filter(check => check.passed).length,
    total: checks.length,
    checks,
    note: "This checks whether a research plan has basic structure. It does not validate sources, methods, model accuracy or scientific claims."
  };
}
