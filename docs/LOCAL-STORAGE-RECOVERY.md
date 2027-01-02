# Hiwar local storage recovery contract

**Status:** Implemented API contract and automated tests; browser/device verification remains outstanding.

## Read outcomes

The review store and lesson-progress store expose `loadResult(...)` with four explicit outcomes:

- `found`: a validated record for the exact lesson and content version is returned as a copy.
- `missing`: no record exists for that lesson version.
- `corrupt`: saved JSON or the selected record cannot be validated.
- `unavailable`: browser storage cannot be accessed.

The existing `load(...)` methods remain available for compatibility and return the record or `null`. New recovery-aware code should use `loadResult(...)` so that missing data is not confused with damaged or inaccessible data.

## Preservation rules

- A read failure never clears, repairs, or rewrites the stored value.
- A corrupt or unavailable progress store starts only an in-memory session; the lesson runner disables persistence for that session and will not overwrite the original value.
- Review authoring is blocked when the selected saved review is corrupt or storage is unavailable. The prototype does not silently create a replacement.
- A missing record is a normal first-use state.
- Storage write failures continue to propagate to the calling UI; success must not be shown when `setItem` fails.

## Privacy and limits

These stores remain local to the browser/device. They are not authenticated, synchronised, tamper-resistant, or a substitute for institutional records. This contract does not provide automatic backup or data recovery after browser data has already been deleted.

## Verification

Automated tests cover the four read outcomes, exact lesson-version matching, defensive copies, and prevention of writes over corrupt or inaccessible progress. These tests do not replace manual browser/device testing.
