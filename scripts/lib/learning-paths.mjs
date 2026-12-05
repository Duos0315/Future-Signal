import { TECHNOLOGY_FIELDS } from "./technology-catalog.mjs";

export const LEARNING_LEVELS = Object.freeze(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]);
const lessonDesign = {
  ai: {
    examples: [
      "A spam filter sorts messages using patterns learned from labelled examples.",
      "Compare a simple classifier with a majority-class baseline on the same held-out data.",
      "Measure how class imbalance changes precision, recall and calibration.",
      "Design an evaluation protocol that tests distribution shift, subgroup performance and uncertainty."
    ],
    activities: [
      "Label ten example messages and explain which clues influenced each label.",
      "Create a confusion matrix and calculate precision and recall.",
      "Run an ablation that removes one feature group and compare held-out performance.",
      "Write a model card with data provenance, benchmark limits, failure analysis and monitoring criteria."
    ],
    checks: [
      ["Why should a model be compared with a simple baseline?", ["To establish whether complexity adds value", "Because baselines always win", "To avoid testing"], 0],
      ["What does recall measure?", ["The fraction of actual positives identified", "The number of model parameters", "The cost of training"], 0],
      ["Why keep a held-out test set?", ["To estimate performance on data not used for fitting or tuning", "To increase training accuracy", "To remove uncertainty"], 0],
      ["What is distribution shift?", ["A change in the data-generating conditions between evaluation and use", "A faster GPU", "A different chart colour"], 0]
    ]
  },
  robotics: {
    examples: [
      "A line-following robot uses sensors to estimate whether it is left or right of a marked path.",
      "A mobile robot combines wheel odometry and distance sensing to estimate movement.",
      "Compare navigation error under sensor noise, delay and temporary sensor loss.",
      "Define a safety envelope, uncertainty budget and fault-injection test before deployment."
    ],
    activities: [
      "Draw a robot loop: sense, estimate, decide, act and observe again.",
      "Record how sensor readings change when the robot turns or encounters an obstacle.",
      "Inject missing or noisy measurements into a simulated navigation test and compare failure modes.",
      "Specify measurable safety constraints, fault recovery behaviour and an independent validation plan."
    ],
    checks: [
      ["What is a sensor used for?", ["To measure something about the robot or environment", "To guarantee perfect navigation", "To replace testing"], 0],
      ["Why combine multiple sensors?", ["Different sensors can compensate for some weaknesses", "It removes all error", "It eliminates calibration"], 0],
      ["What is sensor fusion?", ["Combining information from multiple sensors", "Increasing motor voltage", "Removing measurements"], 0],
      ["What should happen when a safety-critical sensor becomes unreliable?", ["Enter a defined safe state and report uncertainty", "Pretend the reading is correct", "Increase speed"], 0]
    ]
  },
  quantum: {
    examples: [
      "A classical bit is 0 or 1; a qubit is described by a quantum state and measurement probabilities.",
      "A quantum circuit applies gates and then measures a distribution of outcomes.",
      "Estimate how gate errors and readout noise affect a small circuit's output distribution.",
      "Compare a proposed quantum workload with the strongest practical classical baseline and include overhead."
    ],
    activities: [
      "Represent a bit string and distinguish it from a probability distribution over outcomes.",
      "Draw a short circuit and predict how a measurement basis changes the observed outcomes.",
      "Repeat a noisy circuit experiment with fixed and varied noise parameters.",
      "Write a resource estimate covering qubits, gates, depth, error correction and classical comparison."
    ],
    checks: [
      ["What is a qubit?", ["A quantum information unit described by a quantum state", "A faster classical byte", "A guaranteed random number"], 0],
      ["What does measurement produce?", ["An outcome sampled according to the state and measurement", "Every possible answer at once", "A perfect computation"], 0],
      ["Why repeat quantum measurements?", ["To estimate outcome probabilities", "To remove all noise", "To avoid statistics"], 0],
      ["What supports a credible quantum-advantage claim?", ["A fair comparison with strong classical methods and realistic resource accounting", "A circuit diagram alone", "A single favourable run"], 0]
    ]
  },
  iot: {
    examples: [
      "A temperature sensor sends readings to a gateway that records time and device identity.",
      "A device may buffer measurements while a network connection is unavailable.",
      "Evaluate message loss, latency, clock drift and device authentication in a sensor network.",
      "Define threat models, update lifecycle, data minimisation and reliability targets for deployment."
    ],
    activities: [
      "Sketch a sensor-to-gateway-to-dashboard data path.",
      "Record a small series with timestamps and identify missing or delayed readings.",
      "Simulate intermittent connectivity and compare buffering strategies.",
      "Create an IoT threat model covering identity, updates, data access and physical exposure."
    ],
    checks: [
      ["What is an IoT device?", ["A physical device that senses or acts and exchanges data", "Only a website", "A database with no sensors"], 0],
      ["Why are timestamps important?", ["They help order observations and analyse delay", "They prove data accuracy", "They replace device identity"], 0],
      ["What does edge computing do?", ["Processes some data near the device or gateway", "Always sends all data to a distant server", "Removes the need for security"], 0],
      ["Why plan device updates?", ["To manage vulnerabilities and long-term device maintenance", "To increase sensor range automatically", "To avoid authentication"], 0]
    ]
  },
  electronics: {
    examples: [
      "A resistor limits current in a simple LED circuit.",
      "A voltage divider converts an input voltage into a predictable lower voltage.",
      "Measure sensor error and thermal drift across a defined operating range.",
      "Prepare a tolerance, power, thermal and measurement uncertainty budget for a circuit."
    ],
    activities: [
      "Identify a power source, load and current-limiting component in a simple circuit diagram.",
      "Calculate a voltage divider output for chosen resistor values.",
      "Compare measured and nominal values and estimate component tolerance effects.",
      "Document worst-case power dissipation, thermal conditions, protection and test coverage."
    ],
    checks: [
      ["What does a resistor do?", ["Opposes current flow and creates a voltage drop", "Stores source code", "Creates energy"], 0],
      ["What is Ohm's law?", ["V = I × R", "P = V + I", "R = V × P"], 0],
      ["Why use a datasheet?", ["To check specified operating limits and characteristics", "To guarantee any circuit works", "To replace measurements"], 0],
      ["What is a worst-case design check?", ["Evaluate component and operating extremes against limits", "Use only typical values", "Ignore temperature"], 0]
    ]
  },
  nanotech: {
    examples: [
      "A nanometre is one billionth of a metre; nanoscale structures can behave differently from bulk material.",
      "Particle size distribution can matter more than a single average size.",
      "Compare characterization methods and quantify batch-to-batch variability.",
      "Plan reproducibility, exposure, lifecycle and measurement controls before proposing an application."
    ],
    activities: [
      "Convert between metres, micrometres and nanometres.",
      "Compare two size distributions that have the same mean but different spreads.",
      "Choose characterization methods for morphology, composition and surface properties.",
      "Prepare a materials risk and reproducibility checklist including handling and disposal."
    ],
    checks: [
      ["How many nanometres are in one metre?", ["One billion", "One thousand", "One million"], 0],
      ["Why can nanoscale materials behave differently?", ["Surface and size-dependent effects can become important", "Gravity disappears", "All materials become magnetic"], 0],
      ["Why report a size distribution?", ["A mean alone can hide variability", "It makes the sample larger", "It proves safety"], 0],
      ["What is needed before claiming an application is safe?", ["Exposure, lifecycle and appropriate toxicology evidence", "A product name", "A single image"], 0]
    ]
  },
  energy: {
    examples: [
      "A battery stores energy and supplies it later; power describes the rate of energy transfer.",
      "A household load profile changes over the day and affects grid demand.",
      "Compare storage duration, demand variability and reserve margins in a bounded model.",
      "Assess a grid intervention across scenarios, uncertainty, operational constraints and lifecycle impacts."
    ],
    activities: [
      "Sort examples into energy (kWh) and power (kW).",
      "Draw a simple daily demand curve and identify peak periods.",
      "Change one storage or demand parameter and compare model outputs.",
      "Write a scenario analysis that includes efficiency, degradation, costs and uncertainty."
    ],
    checks: [
      ["What is the difference between power and energy?", ["Power is a rate; energy is accumulated amount", "They are identical", "Energy is measured only in volts"], 0],
      ["What is a peak load?", ["The highest demand over a defined interval", "The average annual price", "Battery voltage"], 0],
      ["Why does storage duration matter?", ["It determines how long stored energy can support demand", "It removes conversion losses", "It fixes weather"], 0],
      ["What should a grid scenario include?", ["Demand, generation, network constraints, uncertainty and operating rules", "Only one average number", "No baseline"], 0]
    ]
  },
  space: {
    examples: [
      "A telescope collects light and instruments convert it into measurements.",
      "A satellite orbit determines when and where it can observe Earth.",
      "Track uncertainty through calibration, sensor noise and data processing.",
      "Plan an observation or mission with requirements, constraints, risk and independent verification."
    ],
    activities: [
      "Distinguish an observation, an interpretation and a hypothesis in a space-science report.",
      "Sketch how orbital period affects revisit time.",
      "Compare an instrument measurement before and after a calibration correction.",
      "Create a mission requirement traceability table with verification methods."
    ],
    checks: [
      ["What does a telescope primarily collect?", ["Electromagnetic radiation", "Sound in space", "Gravity as a picture"], 0],
      ["Why calibrate an instrument?", ["To relate instrument readings to known references", "To remove all uncertainty", "To change the target"], 0],
      ["What is revisit time?", ["Time between observations of the same location", "Time to build a rocket", "A type of orbit fuel"], 0],
      ["What is requirements verification?", ["Evidence that a system meets a stated requirement", "A mission slogan", "A prediction without measurements"], 0]
    ]
  },
  biotech: {
    examples: [
      "DNA contains biological information and sequencing instruments produce data for analysis.",
      "A bioinformatics pipeline transforms raw measurements into a documented result.",
      "Check batch effects, sampling bias and validation leakage in a biological dataset.",
      "Design a reproducible analysis with independent validation and domain-specific ethical review."
    ],
    activities: [
      "Draw a simple path from biological sample to measurement to analysis.",
      "Identify what metadata is needed to interpret a sample result.",
      "Split a dataset by the correct unit (such as participant or site) before evaluation.",
      "Write a reproducibility and ethics plan covering provenance, consent, bias and independent review."
    ],
    checks: [
      ["What is bioinformatics?", ["Using computational methods to analyse biological data", "A type of microscope", "A treatment by itself"], 0],
      ["What is a batch effect?", ["A systematic difference linked to processing batches", "A random file name", "A biological diagnosis"], 0],
      ["Why avoid data leakage?", ["It can make evaluation look better than real performance", "It improves independent testing", "It removes confounding"], 0],
      ["What should a responsible computational biology workflow include?", ["Provenance, privacy, bias checks and independent validation", "Only a high accuracy score", "No metadata"], 0]
    ]
  }
};

