/* Hiwar reusable exercise engine.
 * Content is supplied separately and must pass the lesson publication gate.
 * This module contains mechanics only; it does not provide Arabic teaching content.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarExercises = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const TYPES = new Set(["recognition", "matching", "sorting"]);

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }

  function validateExercise(exercise) {
    assert(exercise && typeof exercise === "object", "Exercise must be an object.");
    assert(typeof exercise.id === "string" && exercise.id.trim(), "Exercise needs an id.");
    assert(TYPES.has(exercise.type), "Unsupported exercise type.");
    assert(typeof exercise.prompt === "string" && exercise.prompt.trim(), "Exercise needs a prompt.");
    assert(Array.isArray(exercise.hints), "Exercise hints must be an array.");

    if (exercise.type === "recognition") {
      assert(Array.isArray(exercise.options) && exercise.options.length >= 2, "Recognition needs at least two options.");
      assert(exercise.options.every((option) => option && option.id && typeof option.label === "string"), "Recognition options need ids and labels.");
      assert(new Set(exercise.options.map((option) => option.id)).size === exercise.options.length, "Recognition option ids must be unique.");
      assert(exercise.options.some((option) => option.id === exercise.answerId), "Recognition answer must reference an option.");
    }

    if (exercise.type === "matching") {
      assert(Array.isArray(exercise.leftItems) && exercise.leftItems.length > 0, "Matching needs left items.");
      assert(Array.isArray(exercise.rightItems) && exercise.rightItems.length > 0, "Matching needs right items.");
      assert(Array.isArray(exercise.pairs) && exercise.pairs.length === exercise.leftItems.length, "Matching needs one pair per left item.");
      const leftIds = new Set(exercise.leftItems.map((item) => item.id));
      const rightIds = new Set(exercise.rightItems.map((item) => item.id));
      assert(leftIds.size === exercise.leftItems.length && rightIds.size === exercise.rightItems.length, "Matching item ids must be unique.");
      assert(exercise.pairs.every((pair) => leftIds.has(pair.leftId) && rightIds.has(pair.rightId)), "Matching pairs must reference existing items.");
      assert(new Set(exercise.pairs.map((pair) => pair.leftId)).size === exercise.pairs.length, "Matching left items may only appear once.");
    }

    if (exercise.type === "sorting") {
      assert(Array.isArray(exercise.groups) && exercise.groups.length >= 2, "Sorting needs at least two groups.");
      assert(Array.isArray(exercise.items) && exercise.items.length > 0, "Sorting needs items.");
      const groupIds = new Set(exercise.groups.map((group) => group.id));
      assert(groupIds.size === exercise.groups.length && exercise.items.every((item) => item.id && groupIds.has(item.groupId)), "Sorting items must reference valid groups.");
      assert(new Set(exercise.items.map((item) => item.id)).size === exercise.items.length, "Sorting item ids must be unique.");
    }
    return true;
  }

  function createSession(exercises) {
    assert(Array.isArray(exercises) && exercises.length > 0, "A session needs at least one exercise.");
    exercises.forEach(validateExercise);
    assert(new Set(exercises.map((item) => item.id)).size === exercises.length, "Exercise ids must be unique.");
    return {
      exercises: exercises.map((exercise) => ({
        ...JSON.parse(JSON.stringify(exercise)),
        attempts: 0,
        hintsUsed: 0,
        completed: false,
        lastAnswerCorrect: null
      })),
      createdAt: new Date().toISOString()
    };
  }

  function findExercise(session, exerciseId) {
    assert(session && Array.isArray(session.exercises), "Invalid exercise session.");
    const exercise = session.exercises.find((item) => item.id === exerciseId);
    assert(exercise, "Exercise not found.");
    return exercise;
  }

  function isCorrect(exercise, response) {
    if (exercise.type === "recognition") return response === exercise.answerId;
    if (exercise.type === "matching") {
      if (!response || typeof response !== "object" || Array.isArray(response)) return false;
      return exercise.pairs.every((pair) => response[pair.leftId] === pair.rightId) &&
        Object.keys(response).length === exercise.pairs.length;
    }
    if (exercise.type === "sorting") {
      if (!response || typeof response !== "object" || Array.isArray(response)) return false;
      return exercise.items.every((item) => response[item.id] === item.groupId) &&
        Object.keys(response).length === exercise.items.length;
    }
    return false;
  }

  function submitAnswer(session, exerciseId, response) {
    const exercise = findExercise(session, exerciseId);
    exercise.attempts += 1;
    exercise.lastAnswerCorrect = isCorrect(exercise, response);
    if (exercise.lastAnswerCorrect) exercise.completed = true;
    return {
      correct: exercise.lastAnswerCorrect,
      completed: exercise.completed,
      attempts: exercise.attempts,
      canRetry: !exercise.completed
    };
  }

  function requestHint(session, exerciseId) {
    const exercise = findExercise(session, exerciseId);
    if (exercise.completed) return { available: false, reason: "completed", hint: null };
    const hint = exercise.hints[exercise.hintsUsed];
    if (typeof hint !== "string" || !hint.trim()) {
      return { available: false, reason: "no_more_hints", hint: null };
    }
    exercise.hintsUsed += 1;
    return { available: true, hint, hintsUsed: exercise.hintsUsed };
  }

  function getProgress(session) {
    assert(session && Array.isArray(session.exercises), "Invalid exercise session.");
    const total = session.exercises.length;
    const completed = session.exercises.filter((item) => item.completed).length;
    return {
      total,
      completed,
      remaining: total - completed,
      attempts: session.exercises.reduce((sum, item) => sum + item.attempts, 0),
      hintsUsed: session.exercises.reduce((sum, item) => sum + item.hintsUsed, 0),
      allCompleted: completed === total
    };
  }

  return Object.freeze({ validateExercise, createSession, submitAnswer, requestHint, getProgress });
});
