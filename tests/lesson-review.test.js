"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Review = require("../js/lesson-review.js");
const Gate = require("../js/lesson-release.js");

function lesson() {
  return { product: "Hiwar", lesson_id: "neutral-review-fixture", content_version: "1.0.0",
    content_status: "draft_structure_only", publication: { enabled: false }, content_slots: [] };
}
function reviewer() {
  return { name: "Example reviewer", qualification_statement: "Qualification statement supplied for workflow testing only." };
}
function completeReview() {
  let record = Review.createReview(lesson(), reviewer());
  for (const scope of Review.REQUIRED_SCOPES) record = Review.updateScope(record, scope, "reviewed_approved", "Reviewed in neutral fixture.");
  return record;
}

test("new review records are versioned, pending and do not approve the lesson", () => {
  const record = Review.createReview(lesson(), reviewer());
  assert.equal(record.content_version, "1.0.0");
  assert.equal(record.decision.status, "changes_requested");
  assert.ok(Review.REQUIRED_SCOPES.every((scope) => record.scope[scope].status === "pending"));
  assert.throws(() => Review.toReleaseRecord(record), /not explicitly approved/);
});

test("release approval requires every review scope to be explicitly approved", () => {
  const record = Review.createReview(lesson(), reviewer());
  assert.throws(() => Review.decide(record, "approved_for_release", "Approve."), /scope not approved/);
});

test("major and critical findings block approval until resolved", () => {
  let record = completeReview();
  record = Review.addFinding(record, { id: "F-1", scope: "arabic_content", severity: "major", description: "Verify the teaching example." });
  assert.throws(() => Review.decide(record, "approved_for_release", "Approve."), /major or critical findings/);
  record = Review.resolveFinding(record, "F-1", "Corrected and independently checked by the reviewer.");
  record = Review.decide(record, "approved_for_release", "All required review checks completed.");
  assert.equal(record.decision.status, "approved_for_release");
  assert.equal(Review.toReleaseRecord(record).status, "approved");
});

test("release adapter is structurally compatible with existing gate but does not approve content itself", () => {
  let record = completeReview();
  record = Review.decide(record, "approved_for_release", "Fixture-only approval decision.");
  const fixture = { ...lesson(), content_status: "approved_for_release", publication: { enabled: true },
    content_slots: [{ id: "slot", required: true, status: "reviewed_approved" }],
    review_record: Review.toReleaseRecord(record) };
  assert.equal(Gate.evaluate(fixture).eligible, true);
  fixture.content_status = "draft_structure_only";
  assert.equal(Gate.evaluate(fixture).eligible, false);
});

test("scope changes and new findings invalidate the prior decision", () => {
  let record = completeReview();
  record = Review.decide(record, "approved_for_release", "Fixture approval.");
  record = Review.updateScope(record, "accessibility", "changes_required", "Recheck keyboard flow.");
  assert.equal(record.decision.status, "changes_requested");
  assert.throws(() => Review.toReleaseRecord(record), /not explicitly approved/);
  record = Review.addFinding(record, { id: "F-2", scope: "accessibility", severity: "minor", description: "Clarify focus order." });
  assert.equal(record.decision.status, "changes_requested");
});

test("invalid reviewers, scopes, severities and duplicate findings are rejected", () => {
  assert.throws(() => Review.createReview(lesson(), { name: "Reviewer" }), /qualification statement/);
  let record = completeReview();
  assert.throws(() => Review.updateScope(record, "unknown", "reviewed_approved"), /Unknown review scope/);
  assert.throws(() => Review.addFinding(record, { id: "F", scope: "arabic_content", severity: "urgent", description: "Issue" }), /Invalid finding severity/);
  record = Review.addFinding(record, { id: "F", scope: "arabic_content", severity: "minor", description: "Issue" });
  assert.throws(() => Review.addFinding(record, { id: "F", scope: "arabic_content", severity: "minor", description: "Duplicate" }), /already exists/);
});


test("review validation rejects malformed finding and decision records", () => {
  let record = completeReview();
  record.findings.push({ id: "bad", scope: "arabic_content", severity: "major", description: "Issue", status: "mystery", resolution: "" });
  assert.throws(() => Review.validateReview(record), /Finding status is invalid/);
  record = completeReview();
  record.decision.decided_at = "not-a-date";
  assert.throws(() => Review.validateReview(record), /Decision date is invalid/);
});
