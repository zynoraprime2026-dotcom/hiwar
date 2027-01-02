/* ================================================================
   Hiwar (حوار) — Arabic Conversation Tutor
   Chat UI, AI tutor (OpenAI-compatible API), voice in/out,
   listen & repeat with transcript matching, dialects,
   tap-to-learn vocabulary, quizzes, transliteration,
   streak + mistake tracking. All state in localStorage.
   ================================================================ */

"use strict";

/* ---------------- State ---------------- */
const APP_VERSION = "3.6.1";

const LS = {
  settings: "hiwar_settings",
  streak: "hiwar_streak",
  mistakes: "hiwar_mistakes",
  history: "hiwar_history",
  vocab: "hiwar_vocab",
  goal: "hiwar_goal",
  learningPath: "hiwar_learning_path",
  reflections: "hiwar_lesson_reflections",
  vocabReview: "hiwar_vocab_review",
};

const state = {
  settings: {
    baseUrl: "https://openrouter.ai/api/v1",
    apiKey: "",
    tutorAvailable: false,
    model: "openai/gpt-4o-mini",
    tts: true,
    goal: 10,
    supportLanguage: "en",
    showTranslations: true,
    showTransliteration: false,
  },
  scenario: "greetings",
  level: "intermediate",
  dialect: "msa",
  mode: "chat", // chat | repeat
  translations: true,
  translit: false,
  messages: [], // {role, ar, en, tr, feedback}
  busy: false,
  listening: false,
  session: { messages: 0, mistakes: 0, vocab: 0, startedAt: Date.now() },
};

/* One scenario list for both modes: guided practice and the AI tutor
   read the same definitions, so labels and levels never drift apart. */
const SCENARIOS = Object.fromEntries(
  Object.entries((window.HiwarGuided && window.HiwarGuided.scenes) || {}).map(([key, scene]) => [
    key,
    {
      label: scene.label || scene.title,
      level: scene.level || "beginner",
      opener: scene.ai?.opener || "",
      en: scene.ai?.en || "",
      brief: scene.ai?.brief || "",
    },
  ])
);

const LEVEL_GUIDE = {
  beginner: "The user is a BEGINNER. Use only very simple sentences (under 8 words), high-frequency vocabulary, and full vocalization (tashkeel) on every word.",
  intermediate: "The user is INTERMEDIATE. Use natural everyday vocabulary and varied sentence structures. Occasional idioms are fine if explained.",
  advanced: "The user is ADVANCED. Use rich, natural Arabic including idioms, nuanced expressions, and more complex structures.",
};

const DIALECT_GUIDE = {
  msa: "Speak Modern Standard Arabic (فصحى) only.",
  egyptian: "Speak Egyptian colloquial Arabic (العامية المصرية) — everyday Cairene Egyptian.",
  levantine: "Speak Levantine colloquial Arabic (العامية الشامية) — everyday Syrian/Lebanese/Jordanian style.",
};

const SR_LOCALE = { msa: "ar-SA", egyptian: "ar-EG", levantine: "ar-LB" };

/* ---------------- Utilities ---------------- */
const $ = (id) => document.getElementById(id);

function loadLS(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v !== null ? v : fallback;
  } catch {
    return fallback;
  }
}
let storageWarningShown = false;
function saveLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    if (!storageWarningShown && typeof document !== "undefined" && document.body) {
      storageWarningShown = true;
      showToast("Hiwar could not save some learning data on this device. Export a backup and check available browser storage.");
    }
    return false;
  }
}

function loadSettings() {
  const s = loadLS(LS.settings, null);
  if (s && typeof s === "object" && !Array.isArray(s)) Object.assign(state.settings, s);
  const preferences = window.HiwarLearnerPreferences?.normalize(state.settings);
  if (preferences) Object.assign(state.settings, preferences);
  state.translations = state.settings.showTranslations;
  state.translit = state.settings.showTransliteration;
}
function saveSettings() { saveLS(LS.settings, state.settings); }

/* Keep the first-run choices and the main controls in sync. A returning
   learner may have changed level or goal since the welcome dialog was shown. */
function syncWelcomePreferences() {
  document.querySelectorAll("#welcome-level button").forEach((button) => {
    button.classList.toggle("on", button.dataset.level === state.level);
  });
  document.querySelectorAll("#welcome-goal button").forEach((button) => {
    button.classList.toggle("on", Number(button.dataset.goal) === state.settings.goal);
  });
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* ---------------- Streak ---------------- */
function getStreak() {
  return loadLS(LS.streak, { days: 0, lastDate: null });
}
function touchStreak() {
  const today = new Date().toISOString().slice(0, 10);
  const st = getStreak();
  if (st.lastDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  st.days = st.lastDate === yesterday ? st.days + 1 : 1;
  st.lastDate = today;
  saveLS(LS.streak, st);
  renderStreak();
}
function renderStreak() {
  $("streak-count").textContent = getStreak().days;
}

/* ---------------- Daily goal ---------------- */
function getGoalProgress() {
  const today = new Date().toISOString().slice(0, 10);
  const p = loadLS(LS.goal, { date: today, count: 0 });
  if (p.date !== today) return { date: today, count: 0 };
  return p;
}
function renderGoalChip() {
  const p = getGoalProgress();
  $("goal-count").textContent = Math.min(p.count, state.settings.goal) + "/" + state.settings.goal;
  $("goal-chip")?.classList.toggle("done", p.count >= state.settings.goal);
}

/* ---------------- Personal learning path ---------------- */
function getLearningPath() {
  const saved = loadLS(LS.learningPath, { completed: [] });
  const completed = Array.isArray(saved?.completed)
    ? [...new Set(saved.completed.filter((key) => typeof key === "string" && SCENARIOS[key] && window.HiwarGuided?.scenes?.[key]))]
    : [];
  return { completed };
}

function recordGuidedCompletion(sceneKey) {
  if (!SCENARIOS[sceneKey] || !window.HiwarGuided?.scenes?.[sceneKey]) return;
  const progress = getLearningPath();
  if (!progress.completed.includes(sceneKey)) {
    progress.completed.push(sceneKey);
    saveLS(LS.learningPath, progress);
  }
  renderLearningPath();
}

function getGuidedReflections() {
  const saved = loadLS(LS.reflections, {});
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
  const allowed = new Set(["confident", "practise", "review"]);
  return Object.fromEntries(Object.entries(saved).filter(([key, value]) =>
    SCENARIOS[key] && window.HiwarGuided?.scenes?.[key] &&
    value && allowed.has(value.rating) && typeof value.updatedAt === "string"
  ));
}

function getGuidedReflection(sceneKey) {
  if (!SCENARIOS[sceneKey]) return null;
  return getGuidedReflections()[sceneKey]?.rating || null;
}

function recordGuidedReflection(sceneKey, rating) {
  if (!SCENARIOS[sceneKey] || !window.HiwarGuided?.scenes?.[sceneKey] ||
      !["confident", "practise", "review"].includes(rating)) return;
  const reflections = getGuidedReflections();
  reflections[sceneKey] = { rating, updatedAt: new Date().toISOString() };
  saveLS(LS.reflections, reflections);
}

function renderLearningPath() {
  const panel = $("learning-path");
  if (!panel) return;
  const lessons = Object.entries(SCENARIOS).filter(([key, scene]) =>
    key !== "free" && scene.level === state.level && window.HiwarGuided?.scenes?.[key]
  );
  const progress = getLearningPath();
  const completed = lessons.filter(([key]) => progress.completed.includes(key)).length;
  const next = lessons.find(([key]) => !progress.completed.includes(key)) || lessons[0];
  const total = lessons.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  $("learning-path-level").textContent = state.level[0].toUpperCase() + state.level.slice(1) + " learning path";
  $("learning-path-count").textContent = completed + " of " + total + " lessons completed";
  $("learning-path-fill").style.width = percent + "%";
  $("learning-path-bar").setAttribute("aria-valuenow", String(percent));
  $("learning-path-next").textContent = completed === total && total
    ? "Review: " + (next?.[1].label || "a lesson")
    : "Continue: " + (next?.[1].label || "choose a lesson");
  $("learning-path-next").disabled = !next;
  $("learning-path-next").dataset.scene = next?.[0] || "";
  $("learning-path-status").textContent = total
    ? (completed === total ? "You have completed this level's guided lessons. Revisit any lesson to keep practising." : "Your next recommended lesson is ready. You can still choose any scene from the menu.")
    : "No guided lessons are available for this level yet.";
}
function touchGoal() {
  const p = getGoalProgress();
  p.count += 1;
  saveLS(LS.goal, p);
  renderGoalChip();
  const done = p.count >= state.settings.goal;
  $("goal-chip")?.classList.toggle("done", done);
  if (p.count === state.settings.goal) showToast("🎯 Daily goal reached — great work!");
}
function showToast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add("show"), 30);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3800);
}

