/* Hiwar approved-lesson exercise coordinator.
 * This is an integration boundary, not a content authoring or approval tool.
 * A lesson must pass the explicit human release gate before a session is created.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarLessonRunner = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function startLesson(lesson, options = {}) {
    const gate = options.releaseGate || (typeof globalThis !== "undefined" && globalThis.HiwarLessonRelease);
    const engine = options.engine || (typeof globalThis !== "undefined" && globalThis.HiwarExercises);
    const progress = options.progress || (typeof globalThis !== "undefined" && globalThis.HiwarLessonProgress);
    assert(gate && typeof gate.assertPublishable === "function", "Lesson release gate is unavailable.");
    assert(engine && typeof engine.createSession === "function", "Exercise engine is unavailable.");
    assert(progress && typeof progress.createRecord === "function", "Lesson progress module is unavailable.");

    // This is deliberately the first content-dependent operation.
    gate.assertPublishable(lesson);
    assert(typeof lesson.lesson_id === "string" && lesson.lesson_id.trim(), "Approved lesson needs a stable lesson_id.");
    assert(typeof lesson.content_version === "string" && lesson.content_version.trim(), "Approved lesson needs a content_version.");
    assert(Array.isArray(lesson.exercises) && lesson.exercises.length > 0, "Approved lesson needs exercise definitions.");

    const exerciseIds = lesson.exercises.map((exercise) => exercise.id);
    assert(exerciseIds.every((id) => typeof id === "string" && id.trim()), "Every exercise needs a stable id.");
    assert(new Set(exerciseIds).size === exerciseIds.length, "Exercise ids must be unique.");

    const session = engine.createSession(lesson.exercises);
    const storage = options.storage || (typeof globalThis !== "undefined" ? globalThis.localStorage : null);
    assert(typeof progress.loadResult === "function", "Lesson progress recovery status is unavailable.");
    const loaded = progress.loadResult(storage, lesson.lesson_id, lesson.content_version);
    let record = loaded.record;
    let persistenceAvailable = !!storage && loaded.status !== "corrupt" && loaded.status !== "unavailable";
    if (loaded.status === "found" && record) {
      const savedIds = Object.keys(record.activities || {}).sort();
      const currentIds = [...exerciseIds].sort();
      assert(savedIds.length === currentIds.length && savedIds.every((id, index) => id === currentIds[index]),
        "Saved activity set does not match this lesson version.");
      for (const exercise of session.exercises) {
        const saved = record.activities[exercise.id];
        exercise.attempts = saved.attempts;
        exercise.hintsUsed = saved.hintsUsed;
        exercise.completed = saved.completed;
        exercise.lastAnswerCorrect = null;
      }
    } else {
      record = progress.createRecord(lesson.lesson_id, lesson.content_version, exerciseIds);
    }
    function persist() {
      if (!persistenceAvailable) return false;
      try {
        progress.save(storage, record);
        return true;
      } catch (_) {
        persistenceAvailable = false;
        return false;
      }
    }

    function renderExercise(container, exerciseId, uiOptions = {}) {
      const ui = uiOptions.ui || options.ui || (typeof globalThis !== "undefined" && globalThis.HiwarExerciseUI);
      assert(ui && typeof ui.renderExercise === "function", "Exercise renderer is unavailable.");
      assert(session.exercises.some((exercise) => exercise.id === exerciseId), "Exercise not found in this lesson.");
      return ui.renderExercise(container, session, exerciseId, {
        ...uiOptions,
        engine,
        onProgress(engineSummary, result) {
          const activity = session.exercises.find((exercise) => exercise.id === exerciseId);
          progress.recordResult(record, exerciseId, {
            attempts: activity.attempts,
            hintsUsed: activity.hintsUsed,
            completed: activity.completed
          });
          const saved = persist();
          uiOptions.onProgress?.(engine.getProgress(session), result, {
            lesson: progress.getSummary(record),
            persisted: saved
          });
        }
      });
    }

    return Object.freeze({
      session,
      getProgress: () => progress.getSummary(record),
      getPersistenceStatus: () => ({ available: persistenceAvailable, status: loaded.status, message: loaded.message }),
      renderExercise,
      save: persist
    });
  }

  return Object.freeze({ startLesson });
});
