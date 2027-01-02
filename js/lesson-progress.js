/* Hiwar local lesson activity progress.
 * Stores activity attempts and completion only; never answer text or learner identity.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarLessonProgress = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const STORAGE_KEY = "hiwar_lesson_activity_progress_v1";
  const SCHEMA_VERSION = 1;

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function createRecord(lessonId, contentVersion, exerciseIds) {
    assert(typeof lessonId === "string" && lessonId.trim(), "Lesson id is required.");
    assert(typeof contentVersion === "string" && contentVersion.trim(), "Content version is required.");
    assert(Array.isArray(exerciseIds) && exerciseIds.length > 0, "At least one exercise id is required.");
    assert(exerciseIds.every((id) => typeof id === "string" && id.trim()), "Exercise ids must be non-empty strings.");
    assert(new Set(exerciseIds).size === exerciseIds.length, "Exercise ids must be unique.");
    return {
      schemaVersion: SCHEMA_VERSION,
      lessonId,
      contentVersion,
      status: "in_progress",
      activities: Object.fromEntries(exerciseIds.map((id) => [id, {
        attempts: 0, hintsUsed: 0, completed: false, lastAttemptAt: null
      }])),
      updatedAt: new Date().toISOString()
    };
  }

  function validateRecord(record) {
    assert(record && record.schemaVersion === SCHEMA_VERSION, "Unsupported progress record.");
    assert(typeof record.lessonId === "string" && typeof record.contentVersion === "string", "Invalid progress identity.");
    assert(record.activities && typeof record.activities === "object" && !Array.isArray(record.activities), "Invalid activity map.");
    for (const activity of Object.values(record.activities)) {
      assert(activity && Number.isInteger(activity.attempts) && activity.attempts >= 0, "Invalid attempt count.");
      assert(Number.isInteger(activity.hintsUsed) && activity.hintsUsed >= 0, "Invalid hint count.");
      assert(typeof activity.completed === "boolean", "Invalid completion state.");
    }
    return true;
  }

  function recordResult(record, exerciseId, result) {
    validateRecord(record);
    assert(Object.hasOwn(record.activities, exerciseId), "Unknown exercise id.");
    assert(result && Number.isInteger(result.attempts) && result.attempts >= 0, "Invalid exercise result.");
    const current = record.activities[exerciseId];
    current.attempts = Math.max(current.attempts, result.attempts);
    if (Number.isInteger(result.hintsUsed) && result.hintsUsed >= 0) current.hintsUsed = Math.max(current.hintsUsed, result.hintsUsed);
    if (typeof result.completed === "boolean") current.completed = result.completed;
    current.lastAttemptAt = new Date().toISOString();
    record.status = Object.values(record.activities).every((item) => item.completed) ? "activities_completed" : "in_progress";
    record.updatedAt = new Date().toISOString();
    return getSummary(record);
  }

  function getSummary(record) {
    validateRecord(record);
    const activities = Object.values(record.activities);
    return {
      total: activities.length,
      completed: activities.filter((item) => item.completed).length,
      attempts: activities.reduce((sum, item) => sum + item.attempts, 0),
      hintsUsed: activities.reduce((sum, item) => sum + item.hintsUsed, 0),
      status: record.status
    };
  }

  function loadResult(storage, lessonId, contentVersion) {
    if (!storage || typeof storage.getItem !== "function") {
      return { status: "unavailable", record: null, message: "Browser storage is unavailable." };
    }
    let raw;
    try { raw = storage.getItem(STORAGE_KEY); }
    catch (_) {
      return { status: "unavailable", record: null, message: "Browser storage could not be read. Existing learning data has not been changed." };
    }
    if (raw === null || raw === "") return { status: "missing", record: null, message: "No saved progress exists for this lesson version." };
    let all;
    try {
      all = JSON.parse(raw);
      assert(all && typeof all === "object" && !Array.isArray(all), "Invalid progress store.");
    } catch (_) {
      return { status: "corrupt", record: null, message: "Saved progress data could not be validated. The original browser data has been left untouched." };
    }
    const record = all[lessonId + "@" + contentVersion];
    if (!record) return { status: "missing", record: null, message: "No saved progress exists for this lesson version." };
    try {
      validateRecord(record);
      assert(record.lessonId === lessonId && record.contentVersion === contentVersion, "Progress identity mismatch.");
      return { status: "found", record: JSON.parse(JSON.stringify(record)), message: "Saved progress loaded." };
    } catch (_) {
      return { status: "corrupt", record: null, message: "Saved progress for this lesson version is invalid. The original browser data has been left untouched." };
    }
  }

  function load(storage, lessonId, contentVersion) {
    return loadResult(storage, lessonId, contentVersion).record;
  }

  function save(storage, record) {
    validateRecord(record);
    assert(storage && typeof storage.setItem === "function" && typeof storage.getItem === "function", "Storage is unavailable.");
    const all = JSON.parse(storage.getItem(STORAGE_KEY) || "{}");
    all[record.lessonId + "@" + record.contentVersion] = record;
    storage.setItem(STORAGE_KEY, JSON.stringify(all));
    return true;
  }

  return Object.freeze({ STORAGE_KEY, createRecord, validateRecord, recordResult, getSummary, load, loadResult, save });
});