/* ---------------- Mistakes & vocabulary ---------------- */
function getMistakes() { return loadLS(LS.mistakes, []); }
function recordMistake(userText, note) {
  const mistakes = getMistakes();
  const norm = userText.trim().slice(0, 120);
  const existing = mistakes.find((m) => m.ar === norm);
  if (existing) {
    existing.count += 1;
    existing.note = note;
    existing.date = new Date().toISOString();
  } else {
    mistakes.unshift({ ar: norm, note, count: 1, date: new Date().toISOString() });
  }
  saveLS(LS.mistakes, mistakes.slice(0, 40));
  state.session.mistakes += 1;
}
function getVocab() { return loadLS(LS.vocab, []); }
/* ---------------- Local vocabulary review schedule ----------------
   A deliberately simple learner-controlled schedule, not a validated
   spaced-repetition algorithm. Review state stays on this device. */
function getVocabReviewState() {
  const raw = loadLS(LS.vocabReview, {});
  const stateMap = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const words = new Set(getVocab().map((v) => v.word));
  const clean = {};
  for (const [word, item] of Object.entries(stateMap)) {
    if (!words.has(word) || !item || typeof item !== "object") continue;
    const nextAt = Number(item.nextAt);
    const reviews = Number(item.reviews);
    const interval = Number(item.interval);
    clean[word] = {
      nextAt: Number.isFinite(nextAt) && nextAt > 0 ? nextAt : 0,
      reviews: Number.isSafeInteger(reviews) && reviews > 0 ? reviews : 0,
      interval: [1, 3, 7, 14].includes(interval) ? interval : 0,
      lastReviewed: typeof item.lastReviewed === "string" ? item.lastReviewed : "",
    };
  }
  return clean;
}
function getDueVocabulary() {
  const now = Date.now();
  const review = getVocabReviewState();
  return getVocab().filter((word) => !review[word.word] || review[word.word].nextAt <= now);
}
function recordVocabularyReview(word, remembered) {
  const review = getVocabReviewState();
  const previous = review[word] || { reviews: 0, interval: 0 };
  const intervals = [1, 3, 7, 14];
  const interval = remembered
    ? intervals[Math.min(intervals.indexOf(previous.interval) + 1, intervals.length - 1)]
    : 0;
  const nextAt = remembered
    ? Date.now() + interval * 24 * 60 * 60 * 1000
    : Date.now() + 10 * 60 * 1000;
  review[word] = {
    reviews: previous.reviews + 1,
    interval,
    nextAt,
    lastReviewed: new Date().toISOString(),
  };
  saveLS(LS.vocabReview, review);
}
function startVocabularyReview() {
  const vocab = getVocab();
  if (!vocab.length) {
    alert("Save a few Arabic words or phrases to your vocabulary before starting a review.");
    return;
  }
  quiz.type = "review";
  quiz.items = shuffle(getDueVocabulary());
  quiz.idx = 0;
  quiz.score = 0;
  showQuizArea();
  $("quiz-word").classList.remove("quiz-word-en");
  $("quiz-next").classList.add("hidden");
  if (!quiz.items.length) {
    $("quiz-progress").textContent = "Vocabulary review";
    $("quiz-word").textContent = "";
    $("quiz-options").innerHTML = "";
    $("quiz-feedback").textContent = "";
    $("quiz-done").classList.remove("hidden");
    const next = Object.values(getVocabReviewState())
      .map((item) => item.nextAt).filter((time) => time > Date.now()).sort((a, b) => a - b)[0];
    $("quiz-done").textContent = next
      ? "You are up to date. Your next scheduled review is " + new Date(next).toLocaleString() + "."
      : "You are up to date. New saved words will appear here when they are due.";
    return;
  }
  renderVocabularyReviewCard();
}
function renderVocabularyReviewCard() {
  const item = quiz.items[quiz.idx];
  $("quiz-progress").textContent = "Review " + (quiz.idx + 1) + " / " + quiz.items.length;
  $("quiz-word").textContent = item.word;
  $("quiz-feedback").textContent = "Try to remember the meaning before revealing it.";
  $("quiz-feedback").className = "quiz-feedback";
  $("quiz-options").innerHTML = "";
  $("quiz-next").classList.add("hidden");
  $("quiz-done").classList.add("hidden");
  const reveal = document.createElement("button");
  reveal.className = "quiz-option";
  reveal.textContent = "👁 Reveal meaning";
  reveal.addEventListener("click", () => {
    if (reveal.dataset.revealed) return;
    reveal.dataset.revealed = "1";
    reveal.textContent = item.meaning;
    reveal.classList.add("revealed");
    $("quiz-feedback").textContent = item.sentence
      ? "Example / transliteration: " + item.sentence
      : "How well did you remember it?";
    const actions = document.createElement("div");
    actions.className = "review-rating-actions";
    const again = document.createElement("button");
    again.className = "quiz-option";
    again.textContent = "Practise again · 10 min";
    const remembered = document.createElement("button");
    remembered.className = "quiz-option";
    remembered.textContent = "I remembered · schedule next review";
    const rate = (known) => {
      recordVocabularyReview(item.word, known);
      if (known) quiz.score += 1;
      quiz.idx += 1;
      if (quiz.idx < quiz.items.length) renderVocabularyReviewCard();
      else finishVocabularyReview();
    };
    again.addEventListener("click", () => rate(false));
    remembered.addEventListener("click", () => rate(true));
    actions.append(again, remembered);
    $("quiz-options").appendChild(actions);
  });
  $("quiz-options").appendChild(reveal);
}
function finishVocabularyReview() {
  $("quiz-word").textContent = "";
  $("quiz-options").innerHTML = "";
  $("quiz-feedback").textContent = "";
  $("quiz-done").classList.remove("hidden");
  $("quiz-done").innerHTML =
    '<p class="quiz-score">' + quiz.score + " / " + quiz.items.length + " remembered</p>" +
    '<p class="quiz-msg">Review complete. Words marked “Practise again” return after 10 minutes; remembered words move through simple 1, 3, 7 and 14 day intervals.</p>';
  $("quiz-next").classList.add("hidden");
}

function saveVocabWord(word, meaning, sentence) {
  const vocab = getVocab();
  const norm = word.trim();
  if (vocab.some((v) => v.word === norm)) return false;
  vocab.unshift({ word: norm, meaning, sentence: sentence || "", date: new Date().toISOString(), seen: 1 });
  saveLS(LS.vocab, vocab.slice(0, 200));
  state.session.vocab += 1;
  return true;
}

/* ---------------- Study modal (mistakes + vocab lists) ---------------- */
function renderStudyLists() {
  // mistakes
  const mistakes = getMistakes();
  const mWrap = $("mistakes-list");
  $("mistakes-n").textContent = mistakes.length;
  mWrap.innerHTML = "";
  if (!mistakes.length) {
    mWrap.innerHTML = '<p class="empty-note">No mistakes recorded yet. Practice more — mistakes are how we learn! 🌱</p>';
  } else {
    for (const m of mistakes.slice(0, 15)) {
      const card = document.createElement("div");
      card.className = "mistake-card";
      card.innerHTML = `<div class="m-count">× ${m.count}</div>
        <div class="m-ar">${escapeHtml(m.ar)}</div>
        <div class="m-note">${escapeHtml(m.note)}</div>`;
      mWrap.appendChild(card);
    }
  }
  // vocabulary
  const vocab = getVocab();
  const dueCount = getDueVocabulary().length;
  const reviewButton = $("btn-vocab-review");
  if (reviewButton) reviewButton.textContent = "🧠 Vocabulary review (" + dueCount + " due)";
  const vWrap = $("vocab-list");
  $("vocab-n").textContent = vocab.length;
  vWrap.innerHTML = "";
  if (!vocab.length) {
    vWrap.innerHTML = '<p class="empty-note">Tap any word in the tutor\'s replies to look it up and save it here.</p>';
  } else {
    for (const v of vocab.slice(0, 30)) {
      const card = document.createElement("div");
      card.className = "mistake-card";
      card.innerHTML = `<div class="m-ar">${escapeHtml(v.word)}
          <button class="word-del" data-word="${escapeHtml(v.word)}" title="Remove">×</button></div>
        <div class="m-note">${escapeHtml(v.meaning)}</div>
        ${v.sentence ? `<div class="m-example">${escapeHtml(v.sentence)}</div>` : ""}`;
      vWrap.appendChild(card);
    }
    vWrap.querySelectorAll(".word-del").forEach((b) =>
      b.addEventListener("click", () => {
        const w = b.dataset.word;
        saveLS(LS.vocab, getVocab().filter((v) => v.word !== w));
        renderStudyLists();
      })
    );
  }
}

