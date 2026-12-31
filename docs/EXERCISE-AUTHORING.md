# Hiwar interactive exercise authoring — 3.3.0 foundation

**Status:** Draft-only authoring capability inside the local lesson authoring prototype. It is not an Arabic content approval system.

## Supported exercise structures

- Recognition: prompt, selectable options, one answer ID, hints and answer explanation.
- Matching: left/right item sets and an explicit pair map.
- Sorting: groups, items and each item's expected group ID.

The authoring helper creates neutral placeholder templates only. Authors edit the structured exercise JSON in the workspace. The existing exercise engine validates the mechanical answer-key structure.

## Editorial controls

Every exercise must retain `editorial_status: "draft_requires_review"`, a non-empty answer explanation and between one and five hints. Exercise IDs must be unique. A lesson draft may contain at most 100 exercises. Imported exercise draft files are validated before acceptance.

Structural validation proves only that answer keys refer to existing IDs and the activity can be represented by the engine. It does not prove that an answer is linguistically correct, pedagogically appropriate or factually accurate. Qualified Arabic educator review remains required. The tool cannot approve exercises or enable lesson publication.

## Data and limitations

Exercises are stored inside the lesson draft in local browser storage and in JSON exports. No source lesson file, repository or published lesson is changed. Local storage is editable and not a tamper-resistant audit record. The authoring interface currently exposes structured JSON editing rather than a polished visual item-builder; this is an intentional first foundation, not a finished educator product.


## Visual authoring workspace (Hiwar 3.4.0)

The lesson authoring page now provides native form controls instead of requiring routine JSON editing. Recognition activities have editable choices and a correct-answer selector; matching activities have editable left/right items and pair selectors; sorting activities have editable groups, items and correct-group selectors. All types include editable hints and answer explanations, with add/remove controls where appropriate.

The editor uses native HTML controls and safe DOM text rendering. Structural validation still runs through the shared exercise authoring validator. Invalid or incomplete exercise data prevents saving or exporting. Exercise content remains marked draft-only and requires qualified educator review. This visual editor does not assess Arabic correctness, pronunciation, pedagogy or reviewer qualifications, and does not publish content.
