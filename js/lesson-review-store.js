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
  function load(storage, lessonId, contentVersion, validator) {
    try {
      const all = readAll(storage);
      const review = all[lessonId + "@" + contentVersion];
      if (!review) return null;
      validator.validateReview(review);
      if (review.lesson_id !== lessonId || review.content_version !== contentVersion) return null;
      return JSON.parse(JSON.stringify(review));
    } catch (_) { return null; }
  }
  function listForLesson(storage, lessonId, validator) {
    const all = readAll(storage);
    return Object.values(all).filter((review) => {
      try { validator.validateReview(review); return review.lesson_id === lessonId; }
      catch (_) { return false; }
    }).map((review) => JSON.parse(JSON.stringify(review)));
  }
  return Object.freeze({ KEY, save, load, listForLesson });
});
