# Hiwar lesson authoring and educator-review workflow

**Status:** reusable workflow foundation; no lesson content approved by this implementation.

## 1. Authoring boundary

Lesson authors edit a version-controlled lesson data file and keep the following distinct:
- stable `lesson_id`;
- incrementing `content_version` whenever learner-facing content or answer keys change;
- draft learning outcomes and sequence;
- content slots with explicit review status;
- release state, which remains disabled until the separate human approval process is complete.

Do not fill Arabic examples or answer keys by inference. The authoring team supplies content; a qualified Arabic educator reviews it. The software does not generate, certify or approve Arabic instruction.

## 2. Review workflow

`js/lesson-review.js` provides a structured, testable review record:

1. Create a review for a specific lesson ID and content version.
2. Record reviewer name and a qualification statement.
3. Review each required scope: lesson sequence, Arabic content, answer keys and accessibility.
4. Record findings with scope and severity (minor, major or critical).
5. Record a correction/resolution note for each resolved finding.
6. Make an explicit decision with a rationale.

A release decision is blocked until every required scope is marked `reviewed_approved` and every open major or critical finding is resolved. A change to a scope or addition of a finding invalidates the prior decision and requires a new explicit decision.

Decisions can be `changes_requested`, `rejected`, or `approved_for_release`. A separate local lesson-authoring workspace prototype now prepares versioned draft JSON; a separate educator-review workspace prototype records local review activity. Neither is a collaborative editing system, identity service or e-signature mechanism. See `docs/LESSON-AUTHORING-WORKSPACE.md` and `docs/EDUCATOR-REVIEW-WORKSPACE.md`.

## 3. What approval means

The workflow requires the reviewer to provide a qualification statement but does not verify identity, credentials, institutional affiliation or independence. Those checks require an organisational process outside this software.

The review adapter can create the structured review record expected by the existing lesson release gate. It does not change the lesson's `content_status`, enable publication, or bypass required content-slot approval. A separate authorised editorial release action must apply the approved decision to the lesson data, and the existing release gate must still pass.

Approval is limited to the exact `content_version` and review scopes recorded. Any material change requires a new version and review.

## 4. Stage 0 boundary

The existing Stage 0 lesson remains `draft_structure_only`, publication disabled, and `not_reviewed`. Its Arabic examples, labels and answer keys remain empty or draft. This milestone does not modify those content fields or create a real educator approval.

The Stage 0 review packet remains the human-facing checklist and discussion document. The JSON template at `docs/reviews/LESSON-REVIEW-RECORD-TEMPLATE.json` provides a consistent record format.

## 5. Verification

Automated tests cover:
- required reviewer information and review scopes;
- blocked approval while scopes remain pending;
- major/critical finding resolution;
- decision invalidation after changes;
- compatibility with the existing release gate.

Passing tests verifies workflow mechanics only. It is not evidence that a reviewer is qualified or that Arabic content is correct.