const levelDescriptions = {
  BEGINNER: {
    label: "Beginner",
    focus: "Build an accurate mental model using everyday language and a worked example.",
    prerequisite: "No prior specialist knowledge required.",
    outcomes: ["Explain the central idea in plain language", "Recognise key terms and units", "Describe one practical example"]
  },
  INTERMEDIATE: {
    label: "Intermediate",
    focus: "Connect concepts to measurements, data and a small reproducible activity.",
    prerequisite: "Complete the beginner lesson or demonstrate equivalent understanding.",
    outcomes: ["Interpret a simple dataset or system diagram", "Identify inputs, outputs and assumptions", "Complete a bounded exercise"]
  },
  ADVANCED: {
    label: "Advanced",
    focus: "Evaluate methods, uncertainty, trade-offs and failure modes.",
    prerequisite: "Complete intermediate work and understand the relevant measurements.",
    outcomes: ["Compare alternative methods", "Analyse sensitivity and failure modes", "Design a controlled test"]
  },
  EXPERT: {
    label: "Expert",
    focus: "Develop a defensible research or engineering plan with provenance and validation.",
    prerequisite: "Advanced subject knowledge and appropriate domain supervision for consequential work.",
    outcomes: ["Define a rigorous evaluation protocol", "Document limitations and reproducibility", "Specify independent review and validation"]
  }
};

