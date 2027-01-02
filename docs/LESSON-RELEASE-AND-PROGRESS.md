# Lesson release and local progress foundation

**Status:** reusable technical foundation added; not connected to a learner-facing Stage 0 activity.

## 1. Explicit release gate

`js/lesson-release.js` exposes `evaluate(lesson)` and `assertPublishable(lesson)`. A lesson is eligible only when all of the following are explicitly present:

- product identity is Hiwar;
- `content_status` is `approved_for_release`;
- `publication.enabled` is exactly `true`;
- review status is `approved`;
- reviewer identity and a valid review date are recorded;
- review scope includes lesson sequence, Arabic content, answer keys and accessibility;
- every required content slot has status `reviewed_approved`.

The gate fails closed and returns human-readable reasons. It validates the approval record's structure; it does not verify reviewer qualifications, independently judge Arabic correctness, or create approval. Those remain human governance responsibilities.

## 2. Versioned local progress

`js/lesson-progress.js` stores a minimal record by lesson ID and content version. It tracks:

- activity attempts;
- learner-requested hint count;
- activity completion;
- last attempt and record update timestamps.

It does not store answer text, learner identity, or a proficiency score. A changed content version gets a separate progress record, preventing old activity completion from silently carrying forward to revised content.

The storage adapter uses browser local storage and safely returns no record when stored JSON is corrupt. Storage remains device-local and is not synchronised across devices.

## 3. Release and progress are separate

The release gate decides whether content is eligible to be offered. The progress module records activity attempts after a lesson has been offered. Neither module activates the other.

The Stage 0 pilot remains unpublished, with empty or draft content slots and a `not_reviewed` record. The new modules are not wired to unlock it. No Arabic exercise content has been introduced by this milestone.

## 4. Verification boundaries

Automated tests use neutral fixtures to test gate decisions and progress mechanics. They do not approve language, pedagogy, religious/cultural wording, or learner proficiency. A real lesson still requires qualified review and a documented release decision before publication.
