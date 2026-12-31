# Hiwar lesson draft preview — 3.5.0

**Status:** Local preview capability for saved authoring drafts. It is not a lesson publication or learner assessment feature.

## What it adds

- A dedicated learner-facing preview page opened from the lesson authoring workspace.
- A preview of the lesson title, learning goals and ordered lesson steps.
- Interactive recognition, matching and sorting activities using the existing exercise engine and accessible renderer.
- A temporary end-of-preview summary showing steps, activity attempts, hints and completed draft activities.

## Safety and data boundaries

- The authoring workspace saves the current draft locally before opening the preview.
- The preview validates the saved draft against the lesson-authoring data contract.
- Exercise attempts and hints exist only in the current page session. The preview does not write learner progress or alter the saved draft.
- The preview does not call the lesson release gate, approve content, change content-slot states or enable publication.
- It does not assess Arabic correctness, pedagogy, pronunciation, fluency or learner proficiency.
- A preview result is not lesson completion or evidence of educational approval.
- The source lesson remains unchanged. The page uses only the saved local draft on the same device/browser.

## How to use

1. Open **Lesson authoring workspace** from the development preview.
2. Add or edit lesson outcomes, steps and draft exercises.
3. Choose **Preview as learner**. Hiwar saves the draft locally and opens the preview.
4. Work through the lesson steps and try the exercises.
5. Return to authoring to make changes.

If the preview says no saved draft exists, return to authoring and save the draft first.

## Verification

Automated tests cover draft loading, invalid/missing draft rejection, step navigation, activity sessions, temporary progress and separation from the source draft. They do not replace browser/device testing or qualified Arabic educator review.
