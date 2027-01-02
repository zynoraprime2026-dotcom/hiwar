"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Gate = require("../js/lesson-release.js");

function approvedFixture() {
  return {
    product: "Hiwar",
    content_status: "approved_for_release",
    publication: { enabled: true },
    review_record: {
      status: "approved",
      reviewer_name: "Qualified reviewer",
      reviewed_at: "2026-12-30T12:00:00.000Z",
      approval_scope: [...Gate.REQUIRED_SCOPES]
    },
    content_slots: [
      { id: "content-a", required: true, status: "reviewed_approved" },
      { id: "optional-note", required: false, status: "draft_requires_review" }
    ]
  };
}

test("release gate accepts a complete explicit approval record", () => {
  assert.deepEqual(Gate.evaluate(approvedFixture()), { eligible: true, reasons: [] });
  assert.equal(Gate.assertPublishable(approvedFixture()), true);
});

test("release gate blocks draft, unpublished and unreviewed lesson content", () => {
  const draft = approvedFixture();
  draft.content_status = "draft_structure_only";
  draft.publication.enabled = false;
  draft.review_record.status = "not_reviewed";
  assert.equal(Gate.evaluate(draft).eligible, false);
  assert.throws(() => Gate.assertPublishable(draft), { code: "HIWAR_LESSON_NOT_APPROVED" });
});

test("release gate requires every required scope and required content slot", () => {
  const incomplete = approvedFixture();
  incomplete.review_record.approval_scope = ["lesson_sequence"];
  incomplete.content_slots[0].status = "draft_requires_review";
  const result = Gate.evaluate(incomplete);
  assert.equal(result.eligible, false);
  assert.ok(result.reasons.some((reason) => reason.includes("answer_keys")));
  assert.ok(result.reasons.some((reason) => reason.includes("content slot")));
});

test("release gate rejects missing reviewer identity and invalid review date", () => {
  const invalid = approvedFixture();
  invalid.review_record.reviewer_name = " ";
  invalid.review_record.reviewed_at = "not-a-date";
  assert.equal(Gate.evaluate(invalid).eligible, false);
});
