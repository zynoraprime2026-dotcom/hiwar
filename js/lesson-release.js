/* Hiwar lesson release gate.
 * Publication requires explicit, recorded human approval. Automated checks
 * can validate the record's shape but cannot confer educational approval.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarLessonRelease = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REQUIRED_SCOPES = Object.freeze([
    "lesson_sequence", "arabic_content", "answer_keys", "accessibility"
  ]);

  function evaluate(lesson) {
    const reasons = [];
    if (!lesson || typeof lesson !== "object") return { eligible: false, reasons: ["Lesson data is missing."] };
    if (lesson.product !== "Hiwar") reasons.push("Lesson product identity is invalid.");
    if (lesson.content_status !== "approved_for_release") reasons.push("Lesson content is not approved for release.");
    if (lesson.publication?.enabled !== true) reasons.push("Publication is not explicitly enabled.");

    const review = lesson.review_record || {};
    if (review.status !== "approved") reasons.push("A qualified human approval record is missing.");
    if (typeof review.reviewer_name !== "string" || !review.reviewer_name.trim()) reasons.push("Reviewer identity is missing.");
    if (typeof review.reviewed_at !== "string" || !Number.isFinite(Date.parse(review.reviewed_at))) reasons.push("A valid review date is missing.");
    if (!Array.isArray(review.approval_scope)) reasons.push("Review scope is missing.");
    else for (const scope of REQUIRED_SCOPES) {
      if (!review.approval_scope.includes(scope)) reasons.push("Review scope does not include " + scope + ".");
    }

    if (!Array.isArray(lesson.content_slots) || !lesson.content_slots.length) {
      reasons.push("Required lesson content slots are missing.");
    } else {
      for (const slot of lesson.content_slots) {
        if (slot?.required && slot.status !== "reviewed_approved") {
          reasons.push("Required content slot is not approved: " + (slot.id || "unnamed") + ".");
        }
      }
    }

    return Object.freeze({ eligible: reasons.length === 0, reasons: Object.freeze(reasons) });
  }

  function assertPublishable(lesson) {
    const result = evaluate(lesson);
    if (!result.eligible) {
      const error = new Error("Lesson release blocked: " + result.reasons.join(" "));
      error.code = "HIWAR_LESSON_NOT_APPROVED";
      error.reasons = result.reasons;
      throw error;
    }
    return true;
  }

  return Object.freeze({ REQUIRED_SCOPES, evaluate, assertPublishable });
});
