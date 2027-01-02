/* Hiwar lesson authoring and educator-review workflow.
 * This records review activity; it cannot verify credentials or judge Arabic content.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarLessonReview = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const REQUIRED_SCOPES = Object.freeze([
    "lesson_sequence", "arabic_content", "answer_keys", "accessibility"
  ]);
  const VALID_SEVERITIES = Object.freeze(["minor", "major", "critical"]);
  const VALID_SCOPE_STATES = Object.freeze(["pending", "reviewed_approved", "changes_required"]);
  const VALID_DECISIONS = Object.freeze(["changes_requested", "rejected", "approved_for_release"]);

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function validateReview(review) {
    assert(review && review.schema_version === "1.0.0", "Unsupported review record.");
    assert(typeof review.lesson_id === "string" && review.lesson_id.trim(), "Lesson id is required.");
    assert(typeof review.content_version === "string" && review.content_version.trim(), "Content version is required.");
    assert(typeof review.reviewer?.name === "string" && review.reviewer.name.trim(), "Reviewer name is required.");
    assert(typeof review.reviewer?.qualification_statement === "string" && review.reviewer.qualification_statement.trim(),
      "Reviewer qualification statement is required.");
    assert(review.scope && typeof review.scope === "object", "Review scope is required.");
    for (const scope of REQUIRED_SCOPES) {
      assert(VALID_SCOPE_STATES.includes(review.scope[scope]?.status), "Invalid review status for scope: " + scope);
    }
    assert(typeof review.created_at === "string" && Number.isFinite(Date.parse(review.created_at)), "Review creation date is invalid.");
    assert(review.scope && typeof review.scope === "object" && !Array.isArray(review.scope), "Review scope is required.");
    for (const scope of REQUIRED_SCOPES) {
      assert(VALID_SCOPE_STATES.includes(review.scope[scope]?.status), "Invalid review status for scope: " + scope);
      assert(typeof review.scope[scope].notes === "string", "Review scope notes must be text.");
    }
    assert(Array.isArray(review.findings), "Review findings must be an array.");
    const ids = review.findings.map((finding) => finding.id);
    assert(ids.every((id) => typeof id === "string" && id.trim()) && new Set(ids).size === ids.length,
      "Finding ids must be unique non-empty strings.");
    for (const finding of review.findings) {
      assert(REQUIRED_SCOPES.includes(finding.scope), "Finding has an invalid scope.");
      assert(VALID_SEVERITIES.includes(finding.severity), "Finding has an invalid severity.");
      assert(typeof finding.description === "string" && finding.description.trim(), "Finding description is required.");
      assert(["open", "resolved"].includes(finding.status), "Finding status is invalid.");
      assert(typeof finding.resolution === "string", "Finding resolution must be text.");
      if (finding.status === "resolved") assert(finding.resolution.trim(), "Resolved finding needs a resolution note.");
    }
    assert(review.decision && VALID_DECISIONS.includes(review.decision.status), "Invalid review decision.");
    assert(typeof review.decision.rationale === "string" && review.decision.rationale.trim(), "Decision rationale is required.");
    if (review.decision.decided_at !== null) {
      assert(typeof review.decision.decided_at === "string" && Number.isFinite(Date.parse(review.decision.decided_at)),
        "Decision date is invalid.");
    }
    return true;
  }

  function createReview(lesson, reviewer) {
    assert(lesson && typeof lesson.lesson_id === "string", "Lesson identity is required.");
    assert(typeof lesson.content_version === "string" && lesson.content_version.trim(), "Lesson content_version is required.");
    assert(reviewer && typeof reviewer.name === "string" && reviewer.name.trim(), "Reviewer name is required.");
    assert(typeof reviewer.qualification_statement === "string" && reviewer.qualification_statement.trim(),
      "Reviewer must provide a qualification statement.");
    const review = {
      schema_version: "1.0.0",
      lesson_id: lesson.lesson_id,
      content_version: lesson.content_version,
      reviewer: { name: reviewer.name.trim(), qualification_statement: reviewer.qualification_statement.trim() },
      created_at: new Date().toISOString(),
      scope: Object.fromEntries(REQUIRED_SCOPES.map((scope) => [scope, { status: "pending", notes: "" }])),
      findings: [],
      decision: { status: "changes_requested", decided_at: null, rationale: "Review is not yet complete." }
    };
    validateReview(review);
    return review;
  }

  function updateScope(review, scope, status, notes = "") {
    validateReview(review);
    assert(REQUIRED_SCOPES.includes(scope), "Unknown review scope.");
    assert(VALID_SCOPE_STATES.includes(status), "Invalid scope status.");
    assert(typeof notes === "string", "Scope notes must be text.");
    const next = clone(review);
    next.scope[scope] = { status, notes };
    next.decision = { status: "changes_requested", decided_at: null, rationale: "Scope changed; a new explicit decision is required." };
    return next;
  }

  function addFinding(review, finding) {
    validateReview(review);
    assert(finding && typeof finding.id === "string" && finding.id.trim(), "Finding id is required.");
    assert(!review.findings.some((item) => item.id === finding.id), "Finding id already exists.");
    assert(REQUIRED_SCOPES.includes(finding.scope), "Finding must belong to a required review scope.");
    assert(VALID_SEVERITIES.includes(finding.severity), "Invalid finding severity.");
    assert(typeof finding.description === "string" && finding.description.trim(), "Finding description is required.");
    const next = clone(review);
    next.findings.push({
      id: finding.id, scope: finding.scope, severity: finding.severity,
      description: finding.description.trim(), status: "open", resolution: ""
    });
    next.decision = { status: "changes_requested", decided_at: null, rationale: "A new finding requires review." };
    return next;
  }

  function resolveFinding(review, findingId, resolution) {
    validateReview(review);
    assert(typeof resolution === "string" && resolution.trim(), "A resolution note is required.");
    const next = clone(review);
    const finding = next.findings.find((item) => item.id === findingId);
    assert(finding, "Finding not found.");
    finding.status = "resolved";
    finding.resolution = resolution.trim();
    next.decision = { status: "changes_requested", decided_at: null, rationale: "Finding resolution requires a new explicit decision." };
    return next;
  }

  function decide(review, decision, rationale) {
    validateReview(review);
    assert(VALID_DECISIONS.includes(decision), "Invalid review decision.");
    assert(typeof rationale === "string" && rationale.trim(), "Decision rationale is required.");
    if (decision === "approved_for_release") {
      for (const scope of REQUIRED_SCOPES) {
        assert(review.scope[scope].status === "reviewed_approved", "Cannot approve release: scope not approved: " + scope);
      }
      const openBlockers = review.findings.filter((finding) =>
        finding.status !== "resolved" && ["major", "critical"].includes(finding.severity));
      assert(openBlockers.length === 0, "Cannot approve release while major or critical findings remain open.");
    }
    const next = clone(review);
    next.decision = { status: decision, decided_at: new Date().toISOString(), rationale: rationale.trim() };
    return next;
  }

  function toReleaseRecord(review) {
    validateReview(review);
    assert(review.decision.status === "approved_for_release", "Review has not explicitly approved release.");
    return {
      status: "approved",
      reviewer_name: review.reviewer.name,
      reviewer_qualification_statement: review.reviewer.qualification_statement,
      reviewed_at: review.decision.decided_at,
      approval_scope: [...REQUIRED_SCOPES]
    };
  }

  return Object.freeze({
    REQUIRED_SCOPES, VALID_SEVERITIES, createReview, validateReview,
    updateScope, addFinding, resolveFinding, decide, toReleaseRecord
  });
});
