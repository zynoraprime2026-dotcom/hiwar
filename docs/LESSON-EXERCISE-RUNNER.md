# Approved lesson exercise runner

**Status:** reusable integration foundation; not connected to Stage 0 or any learner-facing lesson.

## Purpose

`js/lesson-runner.js` coordinates the existing release gate, exercise engine, renderer and versioned local progress module. It does not create content, approve lessons, or decide whether Arabic material is correct.

## Start-up sequence

1. Require the lesson to pass `HiwarLessonRelease.assertPublishable()`.
2. Require stable lesson ID, content version and unique exercise IDs.
3. Create an exercise session using the content-agnostic engine.
4. Restore local activity counters/completion only when the saved activity IDs exactly match the current lesson version.
5. Render an activity and record attempts, learner-requested hints and completion through the progress module.

A release-gate failure occurs before session creation. A content-version change gets a separate progress record. A mismatch between saved and current exercise IDs fails closed rather than applying stale progress.

## Data and failure boundaries

- Progress remains local to the current browser/device.
- Only activity attempts, hint counts, completion and timestamps are stored.
- Answer text, learner identity and proficiency claims are not stored.
- Storage failures do not stop an otherwise available practice session; the callback reports `persisted: false` when a write fails.
- The release gate validates the structure of a human approval record. It does not independently verify reviewer qualifications or educational correctness.

## Verification

Neutral automated fixtures cover blocked draft content, approved-fixture start-up, progress save/restore, content-version isolation and exercise-ID mismatch. These tests do not constitute educator approval.

The Stage 0 pilot remains unpublished and is not wired to this runner. No Arabic lesson activity has been unlocked or released by this work.