/* ---------------- Quizzes ---------------- */
const quiz = { type: null, items: [], idx: 0, score: 0, order: [], front: true };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Saved words first; the built-in dictionary fills in so a first-time
   visitor can still practise instead of hitting an empty quiz. */
function quizPool() {
  const vocab = getVocab().map((v) => ({ word: v.word, meaning: v.meaning, saved: true }));
  const saved = new Set(vocab.map((v) => v.word));
  const extra = (typeof DICTIONARY !== "undefined" ? DICTIONARY : [])
    .map((d) => ({
      word: d.ar,
      meaning: (DICT_POS[d.pos] || d.pos) + ": " + d.en,
      saved: false,
    }))
    .filter((d) => !saved.has(d.word));
  return { vocab, extra };
}

function startVocabQuiz() {
  const { vocab, extra } = quizPool();
  quiz.type = "vocab";
  quiz.fromDictionary = vocab.length < 4;
  quiz.items = quiz.fromDictionary
    ? shuffle([...vocab, ...extra]).slice(0, 8)
    : shuffle(vocab).slice(0, 10);
  if (!quiz.items.length) {
    alert("The dictionary could not be loaded. Reload the page and try again.");
    return;
  }
  quiz.idx = 0;
  quiz.score = 0;
  showQuizArea();
  renderVocabQuestion();
}

function renderVocabQuestion() {
  const item = quiz.items[quiz.idx];
  $("quiz-progress").textContent =
    `Question ${quiz.idx + 1} / ${quiz.items.length}` +
    (quiz.fromDictionary ? " · practising from the built-in dictionary" : "");
  $("quiz-word").textContent = item.word;
  $("quiz-feedback").textContent = "";
  $("quiz-feedback").className = "quiz-feedback";
  $("quiz-next").classList.add("hidden");
  $("quiz-done").classList.add("hidden");

  const pool = quizPool();
  const distractors = shuffle([...pool.vocab, ...pool.extra].filter((v) => v.word !== item.word)).slice(0, 3);
  const options = shuffle([item, ...distractors]);
  const wrap = $("quiz-options");
  wrap.innerHTML = "";
  for (const opt of options) {
    const btn = document.createElement("button");
    btn.className = "quiz-option";
    btn.textContent = opt.meaning;
    btn.addEventListener("click", () => {
      if (btn.dataset.done) return;
      document.querySelectorAll(".quiz-option").forEach((o) => {
        o.dataset.done = "1";
        o.classList.add(o.dataset.word === item.word ? "correct" : "dim");
      });
      const correct = opt.word === item.word;
      if (correct) {
        quiz.score += 1;
        $("quiz-feedback").textContent = "✅ Correct!";
      } else {
        $("quiz-feedback").textContent = "❌ Correct answer: " + item.meaning;
      }
      $("quiz-feedback").className = "quiz-feedback " + (correct ? "good" : "bad");
      if (quiz.idx + 1 < quiz.items.length) $("quiz-next").classList.remove("hidden");
      else finishQuiz();
    });
    btn.dataset.word = opt.word;
    wrap.appendChild(btn);
  }
}

function startMistakesQuiz() {
  const mistakes = getMistakes();
  if (!mistakes.length) {
    alert("No mistakes recorded yet — chat with the tutor first.");
    return;
  }
  quiz.type = "mistakes";
  quiz.items = shuffle(mistakes).slice(0, 12);
  quiz.idx = 0;
  quiz.score = 0;
  showQuizArea();
  renderMistakesCard();
}

function renderMistakesCard() {
  const item = quiz.items[quiz.idx];
  $("quiz-progress").textContent = `Card ${quiz.idx + 1} / ${quiz.items.length}`;
  $("quiz-word").textContent = item.ar;
  $("quiz-word").classList.add("quiz-word-en");
  $("quiz-feedback").textContent = "";
  $("quiz-feedback").className = "quiz-feedback";
  $("quiz-next").classList.add("hidden");
  $("quiz-done").classList.add("hidden");

  const wrap = $("quiz-options");
  wrap.innerHTML = "";
  const reveal = document.createElement("button");
  reveal.className = "quiz-option";
  reveal.textContent = "👆 Tap to see the correction";
  reveal.addEventListener("click", () => {
    reveal.textContent = item.note;
    reveal.classList.add("revealed");
    $("quiz-feedback").textContent = "Did you remember the fix?";
    $("quiz-feedback").className = "quiz-feedback";
    if (quiz.idx + 1 < quiz.items.length) $("quiz-next").classList.remove("hidden");
    else finishQuiz();
  });
  wrap.appendChild(reveal);
}

function finishQuiz() {
  $("quiz-word").textContent = "";
  $("quiz-word").classList.remove("quiz-word-en");
  $("quiz-options").innerHTML = "";
  $("quiz-feedback").textContent = "";
  const pct = Math.round((quiz.score / quiz.items.length) * 100);
  $("quiz-done").classList.remove("hidden");
  $("quiz-done").innerHTML = `
    <p class="quiz-score">${quiz.score} / ${quiz.items.length} correct</p>
    <p class="quiz-pct">${pct}%</p>
    <p class="quiz-msg">${pct >= 80 ? "Excellent work! 🌟" : pct >= 50 ? "Good progress — keep going! 💪" : "Keep practicing, you'll get there. 🌱"}</p>`;
  $("quiz-next").classList.add("hidden");
}

function showQuizArea() {
  $("quiz-area").classList.remove("hidden");
  $("study-lists").classList.add("hidden");
  $("btn-quiz-vocab").classList.add("hidden");
  $("btn-quiz-mistakes").classList.add("hidden");
  $("btn-vocab-review").classList.add("hidden");
  $("btn-quiz-back").classList.remove("hidden");
  if (quiz.type === "vocab") $("quiz-word").classList.remove("quiz-word-en");
}
function showStudyLists() {
  $("quiz-area").classList.add("hidden");
  $("study-lists").classList.remove("hidden");
  $("btn-quiz-vocab").classList.remove("hidden");
  $("btn-quiz-mistakes").classList.remove("hidden");
  $("btn-vocab-review").classList.remove("hidden");
  $("btn-quiz-back").classList.add("hidden");
  $("quiz-done").classList.add("hidden");
}

/* ---------------- Chat rendering ---------------- */
function addMessage(msg, opts = {}) {
  if (!opts.skipPush) state.messages.push(msg);
  const chat = $("chat");
  const wrap = document.createElement("div");
  wrap.className = msg.role === "user" ? "msg user" : "msg msg-bot";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = msg.role === "user" ? "🙂" : "ح";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const ar = document.createElement("div");
  ar.className = "ar";
  if (msg.role === "assistant") {
    // tap-to-learn: wrap each word
    for (const token of msg.ar.split(/(\s+)/)) {
      if (!token) continue;
      if (/^\s+$/.test(token)) { ar.appendChild(document.createTextNode(" ")); continue; }
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = token;
      span.addEventListener("click", (e) => {
        e.stopPropagation();
        openWordPopup(token, msg.ar);
      });
      ar.appendChild(span);
    }
  } else {
    ar.textContent = msg.ar;
  }
  bubble.appendChild(ar);

  if (msg.role === "assistant" && state.translit && (msg.tr || msg.en)) {
    const tr = document.createElement("div");
    tr.className = "tr";
    tr.textContent = msg.tr || translitFallback(msg.ar);
    bubble.appendChild(tr);
  }

  if (msg.en && (state.translations || msg.role === "user")) {
    const en = document.createElement("div");
    en.className = "en";
    en.textContent = msg.en;
    bubble.appendChild(en);
  }

  if (msg.feedback && msg.feedback.toLowerCase() !== "none") {
    const fb = document.createElement("div");
    fb.className = "feedback";
    fb.innerHTML = "<b>✏️ Correction:</b> " + escapeHtml(msg.feedback);
    bubble.appendChild(fb);
  }

  if (msg.role === "assistant" && !msg.en) {
    const tbtn = document.createElement("button");
    tbtn.type = "button";
    tbtn.className = "translate-btn";
    tbtn.setAttribute("aria-label", "Show English translation");
    tbtn.textContent = "🌐 English translation unavailable — tap to retry";
    tbtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      tbtn.disabled = true;
      tbtn.textContent = "Translating…";
      try {
        const en = await translateArabic(msg.ar);
        if (!en || !en.trim()) throw new Error("The translation service returned an empty result.");
        msg.en = en.trim();
        const enDiv = document.createElement("div");
        enDiv.className = "en";
        enDiv.textContent = en;
        tbtn.replaceWith(enDiv);
        saveLS(LS.history, { scenario: state.scenario, messages: state.messages.slice(-40) });
      } catch {
        tbtn.disabled = false;
        tbtn.textContent = "⚠️ English translation unavailable — retry";
      }
    });
    bubble.appendChild(tbtn);
  }

  if (msg.role === "assistant" && !opts.noSpeakTag) {
    const tag = document.createElement("div");
    tag.className = "speak-tag";
    tag.textContent = "🔊 tap to listen";
    bubble.appendChild(tag);
  }

  if (msg.role === "assistant") {
    bubble.title = "Click to listen";
    bubble.addEventListener("click", () => speakArabic(msg.ar));
  }

  wrap.appendChild(avatar);
  wrap.appendChild(bubble);
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
  if (!opts.skipPush) saveLS(LS.history, { scenario: state.scenario, messages: state.messages.slice(-40) });
}

