# Reusable exercise renderer

**Status:** implementation foundation; not yet connected to learner-facing lessons.

Hiwar now has two separate browser modules:

- `js/exercises.js` owns exercise validation, session state, answer checking, retries, hints and aggregate activity progress.
- `js/exercise-ui.js` renders the three supported activity types (recognition, matching and sorting) with native controls, accessible labels and live feedback.

The renderer receives exercise definitions from its caller. It does not include Arabic teaching content, decide curriculum order, approve a lesson, or publish content. Text is inserted through DOM text properties rather than HTML parsing.

## Integration contract

A caller must first create a validated session with `HiwarExercises.createSession(exercises)`, then call:

```js
HiwarExerciseUI.renderExercise(container, session, exerciseId, {
  onProgress(progress, result) {
    // The caller decides how to present or persist progress.
  }
});
```

The renderer supports:

- recognition: select one answer;
- matching: choose a partner for each left-side item;
- sorting: assign each item to a group;
- learner-requested hints;
- retry after an incorrect answer;
- completion feedback and a progress callback.

The renderer does not persist learner data. A future lesson integration must define and test a versioned, local-only progress record before it stores activity sessions.

## Publication boundary

The renderer is loaded as an application capability, but no unreviewed lesson content is passed to it. The Stage 0 pilot remains `draft_structure_only`, publication disabled and `not_reviewed`. Do not connect an exercise definition to a learner-facing lesson until the lesson's required content, answer keys, instructions and accessibility text have been reviewed by the appropriate qualified human reviewer and the release process is explicitly approved.

Automated tests verify mechanics and response assembly using neutral fixtures only. They do not validate Arabic language content, pedagogy, dialect/register, or learner proficiency.
