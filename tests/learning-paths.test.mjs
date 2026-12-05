import test from "node:test";
import assert from "node:assert/strict";
import { LEARNING_LEVELS, LEARNING_PATHS, getLearningPath, validateLearningPaths } from "../scripts/lib/learning-paths.mjs";
import { TECHNOLOGY_FIELDS } from "../scripts/lib/technology-catalog.mjs";

test("every technology field has a four-level learning path", () => {
  assert.equal(validateLearningPaths(), true);
  assert.equal(LEARNING_PATHS.length, TECHNOLOGY_FIELDS.length);
  for (const path of LEARNING_PATHS) {
    assert.deepEqual(path.lessons.map(lesson => lesson.level), LEARNING_LEVELS);
  }
});

test("lessons contain explanations, examples, activities, research questions and checks", () => {
  for (const path of LEARNING_PATHS) {
    for (const lesson of path.lessons) {
      assert.ok(lesson.plainLanguage.length > 20);
      assert.ok(lesson.workedExample.length > 20);
      assert.ok(lesson.guidedActivity.length > 20);
      assert.ok(lesson.researchQuestion.length > 20);
      assert.equal(lesson.knowledgeCheck.options.length, 3);
    }
  }
});

test("field lookup is explicit and unknown fields do not return a random path", () => {
  assert.equal(getLearningPath("robotics").fieldName, "Robotics and autonomous systems");
  assert.equal(getLearningPath("not-a-field"), null);
});

test("learning validation rejects duplicate levels and malformed quiz answers", () => {
  const malformed = structuredClone(LEARNING_PATHS);
  malformed[0].lessons[1].level = malformed[0].lessons[0].level;
  assert.equal(validateLearningPaths(malformed), false);

  const invalidAnswer = structuredClone(LEARNING_PATHS);
  invalidAnswer[0].lessons[0].knowledgeCheck.correctIndex = 4;
  assert.equal(validateLearningPaths(invalidAnswer), false);
});