function renderAll() {
  const msgs = [...state.messages];
  $("chat").innerHTML = "";
  state.messages = [];
  for (const m of msgs) addMessage(m, { skipPush: true });
}

function addTyping() {
  const chat = $("chat");
  const wrap = document.createElement("div");
  wrap.className = "msg msg-bot";
  wrap.id = "typing";
  wrap.innerHTML = `<div class="avatar">ح</div><div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  chat.appendChild(wrap);
  chat.scrollTop = chat.scrollHeight;
}
function removeTyping() { $("typing")?.remove(); }

/* ---------------- Transliteration (fallback) ---------------- */
const TRANSLIT_MAP = {
  "ا": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "ḥ", "خ": "kh",
  "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "ṣ",
  "ض": "ḍ", "ط": "ṭ", "ظ": "ẓ", "ع": "ʻ", "غ": "gh", "ف": "f", "ق": "q",
  "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y",
  "ى": "a", "ة": "a", "ء": "'", "آ": "aa", "أ": "a", "إ": "i", "ؤ": "u", "ئ": "i",
  "َ": "a", "ُ": "u", "ِ": "i", "ً": "an", "ٌ": "un", "ٍ": "in",
};
function translitFallback(text) {
  let out = "";
  for (const ch of String(text || "")) {
    if (ch === "ّ") { out += out.slice(-1); continue; } // shadda: double previous
    if (ch === "ـ") continue;
    out += TRANSLIT_MAP[ch] ?? ch;
  }
  return out.replace(/\s+/g, " ").trim();
}

/* ---------------- Text-to-speech ---------------- */
let arabicVoice = null;
function pickArabicVoice() {
  const voices = speechSynthesis.getVoices();
  arabicVoice =
    voices.find((v) => new RegExp("^ar(-(" + state.dialect.slice(0,2).toUpperCase() + "|SA|EG|AE|LB))?$", "i").test(v.lang)) ||
    voices.find((v) => /^ar/i.test(v.lang)) ||
    null;
}
speechSynthesis.onvoiceschanged = pickArabicVoice;
pickArabicVoice();

function speakArabic(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const locale = SR_LOCALE[state.dialect] || "ar-SA";
    u.lang = locale === "ar-LB" ? "ar-SA" : locale;
    if (arabicVoice) u.voice = arabicVoice;
    u.rate = state.level === "beginner" ? 0.8 : 0.95;
    speechSynthesis.speak(u);
  } catch (e) {
    console.warn("TTS failed", e);
  }
}

/* ---------------- Speech recognition ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
if (SR) {
  recognition = new SR();
  recognition.lang = "ar-SA";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    if (window.HiwarGuided && window.HiwarGuided.handleSpeech(text)) return;
    if (state.mode === "repeat") handleRepeatAttempt(text);
    else { $("input").value = text; sendMessage(text); }
  };
  recognition.onend = () => setListening(false);
  recognition.onerror = () => setListening(false);
}
function setListening(on) {
  state.listening = on;
  $("btn-mic").classList.toggle("rec", on);
  $("listening-pill").classList.toggle("hidden", !on);
  $("btn-repeat-mic")?.classList.toggle("rec", on);
}
function startListening() {
  if (!recognition) {
    alert("Voice input isn't supported in this browser. Try Chrome or Edge.");
    return;
  }
  if (state.listening) { recognition.stop(); return false; }
  recognition.lang = SR_LOCALE[state.dialect] || "ar-SA";
  try { recognition.start(); setListening(true); return true; } catch { return false; }
}
function toggleMic() { startListening(); }

/* ---------------- AI plumbing ---------------- */
function buildHeaders() {
  const headers = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + state.settings.apiKey,
  };
  if (/openrouter/i.test(state.settings.baseUrl)) {
    headers["HTTP-Referer"] = location.origin || "https://zynoraprime2026-dotcom.github.io";
    headers["X-Title"] = "Hiwar Arabic Tutor";
  }
  return headers;
}

function friendlyApiError(status) {
  if (status === 401 || status === 403) {
    return "The tutor could not sign in just now. Try again in a moment, or keep practising with guided scenes.";
  }
  if (status === 402) {
    return "The free tutor allowance is used up for now. Guided practice still works, and it needs nothing.";
  }
  if (status === 404) {
    return "The API address or model name was not found. Check the base URL and model in Settings.";
  }
  if (status === 429) {
    return "Too many requests just now. Wait a few seconds, then try again.";
  }
  if (status >= 500) {
    return "The AI service is having trouble right now. Please try again in a moment.";
  }
  return "The AI request failed (HTTP " + status + "). Check your settings, then try again.";
}

/* Is any tutor reachable? Either the learner's own key or the shared endpoint. */
function hasAI() {
  return Boolean(state.settings.apiKey) || state.tutorAvailable;
}

/* The desktop app and the Pages mirror have no /api of their own, so they
   fall back to the deployed endpoint. Same tutor, same daily budget. */
const REMOTE_TUTOR = "https://hiwar-topaz.vercel.app/api/tutor";
let tutorEndpoint = "/api/tutor";

async function probeTutor() {
  state.tutorAvailable = false;
  for (const url of ["/api/tutor", REMOTE_TUTOR]) {
    try {
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) continue;
      const data = await res.json();
      if (!data.configured) continue;
      state.tutorAvailable = true;
      tutorEndpoint = url;
      break;
    } catch {
      /* try the next one */
    }
  }
  renderTutorHint();
}

function renderTutorHint() {
  const hint = $("tutor-hint");
  if (!hint) return;
  hint.textContent = state.tutorAvailable
    ? "Free to use, no account needed."
    : "Guided practice works offline. The AI tutor is offline right now.";
}

/* Talk to the shared endpoint, which holds the key on the server. */
async function tutorCompletion(messages, maxTokens, temperature) {
  const res = await fetch(tutorEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, max_tokens: maxTokens, temperature }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || friendlyApiError(res.status));
    err.code = data.error || "tutor";
    err.status = res.status;
    if (err.code === "not_configured") {
      state.tutorAvailable = false;
      renderTutorHint();
    }
    throw err;
  }
  state.tutorAvailable = true;
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

async function chatCompletion(messages, maxTokens = 400, temperature = 0.8) {
  if (!state.settings.apiKey) return tutorCompletion(messages, maxTokens, temperature);
  const url = state.settings.baseUrl.replace(/\/+$/, "") + "/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({
      model: state.settings.model,
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    // Keep the technical detail for developers, show the learner plain language.
    console.warn("Hiwar: AI request failed", res.status, body.slice(0, 500));
    const err = new Error(friendlyApiError(res.status));
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? "").trim();
}

async function translateArabic(text) {
  const result = await chatCompletion(
    [
      { role: "system", content: "Translate the user's Arabic text into natural English. Reply with ONLY the English translation. No Arabic, no explanations, no quotes." },
      { role: "user", content: text },
    ],
    200,
    0.3
  );
  if (typeof result !== "string" || !result.trim()) {
    throw new Error("The translation service returned an empty result.");
  }
  return result.trim();
}

function sanitizeAI(raw) {
  return String(raw ?? "")
    .replace(/```[a-zA-Z]*\n?/g, "")
    .replace(/[*#>`_~]/g, "")
    .trim();
}

function parseAI(raw) {
  const parsed = window.HiwarTutorResponse?.parse(raw);
  if (!parsed?.ok) {
    throw new Error("The tutor returned a response we could not safely read. Please try again.");
  }
  return parsed;
}

function systemPrompt() {
  const sc = SCENARIOS[state.scenario];
  return [
    "You are Ustadh Hiwar (حوار), a warm, patient Arabic conversation tutor for foreign learners.",
    DIALECT_GUIDE[state.dialect],
    LEVEL_GUIDE[state.level],
    `Current role-play scenario: ${sc.label}. ${sc.brief}`,
    "Keep replies short (1-3 sentences), natural, and always end with a question to keep the conversation flowing.",
    "The learner support language for this session is " + window.HiwarLearnerPreferences.label(state.settings.supportLanguage) + " (language code " + state.settings.supportLanguage + "). Keep Arabic as the learning language.",
    "Return exactly one valid JSON object and no markdown or surrounding text.",
    "Use this exact JSON shape: {\"schema_version\":1,\"arabic_text\":\"...\",\"support_translation\":\"...\",\"support_language\":\"en\",\"transliteration\":\"...\",\"feedback\":\"none\"}.",
    "arabic_text must contain your Arabic reply. support_translation must translate that reply into English. support_language must be exactly en. transliteration is a Latin-script aid. feedback must be a short English correction or the word none.",
    "Keep replies short (normally one to three sentences) and end with one manageable question. Do not include HTML.",
    "Example JSON: {\"schema_version\":1,\"arabic_text\":\"صباح الخير! كيف حالك اليوم؟\",\"support_translation\":\"Good morning! How are you today?\",\"support_language\":\"en\",\"transliteration\":\"Sabah al-khayr! Kayfa haluka al-yawm?\",\"feedback\":\"none\"}",
  ].join("\n");
}

function historyForAPI() {
  const msgs = [{ role: "system", content: systemPrompt() }];
  for (const m of state.messages.slice(-16)) {
    msgs.push({ role: m.role, content: m.ar });
  }
  return msgs;
}

async function callAI() {
  return parseAI(await chatCompletion(historyForAPI(), 400, 0.8));
}

async function sendMessage(textOverride) {
  if (state.busy) return;
  const text = (textOverride ?? $("input").value).trim();
  if (!text) return;

  if (!hasAI()) {
    if (window.HiwarGuided && window.HiwarGuided.isActive()) {
      $("input").value = "";
      window.HiwarGuided.textAnswer(text);
      return;
    }
    showKeyNotice();
    return;
  }

  $("input").value = "";
  addMessage({ role: "user", ar: text, en: "", tr: "", feedback: "none" });
  state.session.messages += 1;
  touchGoal();
  state.busy = true;
  $("btn-send").disabled = true;
  addTyping();

  try {
    const reply = await callAI();
    removeTyping();
    addMessage({ role: "assistant", ar: reply.ar, en: reply.en, tr: reply.tr, feedback: reply.feedback, supportLanguage: reply.supportLanguage });
    touchStreak();
    if (reply.feedback && reply.feedback.toLowerCase() !== "none") {
      recordMistake(text, reply.feedback);
    }
    if (!reply.en && reply.ar) {
      try {
        const en = await translateArabic(reply.ar);
        if (!en || !en.trim()) throw new Error("The translation service returned an empty result.");
        const last = state.messages[state.messages.length - 1];
        if (last && last.role === "assistant" && !last.en) {
          last.en = en;
          renderAll();
        }
      } catch { /* keep the manual Translate button */ }
    }
    if (state.settings.tts) speakArabic(reply.ar);
  } catch (err) {
    removeTyping();
    addMessage({
      role: "assistant",
      ar: "عذراً، حدث خطأ في الاتصال.",
      en: "Sorry, there was a connection error: " + err.message,
      tr: "",
      feedback: "none",
    }, { noSpeakTag: true });
  } finally {
    state.busy = false;
    $("btn-send").disabled = false;
    $("input").focus();
  }
}

/* A typed message with no key: offer the free path instead of a modal. */
/* One tap to tell the maintainer that a line of Arabic is wrong. */
function reportMistake() {
  const scene = SCENARIOS[state.scenario];
  const where = scene ? "\nScene: " + scene.label : "";
  const body = [
    "What is wrong? (the Arabic, the translation, the transliteration, or the app itself)",
    "",
    "",
    "---",
    "Version: " + APP_VERSION + where,
    "Page: " + location.href,
  ].join("\n");
  const url =
    "https://github.com/zynoraprime2026-dotcom/hiwar/issues/new" +
    "?title=" + encodeURIComponent("Mistake in Hiwar: ") +
    "&body=" + encodeURIComponent(body) +
    "&labels=content";
  window.open(url, "_blank", "noopener");
}

function showKeyNotice() {
  if ($("chat").querySelector(".key-notice")) return;
  const wrap = document.createElement("div");
  wrap.className = "msg msg-bot key-notice";
  wrap.innerHTML =
    '<div class="avatar">ح</div>' +
    '<div class="bubble">' +
    '<div class="en">The AI tutor is not reachable right now. Guided practice needs nothing at all, and it works offline.</div>' +
    '<div class="key-notice-actions">' +
    '<button type="button" class="primary" id="notice-guided">🧭 Try guided practice</button>' +
    '<button type="button" id="notice-key">🔄 Try again</button>' +
    "</div></div>";
  $("chat").appendChild(wrap);
  $("chat").scrollTop = $("chat").scrollHeight;
  wrap.querySelector("#notice-guided").addEventListener("click", () => {
    wrap.remove();
    startGuidedMode();
  });
  wrap.querySelector("#notice-key").addEventListener("click", async () => {
    wrap.remove();
    await probeTutor();
    if (state.tutorAvailable) {
      renderTutorHint();
      showToast("The tutor is back. Say something in Arabic.");
    } else {
      showKeyNotice();
    }
  });
}

function startGuidedMode() {
  if (!window.HiwarGuided) return;
  document.querySelectorAll(".mode-btn").forEach((x) => x.classList.remove("active"));
  document.querySelector('.mode-btn[data-mode="guided"]')?.classList.add("active");
  state.mode = "guided";
  exitRepeatMode();
  $("dict-panel").classList.add("hidden");
  window.HiwarGuided.start(state.scenario);
}

/* ---------------- Listen & Repeat mode ---------------- */
let repeatPhrase = null; // {ar, en, tr}

async function fetchRepeatPhrase() {
  if (!hasAI()) { showKeyNotice(); return; }
  repeatPhrase = null;
  const sc = SCENARIOS[state.scenario];
  $("repeat-phrase").textContent = "…";
  $("repeat-en").textContent = "";
  $("repeat-tr").textContent = "";
  $("repeat-result").classList.add("hidden");
  try {
    const raw = await chatCompletion(
      [
        { role: "system", content: [
            "You create listen-and-repeat practice phrases for an Arabic learner.",
            DIALECT_GUIDE[state.dialect],
            LEVEL_GUIDE[state.level],
            `Scenario: ${sc.label}.`,
            "Give ONE short useful sentence (5-10 words)." +
              (state.level === "beginner" ? " Include full tashkeel (vocalization)." : "") +
              " Vary the topic each time.",
            "Return exactly one valid JSON object and no markdown.",
            'Use this exact shape: {"schema_version":1,"arabic_text":"...","support_translation":"...","support_language":"en","transliteration":"...","feedback":"none"}.',
            "arabic_text MUST contain a real Arabic-script sentence, not English or transliteration.",
            "support_translation MUST be the English meaning of that Arabic sentence.",
            "support_language must be exactly en. transliteration must use Latin letters.",
            'Example: {"schema_version":1,"arabic_text":"أُرِيدُ كُوبًا مِنَ الْمَاءِ.","support_translation":"I would like a glass of water.","support_language":"en","transliteration":"Uridu kubban min al-ma.","feedback":"none"}.',
          ].join("\n") },
        { role: "user", content: previousPhrase ? "Give a NEW sentence, different from: " + previousPhrase.ar : "Give a sentence." },
      ],
      200,
      1.0
    );
    const parsed = parseAI(raw);
    if (!parsed.en || !/[A-Za-z]/.test(parsed.en)) {
      throw new Error("The phrase generator did not provide an English translation. Please try again.");
    }
    repeatPhrase = parsed;
    $("repeat-phrase").textContent = parsed.ar;
    $("repeat-en").textContent = state.translations && parsed.en ? parsed.en : "";
    const trEl = $("repeat-tr");
    trEl.textContent = parsed.tr || translitFallback(parsed.ar);
    trEl.classList.toggle("hidden", !state.translit);
    if (state.settings.tts) setTimeout(() => speakArabic(parsed.ar), 300);
  } catch (err) {
    $("repeat-phrase").textContent = "⚠️ " + err.message;
  }
}

/* Arabic text normalization for comparison */
function normalizeArabic(text) {
  return String(text || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // diacritics + tatweel
    .replace(/[.,!?؟،؛:؛…«»"'()\-]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function wordSimilarity(target, said) {
  const t = normalizeArabic(target).split(" ").filter(Boolean);
  const s = normalizeArabic(said).split(" ").filter(Boolean);
  if (!t.length || !s.length) return { score: 0, missed: t };
  // LCS length
  const dp = Array.from({ length: t.length + 1 }, () => new Array(s.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++) {
    for (let j = 1; j <= s.length; j++) {
      dp[i][j] = t[i - 1] === s[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const lcs = dp[t.length][s.length];
  const score = Math.round((2 * lcs * 100) / (t.length + s.length));
  const missed = [];
  let i = t.length, j = s.length;
  while (i > 0 && j > 0) {
    if (t[i - 1] === s[j - 1]) { i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) { missed.unshift(t[i - 1]); i--; }
    else j--;
  }
  while (i > 0) { missed.unshift(t[i - 1]); i--; }
  return { score, missed: missed.filter((w) => w) };
}

function handleRepeatAttempt(saidText) {
  if (!repeatPhrase) return;
  $("repeat-said").textContent = "You said: " + saidText;
  const { score, missed } = wordSimilarity(repeatPhrase.ar, saidText);
  $("score-fill").style.width = Math.max(4, score) + "%";
  $("score-fill").style.background = score >= 80 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";
  $("repeat-verdict").textContent =
    score >= 85 ? "🌟 Excellent transcript match!" :
    score >= 60 ? "💪 Close transcript match — listen and try again." :
    "🌱 Keep practising — listen again and repeat.";
  $("repeat-missed").textContent = missed.length ? "Words to work on: " + missed.join(" ") : "";
  $("repeat-result").classList.remove("hidden");
  touchStreak();
  touchGoal();
}

let previousPhrase = null;
function enterRepeatMode() {
  $("chat").classList.add("hidden");
  $("composer").classList.add("hidden");
  $("repeat-panel").classList.remove("hidden");
  if (!repeatPhrase) fetchRepeatPhrase();
}
function exitRepeatMode() {
  $("chat").classList.remove("hidden");
  $("composer").classList.remove("hidden");
  $("repeat-panel").classList.add("hidden");
}

/* ---------------- Word popup (tap-to-learn) ---------------- */
let currentWord = null;

function cleanWord(token) {
  return token.replace(/[.,!?؟،؛:…"«»()\-]/g, "").trim();
}

async function openWordPopup(token, sentence) {
  const word = cleanWord(token);
  if (!word) return;
  currentWord = { word, sentence };
  $("word-title").textContent = word;
  $("word-context").textContent = sentence ? '"' + sentence + '"' : "";
  $("word-meaning").textContent = "Looking up…";
  $("btn-word-save").disabled = true;
  $("btn-word-save").textContent = "💾 Save to vocabulary";
  openModal("modal-word");

  if (!hasAI()) {
    const hit = findInDictionary(word);
    if (hit) {
      currentWord.meaning = (DICT_POS[hit.pos] || hit.pos) + ": " + hit.en;
      $("word-meaning").textContent = currentWord.meaning;
      $("btn-word-save").disabled = false;
    } else {
      $("word-meaning").textContent = "This word is not in the built-in dictionary. Try another form of it, or ask the tutor about it in conversation.";
    }
    return;
  }
  try {
    const meaning = await chatCompletion(
      [
        { role: "system", content: "You are a concise Arabic-English dictionary. The user gives an Arabic word and the sentence it appeared in. Reply with ONLY its meaning in this format: '<part of speech>: <short English meaning>'. Maximum 2 lines. No Arabic in the reply except the word itself if needed." },
        { role: "user", content: `Word: ${word}\nSentence: ${sentence || "(none)"}` },
      ],
      120,
      0.3
    );
    currentWord.meaning = meaning;
    $("word-meaning").textContent = meaning;
    $("btn-word-save").disabled = false;
  } catch (err) {
    $("word-meaning").textContent = "Lookup failed: " + err.message;
  }
}

/* ---------------- Dictionary (browse alif to yāʾ + search) ---------------- */
const dictView = { letter: "ا", search: "" };

function openDictionary() {
  $("chat").classList.add("hidden");
  $("composer").classList.add("hidden");
  $("repeat-panel").classList.add("hidden");
  $("dict-panel").classList.remove("hidden");
  renderDictLetters();
  renderDictResults();
}

function closeDictionary() {
  $("dict-panel").classList.add("hidden");
  $("chat").classList.remove("hidden");
  $("composer").classList.remove("hidden");
}

function renderDictLetters() {
  const wrap = $("dict-letters");
  const counts = dictCounts();
  wrap.innerHTML = "";
  for (const l of DICT_LETTERS) {
    const btn = document.createElement("button");
    const active = !dictView.search && dictView.letter === l;
    btn.className = "dict-letter-btn" + (active ? " active" : "");
    btn.dataset.letter = l;
    btn.title = "Words starting with " + l;
    btn.innerHTML = `${l}<span class="cnt">${counts[l] || 0}</span>`;
    btn.addEventListener("click", () => {
      dictView.letter = l;
      dictView.search = "";
      $("dict-search").value = "";
      $("btn-dict-clear").classList.add("hidden");
      renderDictLetters();
      renderDictResults();
    });
    wrap.appendChild(btn);
  }
}

function renderDictResults() {
  const list = $("dict-list");
  const status = $("dict-status");
  list.innerHTML = "";
  let entries;
  if (dictView.search) {
    entries = searchDictionary(dictView.search);
    status.textContent = `${entries.length} result${entries.length === 1 ? "" : "s"} for “${dictView.search}”`;
  } else {
    entries = entriesByLetter(dictView.letter);
    status.textContent = `Letter ${dictView.letter} — ${entries.length} words`;
  }
  if (!entries.length) {
    list.innerHTML = '<p class="dict-empty">No words found. Try another spelling, or search in English.</p>';
    return;
  }
  for (const e of entries) list.appendChild(dictWordCard(e));
}

function dictWordCard(e) {
  const card = document.createElement("div");
  card.className = "dict-word";
  const top = document.createElement("div");
  top.className = "dict-word-top";
  const ar = document.createElement("div");
  ar.className = "dict-word-ar";
  ar.textContent = e.ar;
  ar.title = "Tap to hear it";
  ar.addEventListener("click", () => speakArabic(e.ar));
  const pos = document.createElement("span");
  pos.className = "dict-word-pos";
  pos.textContent = DICT_POS[e.pos] || e.pos;
  top.appendChild(ar);
  top.appendChild(pos);
  card.appendChild(top);
  const tr = document.createElement("div");
  tr.className = "dict-word-tr";
  tr.textContent = e.tr;
  card.appendChild(tr);
  const en = document.createElement("div");
  en.className = "dict-word-en";
  en.textContent = e.en;
  card.appendChild(en);
  const actions = document.createElement("div");
  actions.className = "dict-word-actions";
  const speakBtn = document.createElement("button");
  speakBtn.textContent = "🔊 Listen";
  speakBtn.addEventListener("click", () => speakArabic(e.ar));
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "💾 Save";
  saveBtn.addEventListener("click", () => {
    const saved = saveVocabWord(e.ar, e.en, "");
    showToast(saved ? "✅ Saved " + e.ar + " to your vocabulary" : e.ar + " is already in your vocabulary");
  });
  actions.appendChild(speakBtn);
  actions.appendChild(saveBtn);
  card.appendChild(actions);
  return card;
}

/* ---------------- Session summary ---------------- */
async function openSummary() {
  const s = state.session;
  const st = getStreak();
  const stats = $("summary-stats");
  stats.innerHTML = `
    <div class="stat-row">
      <div class="stat-tile"><span class="stat-num">${s.messages}</span><span class="stat-label">messages</span></div>
      <div class="stat-tile"><span class="stat-num">${getVocab().length}</span><span class="stat-label">saved words</span></div>
      <div class="stat-tile"><span class="stat-num">${getMistakes().length}</span><span class="stat-label">mistakes</span></div>
      <div class="stat-tile"><span class="stat-num">🔥 ${st.days}</span><span class="stat-label">day streak</span></div>
    </div>`;
  $("summary-recap").textContent = "Generating recap…";
  openModal("modal-summary");

  const recent = state.messages.slice(-20).map((m) => (m.role === "user" ? "Learner: " : "Tutor: ") + m.ar + (m.en ? " (" + m.en + ")" : ""));
  if (!hasAI() || recent.length === 0) {
    $("summary-recap").textContent = recent.length
      ? "The tutor is not reachable right now, so there is no recap. Guided practice still works."
      : "Start a conversation first — then come back for a recap of new words and things to practice.";
    return;
  }
  try {
    const recap = await chatCompletion(
      [
        { role: "system", content: "You are an Arabic tutor reviewing a learner's practice conversation. Write a short session recap in English with three sections: 1) 'New words' — up to 8 useful Arabic words/phrases from the conversation, each as 'Arabic — English'. 2) 'To review' — up to 3 mistakes or weak points the learner made. 3) 'Next' — one concrete suggestion for the next practice session. Be encouraging and concise. Use plain text with short lines, no markdown." },
        { role: "user", content: recent.join("\n") },
      ],
      400,
      0.5
    );
    $("summary-recap").textContent = recap;
    touchStreak();
  } catch (err) {
    $("summary-recap").textContent = "Recap failed: " + err.message;
  }
}

/* ---------------- Modals ---------------- */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let lastFocused = null;

function openModal(id) {
  const modal = $(id);
  if (!modal) return;
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  const first = modal.querySelector("[data-autofocus]") || modal.querySelector(FOCUSABLE);
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
}

function closeModal(id) {
  const modal = $(id);
  if (!modal || modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal:not(.hidden)")) document.body.classList.remove("modal-open");
  if (lastFocused && document.contains(lastFocused)) {
    lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  }
}

function closeTopModal() {
  const open = [...document.querySelectorAll(".modal:not(.hidden)")];
  const top = open[open.length - 1];
  if (!top) return false;
  closeModal(top.id);
  return true;
}

function trapFocus(e) {
  const open = [...document.querySelectorAll(".modal:not(.hidden)")];
  const modal = open[open.length - 1];
  if (!modal) return;
  const items = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function openSettings() {
  $("set-goal").value = state.settings.goal;
  $("set-tts").checked = state.settings.tts;
  $("set-support-language").value = state.settings.supportLanguage;
  openModal("modal-settings");
}
function saveSettingsFromModal() {
  state.settings.goal = Math.min(100, Math.max(1, parseInt($("set-goal").value, 10) || 10));
  state.settings.tts = $("set-tts").checked;
  state.settings.supportLanguage = window.HiwarLearnerPreferences.normalizeLanguage($("set-support-language").value);
  saveSettings();
  renderGoalChip();
  syncWelcomePreferences();
  closeModal("modal-settings");
}

/* ---------------- Backup & restore ---------------- */
const BACKUP_KEYS = [LS.settings, LS.streak, LS.mistakes, LS.history, LS.vocab, LS.goal, LS.learningPath, LS.reflections, LS.vocabReview];

function setDataStatus(text) {
  const el = $("data-status");
  if (el) el.textContent = text;
}

function exportBackup() {
  const data = { app: "hiwar", version: APP_VERSION, exportedAt: new Date().toISOString(), data: {} };
  for (const key of BACKUP_KEYS) {
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    if (key === LS.settings) {
      // Never put an API key in a file the learner may share or email.
      try {
        const clean = JSON.parse(raw);
        delete clean.apiKey;
        data.data[key] = JSON.stringify(clean);
        continue;
      } catch {
        continue;
      }
    }
    data.data[key] = raw;
  }
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hiwar-backup-" + stamp + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  setDataStatus("✅ Backup downloaded. Keep it somewhere safe.");
}

async function importBackup(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || parsed.app !== "hiwar" || typeof parsed.data !== "object") {
      throw new Error("not a Hiwar backup");
    }
    const currentKey = state.settings.apiKey;
    let restored = 0;
    for (const key of BACKUP_KEYS) {
      const raw = parsed.data[key];
      if (typeof raw !== "string") continue;
      JSON.parse(raw); // validate before it reaches storage
      localStorage.setItem(key, raw);
      restored += 1;
    }
    // Keep the API key that is already on this device.
    loadSettings();
    state.settings.apiKey = currentKey;
    saveSettings();
    setDataStatus("✅ Restored " + restored + " data sets. Reloading…");
    setTimeout(() => location.reload(), 900);
  } catch {
    setDataStatus("⚠️ That file is not a Hiwar backup. Choose the .json file you exported earlier.");
  }
}

/* ---------------- Conversation control ---------------- */
function newConversation() {
  if (window.HiwarGuided && window.HiwarGuided.isActive()) {
    window.HiwarGuided.start(state.scenario);
    return;
  }
  state.messages = [];
  state.session = { messages: 0, mistakes: 0, vocab: 0, startedAt: Date.now() };
  $("chat").innerHTML = "";
  const sc = SCENARIOS[state.scenario];
  addMessage({ role: "assistant", ar: sc.opener, en: sc.en, tr: "", feedback: "none" }, { noSpeakTag: true });
}

/* ---------------- Install (PWA) ---------------- */
let deferredInstall = null;
function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    navigator.standalone === true
  );
}
function initInstall() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
    $("btn-install").classList.remove("hidden");
  });
  window.addEventListener("appinstalled", () => {
    deferredInstall = null;
    $("btn-install").classList.add("hidden");
    showToast("✅ Hiwar installed!");
  });
  if (isStandalone()) $("btn-install").classList.add("hidden");
  $("btn-install").addEventListener("click", async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      const choice = await deferredInstall.userChoice.catch(() => null);
      if (choice?.outcome === "accepted") $("btn-install").classList.add("hidden");
      deferredInstall = null;
    } else {
      openModal("modal-install");
    }
  });
}

/* ---------------- Init ---------------- */
async function init() {
  loadSettings();
  await probeTutor();
  populateScenarioSelect();

  // Version label + desktop shell integration
  const versionEl = $("app-version");
  if (versionEl) versionEl.textContent = APP_VERSION;
  if (window.hiwarDesktop?.isDesktop) {
    document.documentElement.dataset.shell = "desktop";
    $("btn-install").classList.add("hidden");
    window.hiwarDesktop.onNewChat(() => newConversation());
  }
  const savedLevel = loadLS("hiwar_level", null);
  if (savedLevel && ["beginner", "intermediate", "advanced"].includes(savedLevel)) {
    state.level = savedLevel;
    document.querySelectorAll("#difficulty .seg-btn").forEach((x) =>
      x.classList.toggle("active", x.dataset.level === state.level)
    );
  }
  syncWelcomePreferences();
  renderLearningPath();
  renderStreak();
  renderGoalChip();

  // Restore last conversation if same scenario
  const saved = loadLS(LS.history, null);
  if (saved && saved.scenario === state.scenario && saved.messages?.length) {
    state.messages = saved.messages;
    for (const m of state.messages) addMessage(m, { skipPush: true });
  } else {
    newConversation();
  }

  // PWA
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  initInstall();

  // Chat composer
  $("btn-send").addEventListener("click", () => sendMessage());
  $("input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendMessage(); });
  $("input").addEventListener("input", (e) => {
    e.target.style.direction = /[\u0600-\u06FF]/.test(e.target.value) ? "rtl" : "ltr";
  });
  $("btn-mic").addEventListener("click", toggleMic);

  // Topbar
  $("btn-settings").addEventListener("click", openSettings);



/* ── interface language ───────────────────────────────────────────────────── */
function syncLangButtons(lang) {
  const seg = $("lang-seg");
  if (!seg) return;
  seg.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === lang);
  });
}
if (window.HiwarI18n) {
  const seg = $("lang-seg");
  if (seg) {
    seg.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      window.HiwarI18n.setLang(btn.dataset.lang);
    });
  }
  window.HiwarI18n.onChange(syncLangButtons);
  syncLangButtons(window.HiwarI18n.lang);
}  $("btn-open-settings")?.addEventListener("click", openSettings);
  $("btn-save-settings").addEventListener("click", saveSettingsFromModal);
  $("btn-report")?.addEventListener("click", reportMistake);
  $("btn-export").addEventListener("click", exportBackup);
  $("btn-import").addEventListener("click", () => $("file-import").click());
  $("file-import").addEventListener("change", (e) => {
    importBackup(e.target.files?.[0]);
    e.target.value = "";
  });
  $("btn-summary").addEventListener("click", openSummary);
  $("btn-study").addEventListener("click", () => {
    showStudyLists();
    renderStudyLists();
    openModal("modal-study");
  });

  // Dictionary: browse alif to yāʾ, or search
  $("btn-dictionary").addEventListener("click", openDictionary);
  $("btn-dict-close").addEventListener("click", closeDictionary);
  $("dict-search").addEventListener("input", (e) => {
    dictView.search = e.target.value.trim();
    $("btn-dict-clear").classList.toggle("hidden", !dictView.search);
    renderDictLetters();
    renderDictResults();
  });
  $("btn-dict-clear").addEventListener("click", () => {
    dictView.search = "";
    $("dict-search").value = "";
    $("btn-dict-clear").classList.add("hidden");
    renderDictLetters();
    renderDictResults();
  });

  // Study: quizzes + word save
  $("btn-quiz-vocab").addEventListener("click", startVocabQuiz);
  $("btn-quiz-mistakes").addEventListener("click", startMistakesQuiz);
  $("btn-vocab-review").addEventListener("click", startVocabularyReview);
  $("btn-quiz-back").addEventListener("click", showStudyLists);
  $("quiz-next").addEventListener("click", () => {
    quiz.idx += 1;
    if (quiz.type === "vocab") renderVocabQuestion();
    else if (quiz.type === "review") renderVocabularyReviewCard();
    else renderMistakesCard();
  });
  $("btn-word-save").addEventListener("click", () => {
    if (!currentWord?.meaning) return;
    const saved = saveVocabWord(currentWord.word, currentWord.meaning, currentWord.sentence);
    $("btn-word-save").textContent = saved ? "Saved ✓" : "Already saved ✓";
    $("btn-word-save").disabled = true;
  });

  // Modals close
  document.querySelectorAll(".modal-close").forEach((b) =>
    b.addEventListener("click", () => closeModal(b.dataset.close))
  );
  document.querySelectorAll(".modal").forEach((m) =>
    m.addEventListener("click", (e) => { if (e.target === m) closeModal(m.id); })
  );

  // Keyboard: Esc closes the top panel, Tab stays inside an open dialog
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (closeTopModal()) return;
      if (!$("dict-panel").classList.contains("hidden")) closeDictionary();
      else if (state.listening) startListening(); // stops an active recording
    } else if (e.key === "Tab") {
      trapFocus(e);
    }
  });

  // Controls
  $("learning-path-next").addEventListener("click", (e) => {
    const scene = e.currentTarget.dataset.scene;
    if (!scene || !SCENARIOS[scene]) return;
    state.scenario = scene;
    $("scenario-select").value = scene;
    startGuidedMode();
  });

  // Six-pillar shortcuts deliberately route only to existing, working features.
  document.querySelectorAll("[data-learning-pillar]").forEach((button) => {
    button.addEventListener("click", () => {
      switch (button.dataset.learningPillar) {
        case "learn":
          $("learning-path-next").click();
          break;
        case "listen":
          document.querySelector('.mode-btn[data-mode="repeat"]')?.click();
          requestAnimationFrame(() => $("btn-repeat-play")?.focus());
          break;
        case "speak":
          document.querySelector('.mode-btn[data-mode="chat"]')?.click();
          $("btn-mic")?.focus();
          showToast("Tap the microphone to speak. Availability depends on your browser.");
          break;
        case "understand":
          openDictionary();
          $("dict-search")?.focus();
          break;
        case "practise":
          startGuidedMode();
          break;
        case "improve":
          showStudyLists();
          renderStudyLists();
          openModal("modal-study");
          break;
      }
    });
  });
  $("scenario-select").addEventListener("change", (e) => {
    state.scenario = e.target.value;
    if (window.HiwarGuided && window.HiwarGuided.isActive()) window.HiwarGuided.start(state.scenario);
    else newConversation();
  });
  document.querySelectorAll("#difficulty .seg-btn").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll("#difficulty .seg-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.level = b.dataset.level;
      saveLS("hiwar_level", state.level);
      syncWelcomePreferences();
      renderLearningPath();
    })
  );
  $("dialect-select").addEventListener("change", (e) => {
    state.dialect = e.target.value;
    pickArabicVoice();
    if (state.mode === "repeat") { repeatPhrase = null; fetchRepeatPhrase(); }
    else if (window.HiwarGuided && window.HiwarGuided.isActive()) window.HiwarGuided.render();
    else newConversation();
  });
  document.querySelectorAll(".mode-btn").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      state.mode = b.dataset.mode;
      $("dict-panel").classList.add("hidden");
      if (state.mode === "repeat") {
        if (window.HiwarGuided) window.HiwarGuided.exit();
        enterRepeatMode();
      } else if (state.mode === "guided") {
        exitRepeatMode();
        if (window.HiwarGuided) window.HiwarGuided.start(state.scenario);
      } else {
        if (window.HiwarGuided) window.HiwarGuided.exit();
        exitRepeatMode();
        newConversation();
      }
    })
  );
  $("btn-translation").addEventListener("click", () => {
    state.translations = !state.translations;
    state.settings.showTranslations = state.translations;
    saveSettings();
    const btn = $("btn-translation");
    btn.classList.toggle("on", state.translations);
    btn.querySelector(".toggle-text").textContent = state.translations ? "On" : "Off";
    if (window.HiwarGuided && window.HiwarGuided.isActive()) window.HiwarGuided.render();
    else renderAll();
    $("repeat-en").textContent = state.translations && repeatPhrase?.en ? repeatPhrase.en : "";
  });
  $("btn-translit").addEventListener("click", () => {
    state.translit = !state.translit;
    state.settings.showTransliteration = state.translit;
    saveSettings();
    const btn = $("btn-translit");
    btn.classList.toggle("on", state.translit);
    btn.querySelector(".toggle-text").textContent = state.translit ? "On" : "Off";
    if (window.HiwarGuided && window.HiwarGuided.isActive()) window.HiwarGuided.render();
    else renderAll();
    $("repeat-tr").classList.toggle("hidden", !state.translit);
  });
  $("btn-newchat").addEventListener("click", newConversation);

  // Repeat mode
  $("btn-repeat-play").addEventListener("click", () => repeatPhrase && speakArabic(repeatPhrase.ar));
  $("btn-repeat-mic").addEventListener("click", startListening);
  $("btn-repeat-next").addEventListener("click", () => {
    previousPhrase = repeatPhrase;
    fetchRepeatPhrase();
  });

  // Welcome: level and daily goal chosen before the first scene
  document.querySelectorAll("#welcome-level button").forEach((b) =>
    b.addEventListener("click", () => {
      state.level = b.dataset.level;
      document.querySelectorAll("#welcome-level button").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll("#difficulty .seg-btn").forEach((x) =>
        x.classList.toggle("active", x.dataset.level === state.level)
      );
      saveLS("hiwar_level", state.level);
      syncWelcomePreferences();
    })
  );
  document.querySelectorAll("#welcome-goal button").forEach((b) =>
    b.addEventListener("click", () => {
      state.settings.goal = Number(b.dataset.goal) || 10;
      document.querySelectorAll("#welcome-goal button").forEach((x) => x.classList.toggle("on", x === b));
      saveSettings();
      renderGoalChip();
      syncWelcomePreferences();
    })
  );

  // Welcome: offer the free path first, never a key wall
  $("btn-welcome-guided").addEventListener("click", () => {
    markOnboarded();
    closeModal("modal-welcome");
    startGuidedMode();
  });
  $("btn-welcome-ai").addEventListener("click", () => {
    markOnboarded();
    closeModal("modal-welcome");
    openSettings();
  });

  // Home-screen shortcuts: ./?scenario=free and ./?mode=repeat
  applyLaunchParams();

  // Nothing reachable: start where the learner can actually practise
  if (!hasAI() && !(window.HiwarGuided && window.HiwarGuided.isActive())) {
    startGuidedMode();
  }
  if (!loadLS("hiwar_onboarded", false)) {
    openModal("modal-welcome");
  }
}

function markOnboarded() {
  saveLS("hiwar_onboarded", true);
}

function populateScenarioSelect() {
  const select = $("scenario-select");
  if (!select) return;
  select.innerHTML = "";
  const groups = [
    ["beginner", "Beginner scenes"],
    ["intermediate", "Intermediate scenes"],
    ["advanced", "Advanced scenes"],
  ];
  for (const [level, title] of groups) {
    const group = document.createElement("optgroup");
    group.label = title;
    for (const [key, scene] of Object.entries(SCENARIOS)) {
      if (scene.level !== level) continue;
      const option = document.createElement("option");
      option.value = key;
      option.textContent = scene.label;
      group.appendChild(option);
    }
    if (group.children.length) select.appendChild(group);
  }
  select.value = state.scenario;
}

function applyLaunchParams() {
  const params = new URLSearchParams(location.search);
  const scenario = params.get("scenario");
  if (scenario && SCENARIOS[scenario]) {
    state.scenario = scenario;
    $("scenario-select").value = scenario;
    newConversation();
  }
  if (params.get("mode") === "repeat") {
    document.querySelector('.mode-btn[data-mode="repeat"]')?.click();
  }
}

init();
