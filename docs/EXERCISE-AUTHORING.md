# Hiwar exercise authoring — 3.4.1

**Status:** Draft-only authoring capability inside the local lesson-authoring prototype. It is not an Arabic content approval system.

## Supported exercise structures

- **Recognition:** prompt, selectable options, one answer ID, hints and answer explanation.
- **Matching:** left/right item sets and an explicit pair map.
- **Sorting:** groups, items and each item's expected group ID.

The authoring helper creates neutral placeholder templates only. Authors use native form controls to edit exercise content; routine JSON editing is not required.

## Visual authoring and learner preview

The authoring page provides editable choices and correct-answer selection for recognition, pair selectors for matching, and group/item selectors for sorting. Each exercise includes editable hints and an answer explanation, with add/remove controls where appropriate.

Each exercise also has an interactive learner preview. Authors can try the activity using learner-facing controls and check a sample response against the draft answer key. The preview does not change the exercise draft or create learner progress. It is a functional prototype, not a substitute for testing the final lesson in supported browsers and devices.

The editor uses native HTML controls and safe DOM text rendering. Structural validation runs through the shared exercise authoring validator. Invalid or incomplete exercise data prevents saving or exporting.

## Editorial controls

Every exercise must retain `editorial_status: "draft_requires_review"`, a non-empty answer explanation and between one and five hints. Exercise IDs must be unique. A lesson draft may contain at most 100 exercises. Imported exercise draft files are validated before acceptance.

Structural validation proves only that answer keys refer to existing IDs and the activity can be represented by the engine. The preview checks only whether a response matches the draft answer key. The preview does not prove that an answer is linguistically correct, pedagogically appropriate or factually accurate. Qualified Arabic educator review remains required. The tool cannot approve exercises or enable lesson publication.

## Data and limitations

Exercises are stored inside the lesson draft in local browser storage and in JSON exports. No source lesson file, repository or published lesson is changed by the authoring interface. Local storage is editable and is not a tamper-resistant audit record.

The preview uses draft content and draft answer keys. It does not evaluate Arabic pronunciation, fluency, learner proficiency, accessibility conformance or reviewer qualifications. Manual browser/device testing and qualified educator review remain outstanding before learner release.
