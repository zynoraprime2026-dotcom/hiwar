/* Hiwar Stage 0 lesson player — reads the structured lesson contract.
 * Unreviewed content is fail-closed: this player can preview the lesson
 * sequence, but it cannot expose activities or claim lesson completion.
 */
(function () {
  "use strict";

  const LESSON_URL = "./docs/lessons/stage-0-writing-direction-and-letter-shapes.json";
  const PROGRESS_KEY = "hiwar_stage0_preview_v1";
  const HIDE_WHEN_OPEN = [
    "controls-bar", "learning-path", "stage0-launch", "learning-pillars",
    "chat", "repeat-panel", "dict-panel", "composer"
  ];
  let lesson = null;
  let stepIndex = 0;
  let visited = new Set();
  let previousVisibility = new Map();
  let playerOpen = false;

  const byId = (id) => document.getElementById(id);

  function safeReadProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
      if (Number.isInteger(value.stepIndex) && value.stepIndex >= 0) stepIndex = value.stepIndex;
      if (Array.isArray(value.visited)) visited = new Set(value.visited.filter(Number.isInteger));
    } catch (_) {
      stepIndex = 0;
      visited = new Set();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        stepIndex,
        visited: [...visited],
        updatedAt: new Date().toISOString(),
        status: "preview_only_not_lesson_completion"
      }));
    } catch (_) {
      // The lesson remains usable in this session if browser storage is unavailable.
    }
  }

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }

  function setStatus(message, kind) {
    const status = byId("stage0-status");
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind || "info";
  }

  function renderStep() {
    if (!lesson || !lesson.lesson_flow.length) return;
    stepIndex = Math.max(0, Math.min(stepIndex, lesson.lesson_flow.length - 1));
    const step = lesson.lesson_flow[stepIndex];
    visited.add(stepIndex);
    saveProgress();

    byId("stage0-step-count").textContent = "Step " + (stepIndex + 1) + " of " + lesson.lesson_flow.length;
    byId("stage0-progress-fill").style.width = (((stepIndex + 1) / lesson.lesson_flow.length) * 100) + "%";
    byId("stage0-progress").setAttribute("aria-valuenow", String(Math.round(((stepIndex + 1) / lesson.lesson_flow.length) * 100)));
    byId("stage0-step-title").textContent = step.title;
    byId("stage0-step-purpose").textContent = step.purpose;
    byId("stage0-learner-action").textContent = step.learner_action;
    byId("stage0-content-slot").textContent = "Content status: awaiting educator review";
    byId("stage0-activity-lock").textContent =
      "This activity is not available yet. Its Arabic examples, instructions and answer key must be reviewed before it can be used.";
    byId("stage0-visited").textContent = visited.size + " of " + lesson.lesson_flow.length + " steps explored in preview";
    byId("stage0-prev").disabled = stepIndex === 0;
    byId("stage0-next").disabled = false;
    byId("stage0-next").textContent = stepIndex === lesson.lesson_flow.length - 1 ? "Finish preview" : "Next step";
    byId("stage0-next").setAttribute("aria-label", stepIndex === lesson.lesson_flow.length - 1 ? "Finish lesson preview" : "Go to next lesson step");
    setStatus("Preview only. Exploring these steps does not count as completing the Arabic lesson.", "warning");
  }

  async function loadLesson() {
    if (lesson) return true;
    try {
      const response = await fetch(LESSON_URL, { cache: "no-store" });
      if (!response.ok) throw new Error("Lesson data could not be loaded.");
      const data = await response.json();
      if (data.product !== "Hiwar" ||
          data.content_status !== "draft_structure_only" ||
          data.publication?.enabled !== false ||
          data.review_record?.status !== "not_reviewed" ||
          !Array.isArray(data.lesson_flow) || !data.lesson_flow.length) {
        throw new Error("The lesson is not in the expected unpublished review state.");
      }
      lesson = data;
      return true;
    } catch (error) {
      setStatus(error.message || "The lesson preview is unavailable. Please try again.", "error");
      return false;
    }
  }

  function openPlayer() {
    if (playerOpen) return;
    safeReadProgress();
    previousVisibility.clear();
    HIDE_WHEN_OPEN.forEach((id) => {
      const el = byId(id);
      if (!el) return;
      previousVisibility.set(id, el.classList.contains("hidden"));
      el.classList.add("hidden");
    });
    byId("stage0-player").classList.remove("hidden");
    playerOpen = true;
    document.body.classList.add("stage0-player-open");
    loadLesson().then((ok) => {
      if (!ok) return;
      if (stepIndex >= lesson.lesson_flow.length) stepIndex = 0;
      renderStep();
      byId("stage0-step-title").focus({ preventScroll: true });
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function closePlayer() {
    if (!playerOpen) return;
    byId("stage0-player").classList.add("hidden");
    previousVisibility.forEach((wasHidden, id) => {
      const el = byId(id);
      if (!el) return;
      el.classList.toggle("hidden", wasHidden);
    });
    previousVisibility.clear();
    playerOpen = false;
    document.body.classList.remove("stage0-player-open");
    byId("btn-stage0-open")?.focus({ preventScroll: true });
  }

  function nextStep() {
    if (!lesson) return;
    if (stepIndex >= lesson.lesson_flow.length - 1) {
      setStatus("Preview finished. The lesson remains unpublished pending educator review.", "warning");
      byId("stage0-next").disabled = true;
      return;
    }
    stepIndex += 1;
    renderStep();
    byId("stage0-step-title").focus({ preventScroll: true });
  }

  function previousStep() {
    if (stepIndex <= 0) return;
    stepIndex -= 1;
    renderStep();
    byId("stage0-step-title").focus({ preventScroll: true });
  }

  function init() {
    byId("btn-stage0-open")?.addEventListener("click", openPlayer);
    byId("btn-stage0-close")?.addEventListener("click", closePlayer);
    byId("stage0-prev")?.addEventListener("click", previousStep);
    byId("stage0-next")?.addEventListener("click", nextStep);
    document.addEventListener("keydown", (event) => {
      if (playerOpen && event.key === "Escape") closePlayer();
    });
    safeReadProgress();
    byId("stage0-launch-progress").textContent = visited.size
      ? visited.size + " of 5 preview steps explored on this device"
      : "A short, guided introduction to the Arabic script";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
