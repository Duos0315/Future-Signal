import test from "node:test";
import assert from "node:assert/strict";
import {
  TECHNOLOGY_FIELDS,
  TECHNOLOGY_GRAPH_POSITIONS,
  validateTechnologyCatalog,
  validateTechnologyGraphPositions
} from "../scripts/lib/technology-catalog.mjs";

const cloneCatalog = () => structuredClone(TECHNOLOGY_FIELDS);

test("the checked-in technology catalog is valid", () => {
  assert.equal(validateTechnologyCatalog(), true);
  assert.equal(validateTechnologyGraphPositions(), true);
});

test("catalog validation rejects too few or too many fields", () => {
  assert.equal(validateTechnologyCatalog(cloneCatalog().slice(0, 7)), false);
  assert.equal(validateTechnologyCatalog([...cloneCatalog(), ...cloneCatalog(), ...cloneCatalog(), ...cloneCatalog()]), false);
});

test("catalog validation rejects duplicate or malformed field identifiers", () => {
  const duplicate = cloneCatalog();
  duplicate[1].id = duplicate[0].id;
  assert.equal(validateTechnologyCatalog(duplicate), false);

  const malformed = cloneCatalog();
  malformed[0].id = "Artificial Intelligence";
  assert.equal(validateTechnologyCatalog(malformed), false);
});

test("catalog validation requires bounded, non-empty and unique topics and questions", () => {
  const emptyTopic = cloneCatalog();
  emptyTopic[0].topics[0] = "   ";
  assert.equal(validateTechnologyCatalog(emptyTopic), false);

  const duplicateQuestion = cloneCatalog();
  duplicateQuestion[0].questions[1] = duplicateQuestion[0].questions[0].toUpperCase();
  assert.equal(validateTechnologyCatalog(duplicateQuestion), false);

  const oversizedQuestion = cloneCatalog();
  oversizedQuestion[0].questions[0] = "x".repeat(1001);
  assert.equal(validateTechnologyCatalog(oversizedQuestion), false);
});

test("catalog validation accepts only safe, well-formed HTTPS source URLs", () => {
  for (const url of ["https://", "http://example.org", "ftp://example.org/file", "https://user:pass@example.org/data"]) {
    const invalid = cloneCatalog();
    invalid[0].sources[0].url = url;
    assert.equal(validateTechnologyCatalog(invalid), false, url);
  }

  const valid = cloneCatalog();
  valid[0].sources[0].url = "https://example.org/research";
  assert.equal(validateTechnologyCatalog(valid), true);
});

test("catalog validation rejects missing, unknown, self and duplicate conceptual links", () => {
  const unknown = cloneCatalog();
  unknown[0].connections[0].fieldId = "unknown-field";
  assert.equal(validateTechnologyCatalog(unknown), false);

  const self = cloneCatalog();
  self[0].connections[0].fieldId = self[0].id;
  assert.equal(validateTechnologyCatalog(self), false);

  const duplicate = cloneCatalog();
  duplicate[0].connections.push({ ...duplicate[0].connections[0], reason: "A second duplicate conceptual edge." });
  assert.equal(validateTechnologyCatalog(duplicate), false);

  const wrongType = cloneCatalog();
  wrongType[0].connections[0].relationship = "causes";
  assert.equal(validateTechnologyCatalog(wrongType), false);
});

test("catalog validation rejects malformed source and connection records", () => {
  const missingLabel = cloneCatalog();
  missingLabel[0].sources[0].label = "";
  assert.equal(validateTechnologyCatalog(missingLabel), false);

  const missingReason = cloneCatalog();
  missingReason[0].connections[0].reason = "short";
  assert.equal(validateTechnologyCatalog(missingReason), false);

  const noConnections = cloneCatalog();
  noConnections[0].connections = null;
  assert.equal(validateTechnologyCatalog(noConnections), false);
});

test("graph positions must cover exactly the known fields and stay within the view box", () => {
  const missing = { ...TECHNOLOGY_GRAPH_POSITIONS };
  delete missing.ai;
  assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS, missing), false);

  const outside = { ...TECHNOLOGY_GRAPH_POSITIONS, ai: [900, 100] };
  assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS, outside), false);

  const extra = { ...TECHNOLOGY_GRAPH_POSITIONS, unknown: [100, 100] };
  assert.equal(validateTechnologyGraphPositions(TECHNOLOGY_FIELDS, extra), false);
});
