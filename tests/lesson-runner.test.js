"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Runner = require("../js/lesson-runner.js");
const Gate = require("../js/lesson-release.js");
const Engine = require("../js/exercises.js");
const Progress = require("../js/lesson-progress.js");

function storage() {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) };
}
function approvedLesson() {
  return {
    product: "Hiwar",
    lesson_id: "neutral-test-lesson",
    content_version: "v1",
    content_status: "approved_for_release",
    publication: { enabled: true },
    review_record: {
      status: "approved", reviewer_name: "Qualified reviewer",
      reviewed_at: "2026-12-30T12:00:00.000Z",
      approval_scope: [...Gate.REQUIRED_SCOPES]
    },
    content_slots: [{ id: "neutral-slot", required: true, status: "reviewed_approved" }],
    exercises: [{
      id: "neutral-choice", type: "recognition", prompt: "Choose the neutral test option.",
      options: [{ id: "a", label: "Option A" }, { id: "b", label: "Option B" }],
      answerId: "b", hints: ["Read both options."]
    }]
  };
}

test("draft and unreviewed lessons are blocked before exercise session creation", () => {
  const lesson = approvedLesson();
  lesson.content_status = "draft_structure_only";
  assert.throws(() => Runner.startLesson(lesson, {
    releaseGate: Gate, engine: Engine, progress: Progress, storage: storage()
  }), { code: "HIWAR_LESSON_NOT_APPROVED" });
});

test("approved neutral fixture starts and persists only activity metadata", () => {
  const store = storage();
  const lesson = approvedLesson();
  const runner = Runner.startLesson(lesson, { releaseGate: Gate, engine: Engine, progress: Progress, storage: store });
  assert.deepEqual(runner.getProgress(), { total: 1, completed: 0, attempts: 0, hintsUsed: 0, status: "in_progress" });

  let callback;
  const fakeUI = {
    renderExercise(_container, session, id, options) {
      Engine.submitAnswer(session, id, "a");
      options.onProgress(Engine.getProgress(session), { correct: false });
      Engine.submitAnswer(session, id, "b");
      options.onProgress(Engine.getProgress(session), { correct: true });
      callback = options.onProgress;
      return { rendered: true };
    }
  };
  assert.equal(runner.renderExercise({}, "neutral-choice", { ui: fakeUI }).rendered, true);
  assert.deepEqual(runner.getProgress(), { total: 1, completed: 1, attempts: 2, hintsUsed: 0, status: "activities_completed" });
  const restored = Runner.startLesson(lesson, { releaseGate: Gate, engine: Engine, progress: Progress, storage: store });
  assert.deepEqual(restored.getProgress(), runner.getProgress());
  assert.equal(restored.session.exercises[0].completed, true);
  assert.equal(restored.session.exercises[0].attempts, 2);
  assert.equal(JSON.stringify(Progress.load(store, lesson.lesson_id, lesson.content_version)).includes('"answer'), false);
});

test("changed content version starts separate progress and mismatched exercise ids fail closed", () => {
  const store = storage();
  const lesson = approvedLesson();
  const first = Runner.startLesson(lesson, { releaseGate: Gate, engine: Engine, progress: Progress, storage: store });
  first.save();
  const revised = { ...lesson, content_version: "v2" };
  const second = Runner.startLesson(revised, { releaseGate: Gate, engine: Engine, progress: Progress, storage: store });
  assert.equal(second.getProgress().attempts, 0);
  const broken = { ...lesson, exercises: [{ ...lesson.exercises[0], id: "different-id" }] };
  assert.throws(() => Runner.startLesson(broken, { releaseGate: Gate, engine: Engine, progress: Progress, storage: store }),
    /Saved activity set does not match/);
});

test("runner does not claim approval or connect itself to the Stage 0 preview", () => {
  const fs = require("node:fs");
  const source = fs.readFileSync(require("node:path").join(__dirname, "../js/lesson-runner.js"), "utf8");
  const stage0 = fs.readFileSync(require("node:path").join(__dirname, "../js/stage0.js"), "utf8");
  assert.match(source, /gate\.assertPublishable\(lesson\)/);
  assert.doesNotMatch(stage0, /HiwarLessonRunner/);
  assert.match(source, /persistenceAvailable/);
});

test("corrupt or unavailable saved progress is never overwritten by a new session", () => {
  const lesson = approvedLesson();
  const corrupt = storage();
  corrupt.setItem(Progress.STORAGE_KEY, "{broken");
  const before = corrupt.getItem(Progress.STORAGE_KEY);
  const runner = Runner.startLesson(lesson, { releaseGate: Gate, engine: Engine, progress: Progress, storage: corrupt });
  assert.equal(runner.getPersistenceStatus().status, "corrupt");
  assert.equal(runner.getPersistenceStatus().available, false);
  assert.equal(runner.save(), false);
  assert.equal(corrupt.getItem(Progress.STORAGE_KEY), before);

  const unavailable = {
    getItem() { throw Error("storage blocked"); },
    setItem() { throw Error("must not write"); }
  };
  const offline = Runner.startLesson(lesson, { releaseGate: Gate, engine: Engine, progress: Progress, storage: unavailable });
  assert.equal(offline.getPersistenceStatus().status, "unavailable");
  assert.equal(offline.save(), false);
});