const levelActivities = {
  BEGINNER: "Create a one-page concept map and explain the example without using unexplained jargon.",
  INTERMEDIATE: "Collect or use a small clearly labelled dataset, define units and calculate one meaningful measure.",
  ADVANCED: "Compare two methods using a baseline, one changed factor and a documented uncertainty statement.",
  EXPERT: "Produce a reproducible technical brief with assumptions, evidence, evaluation protocol, risks and review requirements."
};

function makeLesson(field, level, index) {
  const design = lessonDesign[field.id];
  const metadata = levelDescriptions[level];
  const topic = field.topics[index % field.topics.length];
  const question = field.questions[index % field.questions.length];
  const check = design.checks[index];
  return {
    id: field.id + "-" + level.toLowerCase(),
    fieldId: field.id,
    fieldName: field.name,
    level,
    levelLabel: metadata.label,
    title: topic + ": " + metadata.label + " field guide",
    focus: metadata.focus,
    prerequisite: metadata.prerequisite,
    objectives: metadata.outcomes,
    plainLanguage: field.description + " This lesson uses " + topic.toLowerCase() + " to build understanding at the " + metadata.label.toLowerCase() + " level.",
    workedExample: design.examples[index],
    guidedActivity: design.activities[index],
    researchQuestion: question,
    activity: levelActivities[level],
    keyTerms: [topic, field.name, "evidence", "uncertainty"],
    knowledgeCheck: {
      question: check[0],
      options: check[1],
      correctIndex: check[2],
      explanation: "Use the field guide and worked example to justify the answer. A correct quiz response checks understanding of this concept; it does not demonstrate professional competence."
    },
    completionCriteria: ["Read the explanation", "Inspect the worked example", "Complete the guided activity", "Answer the knowledge check"]
  };
}

