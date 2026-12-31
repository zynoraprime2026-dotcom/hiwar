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
