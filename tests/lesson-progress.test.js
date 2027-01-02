"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Progress = require("../js/lesson-progress.js");

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
}

test("creates versioned local progress with no learner identity or answer content", () => {
  const record = Progress.createRecord("lesson-a", "content-v1", ["ex-1", "ex-2"]);
  assert.equal(record.status, "in_progress");
  assert.deepEqual(Object.keys(record.activities), ["ex-1", "ex-2"]);
  assert.equal(JSON.stringify(record).includes("answer"), false);
});

test("records attempts, hints and activity completion without claiming proficiency", () => {
  const record = Progress.createRecord("lesson-a", "content-v1", ["ex-1", "ex-2"]);
  Progress.recordResult(record, "ex-1", { attempts: 2, hintsUsed: 1, completed: true });
  assert.deepEqual(Progress.getSummary(record), {
    total: 2, completed: 1, attempts: 2, hintsUsed: 1, status: "in_progress"
  });
  Progress.recordResult(record, "ex-2", { attempts: 1, hintsUsed: 0, completed: true });
  assert.equal(record.status, "activities_completed");
});

test("saves and restores progress by lesson and content version", () => {
  const storage = memoryStorage();
  const record = Progress.createRecord("lesson-a", "content-v1", ["ex-1"]);
  Progress.recordResult(record, "ex-1", { attempts: 1, completed: true });
  Progress.save(storage, record);
  assert.deepEqual(Progress.load(storage, "lesson-a", "content-v1"), record);
  assert.equal(Progress.load(storage, "lesson-a", "content-v2"), null);
});

test("rejects duplicate ids, unknown activities and malformed results", () => {
  assert.throws(() => Progress.createRecord("lesson", "v1", ["x", "x"]));
  const record = Progress.createRecord("lesson", "v1", ["x"]);
  assert.throws(() => Progress.recordResult(record, "missing", { attempts: 1 }));
  assert.throws(() => Progress.recordResult(record, "x", { attempts: -1 }));
});

test("corrupt saved data fails closed without throwing into the learner flow", () => {
  const storage = { getItem: () => "{bad json", setItem() {} };
  assert.equal(Progress.load(storage, "lesson", "v1"), null);
});

test("loadResult distinguishes missing, unavailable and corrupt progress without changing storage", () => {
  const storage = memoryStorage();
  assert.equal(Progress.loadResult(storage, "lesson", "v1").status, "missing");
  const blocked = { getItem() { throw Error("blocked"); }, setItem() { throw Error("must not write"); } };
  assert.equal(Progress.loadResult(blocked, "lesson", "v1").status, "unavailable");
  storage.setItem(Progress.STORAGE_KEY, "{broken");
  const before = storage.getItem(Progress.STORAGE_KEY);
  const result = Progress.loadResult(storage, "lesson", "v1");
  assert.equal(result.status, "corrupt");
  assert.equal(storage.getItem(Progress.STORAGE_KEY), before);
  assert.match(result.message, /left untouched/);
});

test("loadResult returns only validated progress for the exact lesson version", () => {
  const storage = memoryStorage();
  const record = Progress.createRecord("lesson", "v1", ["exercise"]);
  Progress.save(storage, record);
  const result = Progress.loadResult(storage, "lesson", "v1");
  assert.equal(result.status, "found");
  assert.deepEqual(result.record, record);
  assert.equal(Progress.loadResult(storage, "lesson", "v2").status, "missing");
});