export const LEARNING_PATHS = Object.freeze(TECHNOLOGY_FIELDS.map(field => Object.freeze({
  fieldId: field.id,
  fieldName: field.name,
  description: field.description,
  lessons: Object.freeze(LEARNING_LEVELS.map((level, index) => Object.freeze(makeLesson(field, level, index))))
})));

export function getLearningPath(fieldId) {
  return LEARNING_PATHS.find(path => path.fieldId === fieldId) || null;
}

export function validateLearningPaths(paths = LEARNING_PATHS) {
  if (!Array.isArray(paths) || paths.length !== TECHNOLOGY_FIELDS.length) return false;
  const fieldIds = new Set();
  for (const path of paths) {
    if (!path || !TECHNOLOGY_FIELDS.some(field => field.id === path.fieldId) ||
        fieldIds.has(path.fieldId) || !Array.isArray(path.lessons) ||
        path.lessons.length !== LEARNING_LEVELS.length) return false;
    fieldIds.add(path.fieldId);
    const levels = new Set();
    for (const lesson of path.lessons) {
      if (!lesson || lesson.fieldId !== path.fieldId ||
          !LEARNING_LEVELS.includes(lesson.level) || levels.has(lesson.level) ||
          typeof lesson.title !== "string" || lesson.title.length < 5 ||
          typeof lesson.plainLanguage !== "string" || lesson.plainLanguage.length < 20 ||
          typeof lesson.workedExample !== "string" || lesson.workedExample.length < 20 ||
          typeof lesson.guidedActivity !== "string" || lesson.guidedActivity.length < 20 ||
          typeof lesson.researchQuestion !== "string" || lesson.researchQuestion.length < 20 ||
          !Array.isArray(lesson.objectives) || lesson.objectives.length < 2 ||
          !lesson.knowledgeCheck || !Array.isArray(lesson.knowledgeCheck.options) ||
          lesson.knowledgeCheck.options.length !== 3 ||
          !Number.isInteger(lesson.knowledgeCheck.correctIndex) ||
          lesson.knowledgeCheck.correctIndex < 0 || lesson.knowledgeCheck.correctIndex >= 3) return false;
      levels.add(lesson.level);
    }
    if (levels.size !== LEARNING_LEVELS.length) return false;
  }
  return fieldIds.size === TECHNOLOGY_FIELDS.length;
}
