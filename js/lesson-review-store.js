/* Hiwar local educator-review workspace.
 * Prototype storage only: this is not authenticated, shared or tamper-resistant.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarLessonReviewStore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const KEY = "hiwar_lesson_reviews_v1";
  function assert(ok, message) { if (!ok) throw new Error(message); }
  function key(review) { return review.lesson_id + "@" + review.content_version; }
  function readAll(storage) {
    assert(storage && typeof storage.getItem === "function", "Review storage is unavailable.");
    const parsed = JSON.parse(storage.getItem(KEY) || "{}");
    assert(parsed && typeof parsed === "object" && !Array.isArray(parsed), "Invalid review store.");
    return parsed;
  }
  function save(storage, review, validator) {
    assert(validator && typeof validator.validateReview === "function", "Review validator is unavailable.");
    validator.validateReview(review);
    const all = readAll(storage);
    all[key(review)] = JSON.parse(JSON.stringify(review));
    storage.setItem(KEY, JSON.stringify(all));
    return true;
  }
  function loadResult(storage, lessonId, contentVersion, validator) {
    if (!storage || typeof storage.getItem !== "function") {
      return { status: "unavailable", record: null, message: "Browser storage is unavailable." };
    }
    let raw;
    try { raw = storage.getItem(KEY); }
    catch (_) {
      return { status: "unavailable", record: null, message: "Browser storage could not be read. Existing data has not been changed." };
    }
    if (raw === null || raw === "") return { status: "missing", record: null, message: "No saved review exists for this lesson version." };
    let all;
    try {
      all = JSON.parse(raw);
      assert(all && typeof all === "object" && !Array.isArray(all), "Invalid review store.");
    } catch (_) {
      return { status: "corrupt", record: null, message: "Saved review data could not be validated. The original browser data has been left untouched." };
    }
    const review = all[lessonId + "@" + contentVersion];
    if (!review) return { status: "missing", record: null, message: "No saved review exists for this lesson version." };
    try {
      assert(validator && typeof validator.validateReview === "function", "Review validator is unavailable.");
      validator.validateReview(review);
      if (review.lesson_id !== lessonId || review.content_version !== contentVersion) {
        throw new Error("Review identity does not match this lesson version.");
      }
      return { status: "found", record: JSON.parse(JSON.stringify(review)), message: "Saved review loaded." };
    } catch (_) {
      return { status: "corrupt", record: null, message: "The saved review for this lesson version is invalid. The original browser data has been left untouched." };
    }
  }
  function load(storage, lessonId, contentVersion, validator) {
    return loadResult(storage, lessonId, contentVersion, validator).record;
  }
  function listForLesson(storage, lessonId, validator) {
    const all = readAll(storage);
    return Object.values(all).filter((review) => {
      try { validator.validateReview(review); return review.lesson_id === lessonId; }
      catch (_) { return false; }
    }).map((review) => JSON.parse(JSON.stringify(review)));
  }
  return Object.freeze({ KEY, save, load, loadResult, listForLesson });
});
