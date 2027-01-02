# Hiwar educator review workspace — prototype

**Status:** Development prototype. Not an institutional review or approval system.

## Purpose

The educator-review.html page provides a browser interface over the versioned lesson-review workflow. It loads the selected lesson JSON, creates or loads a review record, records the four required review scopes, tracks findings and resolutions, records a decision, and imports/exports a portable JSON record.

## Current boundaries

- Review records are stored in browser local storage only.
- Reviewer identity and qualifications are self-declared and are not verified.
- Local records are editable and are not tamper-resistant or an authoritative audit trail.
- Import checks the review schema, lesson ID and exact content version.
- Exported JSON may be edited outside Hiwar; re-import validates its structure but cannot prove its provenance.
- The interface does not change lesson content, publication flags, curriculum metadata or learner access.
- A recorded approval is not a release authorisation. Production release requires independently verified reviewer identity/qualification, server-side access control, tamper-evident audit history, controlled content revisions, and a separate authorised release action.

## Use

Open educator-review.html through the Hiwar local server or a hosted development preview. Create a review using the reviewer's own details, update each scope with evidence, add findings, document resolutions, and record the decision. Save/export the record as needed.

Do not enter confidential learner data. Do not use this prototype to represent that a real educator has reviewed or approved the lesson.
