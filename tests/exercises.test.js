"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const Exercises = require("../js/exercises.js");

const fixtures = [
  {
    id: "recognition-neutral",
    type: "recognition",
    prompt: "Choose the matching symbol.",
    options: [{ id: "a", label: "Symbol A" }, { id: "b", label: "Symbol B" }],
    answerId: "b",
    hints: ["Compare the two shapes."]
  },
  {
    id: "matching-neutral",
    type: "matching",
    prompt: "Match each neutral label to its partner.",
    leftItems: [{ id: "l1", label: "Left one" }, { id: "l2", label: "Left two" }],
    rightItems: [{ id: "r1", label: "Right one" }, { id: "r2", label: "Right two" }],
    pairs: [{ leftId: "l1", rightId: "r2" }, { leftId: "l2", rightId: "r1" }],
    hints: ["Start with the pair that is easiest to identify."]
  },
  {
    id: "sorting-neutral",
    type: "sorting",
    prompt: "Sort the neutral cards into groups.",
    groups: [{ id: "g1", label: "Group one" }, { id: "g2", label: "Group two" }],
    items: [{ id: "c1", label: "Card one", groupId: "g2" }, { id: "c2", label: "Card two", groupId: "g1" }],
    hints: ["Look at one card at a time."]
  }
];

test("validates and creates sessions for all supported exercise types", () => {
  const session = Exercises.createSession(fixtures);
  assert.equal(session.exercises.length, 3);
  assert.deepEqual(Exercises.getProgress(session), {
    total: 3, completed: 0, remaining: 3, attempts: 0, hintsUsed: 0, allCompleted: false
  });
});

test("recognition supports incorrect attempts, retry and completion", () => {
  const session = Exercises.createSession([fixtures[0]]);
  assert.deepEqual(Exercises.submitAnswer(session, "recognition-neutral", "a"), {
    correct: false, completed: false, attempts: 1, canRetry: true
  });
  assert.deepEqual(Exercises.submitAnswer(session, "recognition-neutral", "b"), {
    correct: true, completed: true, attempts: 2, canRetry: false
  });
});

test("matching requires every pair to be correct", () => {
  const session = Exercises.createSession([fixtures[1]]);
  assert.equal(Exercises.submitAnswer(session, "matching-neutral", { l1: "r2" }).correct, false);
  assert.equal(Exercises.submitAnswer(session, "matching-neutral", { l1: "r2", l2: "r1" }).correct, true);
});

test("sorting requires every card to be assigned to its correct group", () => {
  const session = Exercises.createSession([fixtures[2]]);
  assert.equal(Exercises.submitAnswer(session, "sorting-neutral", { c1: "g1", c2: "g2" }).correct, false);
  assert.equal(Exercises.submitAnswer(session, "sorting-neutral", { c1: "g2", c2: "g1" }).correct, true);
});

test("hints are learner-requested, sequential and bounded", () => {
  const session = Exercises.createSession([fixtures[0]]);
  assert.deepEqual(Exercises.requestHint(session, "recognition-neutral"), {
    available: true, hint: "Compare the two shapes.", hintsUsed: 1
  });
  assert.equal(Exercises.requestHint(session, "recognition-neutral").reason, "no_more_hints");
});

test("completed exercises do not offer further hints", () => {
  const session = Exercises.createSession([fixtures[0]]);
  Exercises.submitAnswer(session, "recognition-neutral", "b");
  assert.equal(Exercises.requestHint(session, "recognition-neutral").reason, "completed");
});

test("rejects unsupported or structurally unsafe exercise definitions", () => {
  assert.throws(() => Exercises.createSession([{ id: "bad", type: "pronunciation", prompt: "x", hints: [] }]), /Unsupported/);
  assert.throws(() => Exercises.createSession([{ ...fixtures[0], answerId: "missing" }]), /answer/);
  assert.throws(() => Exercises.createSession([fixtures[0], fixtures[0]]), /unique/);
});

test("reports aggregate attempts, hints and completion without claiming proficiency", () => {
  const session = Exercises.createSession(fixtures);
  Exercises.requestHint(session, "recognition-neutral");
  Exercises.submitAnswer(session, "recognition-neutral", "b");
  Exercises.submitAnswer(session, "matching-neutral", { l1: "r2", l2: "r1" });
  assert.deepEqual(Exercises.getProgress(session), {
    total: 3, completed: 2, remaining: 1, attempts: 2, hintsUsed: 1, allCompleted: false
  });
});
