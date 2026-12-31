# Hiwar lesson authoring workspace — prototype

**Status:** Local draft-authoring prototype. It does not publish, commit or approve lesson content.

## What it does

- Loads the Stage 0 structured lesson as a read-only source.
- Creates a separate draft with a new patch content version.
- Allows editing the lesson title, planned language track, learning outcomes and existing lesson-step wording.
- Shows required content slots and their locked, unreviewed status.
- Saves drafts in browser local storage and supports JSON export/import.
- Validates imported drafts against the source lesson identity and requires a new content version.

## Safety boundaries

- The source JSON file is never modified by the browser workspace.
- Drafts remain draft_structure_only; publication is always disabled.
- Review records are reset to not_reviewed in each new draft.
- The prototype cannot mark content slots as educator-approved.
- Arabic examples, transliteration, answer keys and specialist content are not generated or certified by this tool. Qualified Arabic educator review remains mandatory.
- Local browser storage is editable and is not a shared or tamper-resistant record.
- Exported files must be reviewed before being committed to the repository through a separate controlled editorial process.

## Use

Open lesson-authoring.html through the local Hiwar server or development preview. Edit the lesson structure, save locally, or export a JSON draft for editorial review. Import accepts only the same lesson ID with a new content version and unapproved draft state.

Automated tests verify the data contract and fail-closed boundaries; they do not establish pedagogical or Arabic correctness.
