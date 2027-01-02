/* Hiwar exercise UI — accessible, content-agnostic rendering.
 * This module renders only exercise data supplied by a caller. It does not
 * contain Arabic content and does not decide whether a lesson is publishable.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HiwarExerciseUI = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function buildResponse(exercise, selections) {
    if (!exercise || !selections || typeof selections !== "object") return null;
    if (exercise.type === "recognition") return selections.choiceId || null;
    if (exercise.type === "matching") {
      const response = {};
      for (const item of exercise.leftItems || []) {
        if (!selections[item.id]) return null;
        response[item.id] = selections[item.id];
      }
      return response;
    }
    if (exercise.type === "sorting") {
      const response = {};
      for (const item of exercise.items || []) {
        if (!selections[item.id]) return null;
        response[item.id] = selections[item.id];
      }
      return response;
    }
    return null;
  }

  function renderExercise(container, session, exerciseId, options = {}) {
    if (!container || !container.ownerDocument) throw new Error("An exercise container is required.");
    const engine = options.engine || (typeof globalThis !== "undefined" && globalThis.HiwarExercises);
    if (!engine) throw new Error("The Hiwar exercise engine is unavailable.");
    const exercise = session?.exercises?.find((item) => item.id === exerciseId);
    if (!exercise) throw new Error("Exercise not found in this session.");

    const doc = container.ownerDocument;
    const make = (tag, className, value) => {
      const element = doc.createElement(tag);
      if (className) element.className = className;
      if (value !== undefined) element.textContent = value;
      return element;
    };
    const selections = {};
    const root = make("section", "hiwar-exercise");
    root.setAttribute("aria-labelledby", "hiwar-exercise-prompt");
    const prompt = make("h3", "hiwar-exercise-prompt", exercise.prompt);
    prompt.id = "hiwar-exercise-prompt";
    root.append(prompt);

    const controls = make("div", "hiwar-exercise-controls");
    if (exercise.type === "recognition") {
      controls.setAttribute("role", "group");
      controls.setAttribute("aria-label", "Answer choices");
      for (const option of exercise.options) {
        const choice = make("button", "hiwar-exercise-choice", option.label);
        choice.type = "button";
        choice.setAttribute("aria-pressed", "false");
        choice.addEventListener("click", () => {
          selections.choiceId = option.id;
          for (const button of controls.querySelectorAll("button")) {
            button.setAttribute("aria-pressed", String(button === choice));
          }
        });
        controls.append(choice);
      }
    } else {
      const items = exercise.type === "matching" ? exercise.leftItems : exercise.items;
      const choices = exercise.type === "matching" ? exercise.rightItems : exercise.groups;
      for (const item of items) {
        const label = make("label", "hiwar-exercise-row");
        label.append(make("span", "hiwar-exercise-item", item.label));
        const select = make("select", "hiwar-exercise-select");
        select.setAttribute("aria-label", item.label);
        const placeholder = make("option", "", "Choose an option");
        placeholder.value = "";
        select.append(placeholder);
        for (const choice of choices) {
          const option = make("option", "", choice.label);
          option.value = choice.id;
          select.append(option);
        }
        select.addEventListener("change", () => { selections[item.id] = select.value; });
        label.append(select);
        controls.append(label);
      }
    }
    root.append(controls);

    const actions = make("div", "hiwar-exercise-actions");
    const submit = make("button", "hiwar-exercise-submit", "Check answer");
    submit.type = "button";
    const hintButton = make("button", "hiwar-exercise-hint", "Show a hint");
    hintButton.type = "button";
    const feedback = make("p", "hiwar-exercise-feedback", "");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    const hintText = make("p", "hiwar-exercise-hint-text", "");
    hintText.setAttribute("aria-live", "polite");

    submit.addEventListener("click", () => {
      const response = buildResponse(exercise, selections);
      if (response === null) {
        feedback.textContent = "Please answer each part before checking.";
        return;
      }
      const result = engine.submitAnswer(session, exerciseId, response);
      feedback.textContent = result.correct
        ? "Correct. This activity is complete."
        : "Not quite. Review the prompt and try again.";
      if (result.completed) {
        submit.disabled = true;
        hintButton.disabled = true;
        for (const control of controls.querySelectorAll("button, select")) control.disabled = true;
      }
      options.onProgress?.(engine.getProgress(session), result);
    });

    hintButton.addEventListener("click", () => {
      const result = engine.requestHint(session, exerciseId);
      hintText.textContent = result.available ? result.hint :
        result.reason === "completed" ? "This activity is already complete." : "No more hints are available.";
      options.onProgress?.(engine.getProgress(session), result);
    });

    actions.append(submit, hintButton);
    root.append(actions, feedback, hintText);
    if (exercise.completed) {
      submit.disabled = true;
      hintButton.disabled = true;
      for (const control of controls.querySelectorAll("button, select")) control.disabled = true;
      feedback.textContent = "This activity is already complete.";
    }
    container.replaceChildren(root);
    return { root, exercise, selections };
  }

  return Object.freeze({ buildResponse, renderExercise });
});
