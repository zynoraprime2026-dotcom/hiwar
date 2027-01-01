# Hiwar lesson authoring workspace — prototype

**Status:** Local draft-authoring prototype. It does not publish, commit or approve lesson content.

## What it does

- Loads the Stage 0 structured lesson as a read-only source.
- Creates a separate draft with a new patch content version.
- Allows editing the lesson title, planned language track, learning outcomes and existing lesson-step wording.
- Shows required content slots and their locked, unreviewed status.
- Saves drafts in browser local storage and supports JSON export/import.
- Opens a dedicated learner-style preview of the saved draft, including lesson steps and interactive draft exercises.
- Validates imported drafts against the source lesson identity and requires a new content version.

## Safety boundaries

- The source JSON file is never modified by the browser workspace.
- Drafts remain draft_structure_only; publication is always disabled.
- Review records are reset to not_reviewed in each new draft.
- The prototype cannot mark content slots as educator-approved.
- Arabic examples, transliteration, answer keys and specialist content are not generated or certified by this tool. Qualified Arabic educator review remains mandatory.
- Local browser storage is editable and is not a shared or tamper-resistant record.
- Exported files must be reviewed before being committed to the repository through a separate controlled editorial process.
- The learner-style preview runs activities in temporary memory only. It does not write learner progress, approve content or publish the draft.

## Saved-draft recovery

If a saved draft cannot be parsed or validated, the workspace leaves the original local-storage value untouched and prepares a fresh draft in memory. Saving or opening a preview then requires an explicit confirmation before replacing the preserved value. When the original raw value is available, an **Export preserved saved data** action downloads it unchanged as a text file before replacement. Exporting the fresh draft does not overwrite the saved value.

## Use

Open lesson-authoring.html through the local Hiwar server or development preview. Edit the lesson structure, save locally, or export a JSON draft for editorial review. Import accepts only the same lesson ID with a new content version and unapproved draft state.

Automated tests verify the data contract and fail-closed boundaries; they do not establish pedagogical or Arabic correctness.
