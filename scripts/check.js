#!/usr/bin/env node
/* Hiwar — repository self-check.
   Runs in CI and locally (`npm run check`). Fails loudly on the mistakes
   that usually ship a broken static app: bad JSON, syntax errors,
   references to files that do not exist, a service worker that caches
   ghosts, or a version that drifted between package.json and manifest. */

"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const errors = [];
const notes = [];

const rel = (p) => path.relative(ROOT, p) || ".";
const exists = (p) => fs.existsSync(path.join(ROOT, p));

function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}

function walk(dir, filter) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const relPath = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(relPath, filter));
    else if (filter(relPath)) out.push(relPath);
  }
  return out;
}

/* 1. JSON files parse */
const jsonFiles = [
  "package.json",
  "manifest.json",
  "docs/lesson-curriculum.json",
  "docs/curriculum-pathway.json",
  "docs/lessons/stage-0-writing-direction-and-letter-shapes.json",
  ...walk(".github", (p) => p.endsWith(".json")),
];
const parsed = {};
for (const file of jsonFiles) {
  try {
    parsed[file] = JSON.parse(read(file));
  } catch (err) {
    errors.push(`${file}: invalid JSON — ${err.message}`);
  }
}

/* 2. JavaScript syntax */
const jsFiles = walk("js", (p) => p.endsWith(".js") && !p.includes("vendor"))
  .concat(walk("electron", (p) => p.endsWith(".js")))
  .concat(walk("scripts", (p) => p.endsWith(".js")))
  .concat(walk("api", (p) => p.endsWith(".js")));
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", path.join(ROOT, file)], { stdio: "pipe" });
  } catch (err) {
    errors.push(`${file}: syntax error — ${String(err.stderr || err.message).trim().split("\n")[0]}`);
  }
}

/* 3. Local references in index.html exist */
const html = read("index.html");
const refs = [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((m) => m[1]);
for (const ref of refs) {
  if (/^(https?:|data:|mailto:|tel:|app:)/i.test(ref)) continue;
  const clean = ref.split("?")[0];
  if (!exists(clean)) errors.push(`index.html references a missing file: ${clean}`);
}

/* 4. Service worker precache list is real */
const sw = read("sw.js");
const swAssets = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
for (const asset of swAssets) {
  if (!exists(asset)) errors.push(`sw.js precaches a missing file: ${asset}`);
}
if (!/hiwar-v\d/.test(sw)) errors.push("sw.js: cache name must look like hiwar-v<version>");

/* 5. Manifest sanity */
const manifest = parsed["manifest.json"];
if (manifest) {
  for (const field of ["name", "short_name", "start_url", "display", "icons"]) {
    if (!manifest[field]) errors.push(`manifest.json: missing "${field}"`);
  }
  for (const icon of manifest.icons || []) {
    if (!exists(icon.src.replace(/^\.\//, ""))) {
      errors.push(`manifest.json: icon not found — ${icon.src}`);
    }
  }
  if (!manifest.icons?.some((i) => i.purpose === "maskable")) {
    notes.push("manifest.json: no maskable icon declared");
  }
}

/* 6. Version drift */
const pkg = parsed["package.json"];
/* A shipped asset behind an unchanged cache name is invisible to anyone who has
   already installed the app: the browser keeps serving the old copy. Tying the
   cache to the package version makes that mistake impossible to miss. */
const swCache = (sw.match(/const CACHE = "([^"]+)"/) || [])[1];
if (pkg && swCache && !swCache.includes(pkg.version)) {
  errors.push(`sw.js cache ${swCache} does not carry the package version ${pkg.version}`);
}
if (pkg && manifest && manifest.version && manifest.version !== pkg.version) {
  errors.push(
    `version drift: package.json ${pkg.version} vs manifest.json ${manifest.version}`
  );
}

/* 9. Guided practice content is complete and usable offline */
const guidedSrc = read("js/guided.js");
const sceneBlocks = guidedSrc.split(/\r?\n  (\w+): \{\r?\n    title:/).slice(1);
if (sceneBlocks.length < 42) {
  errors.push(`js/guided.js: expected at least 21 guided scenes, found ${sceneBlocks.length / 2}`);
}
for (const level of ["beginner", "intermediate", "advanced"]) {
  if (!new RegExp(`level: "${level}"`).test(read("js/guided.js"))) {
    errors.push(`js/guided.js: no scene is tagged level "${level}"`);
  }
}
if ((read("js/guided.js").match(/ai: \{ opener:/g) || []).length < 21) {
  errors.push("js/guided.js: every scene needs an ai.opener so the AI tutor can run it");
}
for (let i = 0; i < sceneBlocks.length; i += 2) {
  const key = sceneBlocks[i];
  const body = (sceneBlocks[i + 1] || "").split("\n};")[0];
  const steps = (body.match(/partner: \{/g) || []).length;
  const options = (body.match(/^\s*options: \[/gm) || []).length;
  const arabic = (body.match(/ar: "/g) || []).length;
  const english = (body.match(/en: "/g) || []).length;
  if (steps < 3) errors.push(`js/guided.js: scene "${key}" has only ${steps} steps`);
  if (options !== steps) errors.push(`js/guided.js: scene "${key}" has ${options} option blocks for ${steps} steps`);
  if (arabic !== english || arabic === 0) {
    errors.push(`js/guided.js: scene "${key}" has ${arabic} Arabic lines but ${english} English lines`);
  }
}
if (!/HiwarGuided/.test(guidedSrc)) errors.push("js/guided.js: must expose window.HiwarGuided");
if (!exists("js/guided.js")) errors.push("js/guided.js: missing");
if (!/js\/guided\.js/.test(read("sw.js"))) errors.push("sw.js: js/guided.js is not precached");
if (!/data-mode="guided"/.test(html)) errors.push("index.html: no Guided mode button");

if (errors.length) {
  console.error(`\n✖ ${errors.length} problem(s) found:\n`);
  for (const err of errors) console.error("  • " + err);
  process.exit(1);
}

console.log(
  `✔ Hiwar checks passed — ${jsFiles.length} scripts, ${refs.length} references, ` +
    `${swAssets.length} precached assets, version ${pkg?.version || "?"}`
);


/* 10. First-run preference controls stay aligned with saved learner choices */
const appSrc = read("js/app.js");
if (!/function saveLS\(key, value\)[\s\S]*return true;[\s\S]*return false;/.test(appSrc) ||
    !appSrc.includes("could not save some learning data")) {
  errors.push("js/app.js: local-storage write failures must be surfaced to the learner");
}
if (!/function syncWelcomePreferences\(\)/.test(appSrc)) {
  errors.push("js/app.js: welcome preferences need a shared synchronisation helper");
}
if ((appSrc.match(/syncWelcomePreferences\(\);/g) || []).length < 4) {
  errors.push("js/app.js: saved level/goal changes are not consistently reflected in welcome controls");
}


/* 11. Guided learning path records completions and exposes a safe next lesson */
const pathApp = read("js/app.js");
const pathGuided = read("js/guided.js");
for (const token of ["function getLearningPath()", "function recordGuidedCompletion(", "function renderLearningPath()"]) {
  if (!pathApp.includes(token)) errors.push("learning path: missing " + token);
}
if (!html.includes('id="learning-path-next"')) errors.push("index.html: learning path action is missing");
if (!pathGuided.includes("recordGuidedCompletion(guided.scenario)")) errors.push("js/guided.js: completed guided scenes must update local learning progress");
if (!/hiwar_learning_path/.test(pathApp)) errors.push("js/app.js: learning path must use its own local progress key");
if (!/BACKUP_KEYS = \[[^\]]*LS\.learningPath/.test(pathApp)) errors.push("js/app.js: learning path progress must be included in backup and restore");

/* 12. Lesson reflections are optional, local-only and included in backup/restore */
if (!/function getGuidedReflections\(\)/.test(pathApp) ||
    !/function recordGuidedReflection\(/.test(pathApp) ||
    !/hiwar_lesson_reflections/.test(pathApp)) {
  errors.push("lesson reflections: local read/write helpers and storage key are required");
}
if (!/LS\.reflections/.test(pathApp.match(/const BACKUP_KEYS = \[[^\]]*\]/)?.[0] || "")) {
  errors.push("lesson reflections: must be included in backup and restore");
}
if (!pathGuided.includes("recordGuidedReflection(guided.scenario, value)") ||
    !pathGuided.includes("aria-pressed")) {
  errors.push("guided lesson finish: learner reflection controls and accessible selected state are required");
}


/* 13. App, package, manifest and offline cache versions must stay aligned */
const appVersion = read("js/app.js").match(/const APP_VERSION = "([^"]+)"/)?.[1];
const packageVersion = parsed["package.json"]?.version;
const manifestVersion = parsed["manifest.json"]?.version;
const cacheVersion = read("sw.js").match(/const CACHE = "hiwar-v([^"]+)"/)?.[1];
if (!appVersion || appVersion !== packageVersion || appVersion !== manifestVersion || appVersion !== cacheVersion) {
  errors.push("version mismatch: app, package, manifest and service-worker cache versions must match");
}

/* 14. Guided phrase saving must reuse existing vocabulary storage safely */
if (!/saveVocabWord\(entry\.ar, entry\.en, entry\.tr \|\| ""\)/.test(read("js/guided.js"))) {
  errors.push("guided phrase saving: selected phrases must be added to the existing vocabulary store");
}
if (!read("js/app.js").includes('v.sentence ?')) errors.push("vocabulary list: optional transliteration/example text must be rendered");


/* 15. Vocabulary review is local, scheduled, accessible and backed up */
const reviewApp = read("js/app.js");
if (!reviewApp.includes('vocabReview: "hiwar_vocab_review"') ||
    !reviewApp.includes("function getDueVocabulary()") ||
    !reviewApp.includes("function recordVocabularyReview(") ||
    !reviewApp.includes("function startVocabularyReview()") ||
    !reviewApp.includes("function finishVocabularyReview()")) {
  errors.push("vocabulary review: local scheduling and review flow helpers are required");
}
if (!/BACKUP_KEYS = \[[^\]]*LS\.vocabReview/.test(reviewApp)) {
  errors.push("vocabulary review: review schedule must be included in backup and restore");
}
if (!html.includes('id="btn-vocab-review"')) errors.push("index.html: vocabulary review action is missing");
if (!reviewApp.includes('recordVocabularyReview(item.word, known)')) errors.push("vocabulary review: learner recall rating must update the local schedule");


/* 16. Guided content audit covers every scene; health role-play is clearly framed */
const guidedSource = read("js/guided.js");
const auditDoc = read("docs/LESSON-CONTENT-AUDIT.md");
const metaStart = guidedSource.indexOf("const SCENE_META = {");
const metaEnd = guidedSource.indexOf("\n};", metaStart);
const metaBlock = metaStart >= 0 && metaEnd > metaStart ? guidedSource.slice(metaStart, metaEnd) : "";
const sceneKeys = [...metaBlock.matchAll(/^\s{2}(\w+): \{ label:/gm)].map((match) => match[1]);
if (sceneKeys.length !== 21 || sceneKeys.some((key) => !auditDoc.includes("\`" + key + "\`"))) {
  errors.push("lesson content audit: document must cover every current guided scene");
}
if (!guidedSource.includes("guided-safety-note") ||
    !guidedSource.includes('guided.scenario === "pharmacy" || guided.scenario === "doctor"')) {
  errors.push("health role-play: pharmacy and doctor scenes must show a clear medical disclaimer");
}
if (guidedSource.includes("fasting before a test changes the result")) {
  errors.push("health role-play: broad fasting claim must not be presented as general advice");
}

/* 17. Structured curriculum metadata covers every scene without implying human approval */
const curriculum = parsed["docs/lesson-curriculum.json"];
if (!curriculum || curriculum.schema_version !== "1.0.0" || !Array.isArray(curriculum.scenes)) {
  errors.push("curriculum metadata: versioned scene array is required");
} else {
  const curriculumIds = curriculum.scenes.map((scene) => scene.id);
  if (curriculumIds.length !== 21 || new Set(curriculumIds).size !== 21 ||
      sceneKeys.some((key) => !curriculumIds.includes(key)) ||
      curriculumIds.some((key) => !sceneKeys.includes(key))) {
    errors.push("curriculum metadata: it must contain exactly one record for each of the 21 guided scenes");
  }
  for (const scene of curriculum.scenes) {
    if (!scene.label || !scene.current_goal || !Array.isArray(scene.draft_outcomes) ||
        scene.outcome_status !== "draft_inferred_from_existing_goal") {
      errors.push(`curriculum metadata: scene "${scene.id}" needs traceable draft outcomes and existing lesson context`);
    }
    for (const field of ["vocabulary_targets", "grammar_and_function_targets", "prerequisites", "skill_objectives"]) {
      if (!Array.isArray(scene[field])) errors.push(`curriculum metadata: scene "${scene.id}" field ${field} must be an array`);
    }
    if (scene.dialect_register?.status !== "not_assessed" ||
        scene.review?.status !== "pending_educator_review") {
      errors.push(`curriculum metadata: scene "${scene.id}" must remain explicitly unassessed pending human review`);
    }
    if (scene.review?.reviewer_name || scene.review?.reviewed_at || scene.review?.approval_scope) {
      errors.push(`curriculum metadata: scene "${scene.id}" must not claim review evidence that has not been recorded`);
    }
  }
  const reviewableStatuses = ["language_reviewed", "specialist_reviewed", "approved_for_release"];
  for (const scene of curriculum.scenes) {
    if (reviewableStatuses.includes(scene.review?.status) &&
        (!scene.review?.reviewer_name || !scene.review?.reviewed_at ||
         Number.isNaN(Date.parse(scene.review.reviewed_at)))) {
      errors.push(`curriculum metadata: scene "${scene.id}" cannot be promoted without a named reviewer and valid review date`);
    }
    if (scene.review?.status === "approved_for_release" && !scene.review?.approval_scope) {
      errors.push(`curriculum metadata: scene "${scene.id}" cannot be approved for release without an approval scope`);
    }
  }
}
if (!curriculum?.promotion_rule?.includes("Automated checks never grant editorial approval")) {
  errors.push("curriculum metadata: the human-approval boundary must be documented");
}

/* 18. The pilot packet is linked to exactly one scene and stays unreviewed */
const greetingsScene = curriculum?.scenes?.find((scene) => scene.id === "greetings");
const pilotPath = "docs/reviews/GREETINGS-PILOT-REVIEW.md";
if (!exists(pilotPath) || !read(pilotPath).includes("GREETINGS-PILOT-001")) {
  errors.push("curriculum pilot: the greetings educator review packet must exist and carry its stable ID");
}
if (curriculum?.scenes?.filter((scene) => scene.review_packet?.id === "GREETINGS-PILOT-001").length !== 1 ||
    greetingsScene?.review_packet?.status !== "prepared_for_educator_review" ||
    greetingsScene?.review_packet?.reviewed !== false ||
    greetingsScene?.review_packet?.path !== pilotPath) {
  errors.push("curriculum pilot: exactly the greetings scene must link to an explicitly unreviewed pilot packet");
}

/* 19. Structured pathway integrity: unique units, valid scene links and human review gates. */
const pathway = parsed["docs/curriculum-pathway.json"];
const pathwayUnits = (pathway?.stages || []).flatMap((stage) => stage.units || []);
const unitIds = pathwayUnits.map((unit) => unit.id);
if (!pathway || pathway.schema_version !== "1.0.0" || pathway.product !== "Hiwar") {
  errors.push("curriculum pathway: schema version and product identity are required");
}
if (new Set(unitIds).size !== unitIds.length || unitIds.some((id) => !id)) {
  errors.push("curriculum pathway: every unit must have a unique non-empty id");
}
const sourceSceneIds = new Set((curriculum?.scenes || []).map((scene) => scene.id));
const mappedSceneIds = pathwayUnits.flatMap((unit) => unit.mapped_scene_ids || []);
for (const sceneId of mappedSceneIds) {
  if (!sourceSceneIds.has(sceneId)) errors.push("curriculum pathway: unknown guided scene mapping '" + sceneId + "'");
}
if (new Set(mappedSceneIds).size !== mappedSceneIds.length) {
  errors.push("curriculum pathway: a guided scene must not be mapped to multiple pathway units without an explicit reuse design");
}
for (const sceneId of sourceSceneIds) {
  if (!mappedSceneIds.includes(sceneId)) errors.push("curriculum pathway: existing guided scene is not mapped — " + sceneId);
}
for (const unit of pathwayUnits) {
  if (!Array.isArray(unit.draft_outcomes) || !unit.draft_outcomes.length || unit.draft_outcomes.some((outcome) => typeof outcome !== "string" || !outcome.trim())) {
    errors.push("curriculum pathway: unit '" + unit.id + "' needs draft learning outcomes");
  }
  if (!Array.isArray(unit.skill_focus) || !unit.skill_focus.length) {
    errors.push("curriculum pathway: unit '" + unit.id + "' needs at least one skill focus");
  }
  if (unit.status === "planned" && (unit.mapped_scene_ids || []).length) {
    errors.push("curriculum pathway: planned unit '" + unit.id + "' cannot claim an existing scene mapping");
  }
  if (unit.status === "review_required" && !unit.release_gate) {
    errors.push("curriculum pathway: review-gated unit '" + unit.id + "' needs a release gate");
  }
}
if (!pathway?.review_policy?.includes("Automated checks") || !pathway?.assessment_policy?.includes("transcript similarity")) {
  errors.push("curriculum pathway: human review and assessment limitations must remain explicit");
}

/* 20. Stage 0 pilot lesson has a usable structure but remains safely unpublished. */
const stage0Path = "docs/lessons/stage-0-writing-direction-and-letter-shapes.json";
const stage0 = parsed[stage0Path];
const stage0PacketPath = "docs/reviews/STAGE0-WRITING-DIRECTION-PILOT.md";
if (!stage0 || stage0.product !== "Hiwar" ||
    stage0.lesson_id !== "stage-0-writing-direction-and-letter-shapes" ||
    stage0.content_version !== "1.0.0" ||
    stage0.pathway_unit_id !== "arabic-direction-and-shapes") {
  errors.push("Stage 0 pilot: lesson identity, content version and pathway link are required");
}
if (stage0?.content_status !== "draft_structure_only" ||
    stage0?.publication?.enabled !== false ||
    stage0?.review_record?.status !== "not_reviewed") {
  errors.push("Stage 0 pilot: unreviewed lesson content must remain unpublished");
}
if (!Array.isArray(stage0?.lesson_flow) || stage0.lesson_flow.length < 4 ||
    !Array.isArray(stage0?.content_slots) || !stage0.content_slots.length) {
  errors.push("Stage 0 pilot: a sequenced lesson flow and explicit content slots are required");
}
for (const slot of stage0?.content_slots || []) {
  if (slot.required && !["empty_pending_review", "draft_requires_review"].includes(slot.status)) {
    errors.push("Stage 0 pilot: required content slot '" + slot.id + "' has an unsafe status");
  }
}
if (!stage0?.release_gates?.some((gate) => gate.toLowerCase().includes("qualified arabic educator"))) {
  errors.push("Stage 0 pilot: qualified Arabic educator review must be a release gate");
}
if (!exists(stage0PacketPath) || !read(stage0PacketPath).includes("NOT APPROVED FOR LEARNER RELEASE")) {
  errors.push("Stage 0 pilot: educator review packet must exist and state its release restriction");
}
if (!stage0?.implementation_note?.includes("does not contain approved Arabic teaching content")) {
  errors.push("Stage 0 pilot: implementation boundary must explicitly reject claims of approved Arabic content");
}

/* 20. Public-facing product identity and visual theme stay consistent. */
if (!html.includes("Hiwar (حوار) — Arabic Learning &amp; Conversation") &&
    !html.includes("Hiwar (حوار) — Arabic Learning & Conversation")) {
  errors.push("branding: page title must describe Hiwar as an Arabic learning and conversation platform");
}
if (!html.includes("By HAQQEOUS Technologies") || !html.includes("brand-attribution")) {
  errors.push("branding: visible HAQQEOUS Technologies attribution is required");
}
if (html.includes("hiwar-zynora1.vercel.app")) {
  errors.push("branding: stale Zynora-branded Vercel URL must not remain in public page metadata");
}
if (!html.includes('name="color-scheme" content="light"')) {
  errors.push("branding: the default page theme must be light");
}
if (!read("css/style.css").includes("--bg: #FBF9F4") ||
    !read("css/style.css").includes("--accent: #126E65")) {
  errors.push("visual theme: Hiwar light neutral and green design tokens are required");
}

/* 21. Privacy, AI disclosure and provider identity must not contradict actual data flows. */
const tutorSource = read("api/tutor.js");
const i18nSource = read("js/i18n.js");
for (const misleading of ["nothing uploaded", "Free, private, works offline"]) {
  if (html.toLowerCase().includes(misleading.toLowerCase())) {
    errors.push("privacy disclosure: remove misleading claim '" + misleading + "'");
  }
}
if (!/your messages are sent to Hiwar/.test(html)) {
  errors.push("privacy disclosure: welcome screen must explain that AI messages leave the device");
}
if (!/configured AI provider/.test(html)) {
  errors.push("privacy disclosure: welcome screen must identify external AI-provider processing");
}
if (tutorSource.includes("hiwar-zynora1.vercel.app")) {
  errors.push("AI provider metadata: stale Zynora preview URL must not be used as OpenRouter referrer");
}
if (!tutorSource.includes('process.env.HIWAR_PUBLIC_URL || "https://github.com/zynoraprime2026-dotcom/hiwar"')) {
  errors.push("AI provider metadata: use the configured Hiwar public URL or stable repository fallback");
}
if (!i18nSource.includes("Hiwar (حوار) — Arabic Learning & Conversation") ||
    !i18nSource.includes("حوار — تعلّم العربية والمحادثة")) {
  errors.push("localisation: English and Arabic document titles must describe the Arabic learning platform");
}
if (!html.includes('id="app-version">3.6.0</span>')) {
  errors.push("index.html: fallback version label must match the current release");
}

/* 22. Six-pillar navigation must exist and route to real learner features. */
const pillarIds = ["learn", "listen", "speak", "understand", "practise", "improve"];
for (const pillar of pillarIds) {
  if (!html.includes('data-learning-pillar="' + pillar + '"')) {
    errors.push("learner hub: missing " + pillar + " pillar entry");
  }
}
const pillarApp = read("js/app.js");
if (!pillarApp.includes('document.querySelectorAll("[data-learning-pillar]")')) {
  errors.push("learner hub: pillar controls must have an event handler");
}
for (const action of ['case "learn":', 'case "listen":', 'case "speak":', 'case "understand":', 'case "practise":', 'case "improve":']) {
  if (!pillarApp.includes(action)) errors.push("learner hub: missing action route " + action);
}
if (!/\.learning-pillars-grid\s*\{/.test(read("css/style.css"))) {
  errors.push("learner hub: responsive pillar grid styles are missing");
}


/* 23. Stage 0 player must load the structured lesson, fail closed and keep preview separate from completion. */
const stage0Player = read("js/stage0.js");
if (!html.includes('id="stage0-launch"') || !html.includes('id="stage0-player"') ||
    !html.includes('id="btn-stage0-open"') || !html.includes('id="btn-stage0-close"')) {
  errors.push("Stage 0 player: learner entry point and player view must exist");
}
if (!html.includes('<script src="js/stage0.js"></script>') ||
    !sw.includes('"./js/stage0.js"') ||
    !sw.includes('"./docs/lessons/stage-0-writing-direction-and-letter-shapes.json"')) {
  errors.push("Stage 0 player: player script and lesson JSON must be loaded and precached for offline use");
}
if (!stage0Player.includes('data.content_status !== "draft_structure_only"') ||
    !stage0Player.includes('data.publication?.enabled !== false') ||
    !stage0Player.includes('data.review_record?.status !== "not_reviewed"')) {
  errors.push("Stage 0 player: it must fail closed if lesson review/publication state changes unexpectedly");
}
if (!stage0Player.includes("preview_only_not_lesson_completion") ||
    !stage0Player.includes("does not count as completing the Arabic lesson")) {
  errors.push("Stage 0 player: preview exploration must never be reported as completed lesson progress");
}
if (!stage0Player.includes("localStorage.setItem(PROGRESS_KEY") ||
    !stage0Player.includes("visited: [...visited]")) {
  errors.push("Stage 0 player: preview position and explored steps must be saved locally");
}
if (!html.includes('role="dialog" aria-modal="true" aria-hidden="true"') ||
    !html.includes('id="stage0-review-banner"') ||
    !stage0Player.includes('byId("stage0-player").setAttribute("aria-hidden", "false")') ||
    !stage0Player.includes('byId("stage0-player").setAttribute("aria-hidden", "true")')) {
  errors.push("Stage 0 player: preview dialog must expose and restore accessible modal state");
}
if (!stage0Player.includes("requiredSlotsSafe") || !stage0Player.includes("flowSafe") ||
    !stage0Player.includes("safeReadProgress(lesson.lesson_flow.length)")) {
  errors.push("Stage 0 player: lesson content slots, step structure and saved progress must be validated");
}
if (!stage0Player.includes('event.key === "Tab"') || !stage0Player.includes("returnFocus?.isConnected")) {
  errors.push("Stage 0 player: keyboard focus must stay in the preview and return to its trigger");
}
if (!html.includes('id="app-header"') || !stage0Player.includes('"app-header"')) {
  errors.push("Stage 0 player: modal background must be visually isolated while the preview is open");
}
if (stage0?.lesson_flow?.some((step) => !i18nSource.includes('"' + step.title + '"'))) {
  errors.push("Stage 0 player: dynamic lesson step titles must have Arabic interface translations");
}
if (!html.includes('id="controls-bar"') ||
    !/\.stage0-player\s*\{/.test(read("css/style.css")) ||
    !/\.stage0-launch\s*\{/.test(read("css/style.css"))) {
  errors.push("Stage 0 player: stable panel controls and responsive styles are required");
}
if (pkg?.version !== "3.6.0" || !read("js/app.js").includes('const APP_VERSION = "3.6.0"') ||
    !sw.includes('const CACHE = "hiwar-v3.6.0"') ||
    !html.includes('id="app-version">3.6.0</span>')) {
  errors.push("version drift: interactive learner preview release must align package, app, page and service worker at 3.6.0");
}

/* 24. Reusable exercise mechanics are tested independently of unreviewed lesson content. */
const exerciseSrc = read("js/exercises.js");
const exerciseTests = read("tests/exercises.test.js");
if (!html.includes('<script src="js/exercises.js"></script>') ||
    !sw.includes('"./js/exercises.js"')) {
  errors.push("exercise engine: browser script must load and be included in the offline app shell");
}
for (const type of ['"recognition"', '"matching"', '"sorting"']) {
  if (!exerciseSrc.includes(type)) errors.push("exercise engine: missing supported type " + type);
}
for (const capability of ["function createSession(", "function submitAnswer(", "function requestHint(", "function getProgress("]) {
  if (!exerciseSrc.includes(capability)) errors.push("exercise engine: missing " + capability);
}
if (!exerciseTests.includes("neutral") || !exerciseTests.includes("retry") ||
    !exerciseTests.includes("hints") || !exerciseTests.includes("sorting")) {
  errors.push("exercise engine: neutral automated tests must cover retries, hints and supported activity mechanics");
}
if (!stage0Player.includes('data.content_status !== "draft_structure_only"') ||
    !stage0Player.includes('data.publication?.enabled !== false')) {
  errors.push("exercise engine: Stage 0 must continue to keep unreviewed content unpublished");
}

/* Report only after every repository and product regression check has run. */
if (notes.length) {
  console.log("Notes:");
  for (const note of notes) console.log("  • " + note);
}
if (errors.length) {
  console.error(`\n✖ ${errors.length} problem(s) found:\n`);
  for (const err of errors) console.error("  • " + err);
  process.exit(1);
}
console.log(
  `✔ Hiwar checks passed — ${jsFiles.length} scripts, ${refs.length} references, ` +
    `${swAssets.length} precached assets, version ${pkg?.version || "?"}`
);


/* 25. Lesson release gate and local activity progress must remain independent. */
const releaseGate = read("js/lesson-release.js");
const lessonProgress = read("js/lesson-progress.js");
const releaseTests = read("tests/lesson-release.test.js");
const progressTests = read("tests/lesson-progress.test.js");
if (!html.includes('<script src="js/lesson-release.js"></script>') ||
    !html.includes('<script src="js/lesson-progress.js"></script>') ||
    !sw.includes('"./js/lesson-release.js"') ||
    !sw.includes('"./js/lesson-progress.js"')) {
  errors.push("lesson foundation: release gate and local progress modules must load and be precached");
}
for (const required of ['"approved_for_release"', 'publication?.enabled !== true', 'reviewer_name', 'reviewed_at', 'approval_scope', '"reviewed_approved"']) {
  if (!releaseGate.includes(required)) errors.push("lesson release gate: missing approval requirement " + required);
}
for (const required of ["function createRecord(", "function recordResult(", "function getSummary(", "function load(", "function save(", "contentVersion"]) {
  if (!lessonProgress.includes(required)) errors.push("lesson progress: missing versioned local progress capability " + required);
}
if (!releaseTests.includes("blocks draft") || !releaseTests.includes("required scope") ||
    !progressTests.includes("saves and restores") || !progressTests.includes("corrupt saved data")) {
  errors.push("lesson foundation: tests must cover fail-closed release and versioned local progress");
}
if (stage0Player.includes("HiwarLessonRelease.assertPublishable(")) {
  errors.push("lesson foundation: do not bypass the Stage 0 preview lock or auto-publish content");
}


/* 26. Approved lesson runner coordinates release, exercise UI and local progress. */
const lessonRunner = read("js/lesson-runner.js");
const runnerTests = read("tests/lesson-runner.test.js");
if (!html.includes('<script src="js/lesson-runner.js"></script>') ||
    !sw.includes('"./js/lesson-runner.js"')) {
  errors.push("lesson runner: integration module must load and be precached");
}
for (const required of ["gate.assertPublishable(lesson)", "engine.createSession(lesson.exercises)", "progress.loadResult(", "progress.recordResult(", "content_version"]) {
  if (!lessonRunner.includes(required)) errors.push("lesson runner: missing integration boundary " + required);
}
if (!runnerTests.includes("blocked") || !runnerTests.includes("persists") ||
    !runnerTests.includes("content version") || !runnerTests.includes("does not claim approval")) {
  errors.push("lesson runner: neutral tests must cover release blocking, persistence and version isolation");
}
if (stage0Player.includes("HiwarLessonRunner")) {
  errors.push("lesson runner: Stage 0 must remain disconnected until its content receives real human approval");
}


/* 27. Versioned educator review workflow and local prototype store. */
const reviewSource = read("js/lesson-review.js");
const reviewStore = read("js/lesson-review-store.js");
const reviewTests = read("tests/lesson-review.test.js");
const reviewStoreTests = read("tests/lesson-review-store.test.js");
if (!html.includes('<script src="js/lesson-review.js"></script>') ||
    !html.includes('<script src="js/lesson-review-store.js"></script>') ||
    !sw.includes('"./js/lesson-review.js"') ||
    !sw.includes('"./js/lesson-review-store.js"')) {
  errors.push("lesson review: workflow and local store must load and be precached");
}
for (const required of ["function createReview(", "function updateScope(", "function addFinding(", "function resolveFinding(", "function decide(", "function toReleaseRecord("]) {
  if (!reviewSource.includes(required)) errors.push("lesson review: missing lifecycle capability " + required);
}
for (const required of ["function save(", "function load(", "function listForLesson(", "content_version"]) {
  if (!reviewStore.includes(required)) errors.push("lesson review store: missing versioned storage capability " + required);
}
if (!reviewTests.includes("major and critical") || !reviewTests.includes("scope changes") ||
    !reviewStoreTests.includes("isolated by lesson content version")) {
  errors.push("lesson review: automated tests must cover approval gates, findings and versioned persistence");
}
if (stage0?.content_status !== "draft_structure_only" || stage0?.publication?.enabled !== false ||
    stage0?.review_record?.status !== "not_reviewed") {
  errors.push("lesson review: Stage 0 must remain unpublished and unreviewed");
}


/* 28. Local educator review workspace remains explicitly non-authoritative. */
const educatorPage = read("educator-review.html");
const educatorUi = read("js/educator-review-ui.js");
const educatorTests = read("tests/educator-review-ui.test.js");
if (!educatorPage.includes('js/lesson-review.js') || !educatorPage.includes('js/lesson-review-store.js') ||
    !educatorPage.includes('js/educator-review-ui.js')) errors.push("educator workspace: review modules must be loaded");
if (!sw.includes('"./educator-review.html"') || !sw.includes('"./css/educator-review.css"') ||
    !sw.includes('"./js/educator-review-ui.js"')) errors.push("educator workspace: page and assets must be precached");
for (const phrase of ["not an official approval system", "self-declared", "does not publish", "confidential learner information"]) {
  if (!educatorPage.includes(phrase)) errors.push("educator workspace: missing safety boundary " + phrase);
}
for (const capability of ["function validateImportedRecord(", "function serializeRecord(", "content_version", "textContent"]) {
  if (!educatorUi.includes(capability)) errors.push("educator workspace: missing safe workflow capability " + capability);
}
if (educatorUi.includes("innerHTML")) errors.push("educator workspace: dynamic content must not use innerHTML");
if (!educatorTests.includes("different lesson or content version") || !educatorTests.includes("malformed review records")) {
  errors.push("educator workspace: import tests must cover lesson/version mismatch and malformed records");
}
if (!educatorPage.includes("localStorage") && !educatorUi.includes("root.localStorage")) {
  errors.push("educator workspace: local-only storage boundary must remain explicit");
}
if (stage0?.content_status !== "draft_structure_only" || stage0?.publication?.enabled !== false || stage0?.review_record?.status !== "not_reviewed") {
  errors.push("educator workspace: Stage 0 must remain unpublished and unreviewed");
}
/* 29. Lesson authoring workspace must remain a local, draft-only authoring surface. */
const authoringPage = read("lesson-authoring.html");
const authoringCore = read("js/lesson-authoring.js");
const authoringUi = read("js/lesson-authoring-ui.js");
const authoringTests = read("tests/lesson-authoring.test.js");
const authoringGuide = read("docs/LESSON-AUTHORING-WORKSPACE.md");
if (!authoringPage.includes('js/lesson-authoring.js') || !authoringPage.includes('js/lesson-authoring-ui.js')) {
  errors.push("lesson authoring: page must load its core and UI modules");
}
for (const asset of ['"./lesson-authoring.html"', '"./css/lesson-authoring.css"', '"./js/lesson-authoring.js"', '"./js/lesson-authoring-ui.js"']) {
  if (!sw.includes(asset)) errors.push("lesson authoring: missing offline asset " + asset);
}
for (const required of ["function validateDraft(", "function createDraft(", "function validateImportedDraft(", "function serializeDraft(", "publication.enabled=false"]) {
  if (!authoringCore.includes(required)) errors.push("lesson authoring: missing draft safety contract " + required);
}
for (const phrase of ["local drafts only", "does not update the repository", "publication disabled", "qualified Arabic educator"]) {
  if (!authoringPage.includes(phrase)) errors.push("lesson authoring: missing visible boundary " + phrase);
}
if (authoringUi.includes("innerHTML") || !authoringUi.includes("root.localStorage")) {
  errors.push("lesson authoring: use safe DOM text and clearly local persistence");
}
if (!authoringTests.includes("without changing source") || !authoringTests.includes("rejects published") ||
    !authoringTests.includes("newer content version")) {
  errors.push("lesson authoring: tests must cover source immutability, publication gate and versioning");
}
if (!authoringGuide.includes("source JSON file is never modified") ||
    !authoringGuide.includes("cannot mark content slots as educator-approved")) {
  errors.push("lesson authoring: documentation must state source and review boundaries");
}
if (stage0?.content_status !== "draft_structure_only" || stage0?.publication?.enabled !== false ||
    stage0?.review_record?.status !== "not_reviewed") {
  errors.push("lesson authoring: Stage 0 must remain unpublished and unreviewed");
}
/* 30. Exercise authoring is structural, draft-only and integrated with lesson drafts. */
const exerciseAuthoring = read("js/exercise-authoring.js");
const exerciseAuthoringTests = read("tests/exercise-authoring.test.js");
const exerciseAuthoringPage = read("lesson-authoring.html");
const exerciseAuthoringUi = read("js/lesson-authoring-ui.js");
const exerciseAuthoringGuide = read("docs/EXERCISE-AUTHORING.md");
if (!exerciseAuthoringPage.includes('<script src="js/exercise-authoring-ui.js"></script>') ||
    !sw.includes('"./js/exercise-authoring-ui.js"') ||
    !exerciseAuthoringUi.includes('EXUI.render')) {
  errors.push("visual exercise authoring: native form editor must load and be precached");
}
const visualExerciseUi = read("js/exercise-authoring-ui.js");
for (const capability of ["function render(", "Add choice", "Correct answer", "Correct matching item", "Correct group", "Answer explanation", "textContent"]) {
  if (!visualExerciseUi.includes(capability)) errors.push("visual exercise authoring: missing form capability " + capability);
}
for (const capability of ["function renderLearnerPreview(", "Learner preview", "Check preview answer", "Preview answer is correct.", "pair.rightId", "item.groupId"]) {
  if (!visualExerciseUi.includes(capability)) errors.push("learner exercise preview: missing capability " + capability);
}
if (!read("tests/exercise-authoring-ui.test.js").includes("interactive answer checking") ||
    !read("css/lesson-authoring.css").includes(".learner-preview")) {
  errors.push("learner exercise preview: tests and responsive preview styling are required");
}
if (visualExerciseUi.includes("innerHTML") || exerciseAuthoringPage.includes("Edit the structured JSON")) {
  errors.push("visual exercise authoring: teachers must have safe form controls instead of JSON editing");
}
if (!exerciseAuthoringPage.includes('<script src="js/exercises.js"></script>') ||
    !exerciseAuthoringPage.includes('<script src="js/exercise-authoring.js"></script>') ||
    !exerciseAuthoringPage.includes('data-add-exercise="recognition"') ||
    !exerciseAuthoringPage.includes('data-add-exercise="matching"') ||
    !exerciseAuthoringPage.includes('data-add-exercise="sorting"')) {
  errors.push("exercise authoring: workspace must load the engine and expose all three exercise types");
}
if (!sw.includes('"./js/exercise-authoring.js"')) errors.push("exercise authoring: authoring module must be precached");
for (const required of ["function starter(", "function validate(", "function validateAll(", "function serialize(", "function importExercises("]) {
  if (!exerciseAuthoring.includes(required)) errors.push("exercise authoring: missing capability " + required);
}
for (const phrase of ["answerExplanation", "editorial_status", "draft_requires_review", "at most 100"]) {
  if (!exerciseAuthoring.includes(phrase)) errors.push("exercise authoring: missing review or validation constraint " + phrase);
}
if (!exerciseAuthoringUi.includes("EX.validateAll") || !exerciseAuthoringUi.includes("exerciseEditorsValid") ||
    exerciseAuthoringUi.includes("innerHTML")) {
  errors.push("exercise authoring: editor must validate content and use safe DOM APIs");
}
if (!exerciseAuthoringTests.includes("answer key") || !exerciseAuthoringTests.includes("exports and imports") ||
    !exerciseAuthoringTests.includes("unique exercise IDs")) {
  errors.push("exercise authoring: tests must cover answer keys, import/export and ID uniqueness");
}
if (!exerciseAuthoringGuide.includes("does not prove that an answer is linguistically correct") ||
    !exerciseAuthoringGuide.includes("cannot approve exercises")) {
  errors.push("exercise authoring: documentation must preserve educator review boundary");
}
if (!read("js/lesson-authoring.js").includes("exerciseAuthoring.validateAll(lesson.exercises||[])") ||
    !read("js/lesson-authoring.js").includes("draft.exercises=[]")) {
  errors.push("exercise authoring: lesson draft must validate and retain exercise collection");
}

/* 31. Whole-lesson draft preview stays local, temporary and separate from publication. */
const draftPreviewPage = read("lesson-preview.html");
const draftPreview = read("js/lesson-draft-preview.js");
const draftPreviewTests = read("tests/lesson-draft-preview.test.js");
const draftPreviewGuide = read("docs/LESSON-DRAFT-PREVIEW.md");
if (!authoringPage.includes('id="preview-lesson"') ||
    !authoringUi.includes('root.location.href="lesson-preview.html"') ||
    !authoringUi.includes('["save-draft","export-draft","import-draft","add-outcome","preview-lesson"]')) {
  errors.push("lesson draft preview: authoring workspace must save and expose the learner preview action");
}
for (const asset of ['"./lesson-preview.html"', '"./css/lesson-draft-preview.css"', '"./js/lesson-draft-preview.js"', '"./js/lesson-draft-preview-page.js"']) {
  if (!sw.includes(asset)) errors.push("lesson draft preview: missing offline asset " + asset);
}
if (!draftPreviewPage.includes('id="preview-content"') ||
    !draftPreviewPage.includes('js/lesson-draft-preview.js') ||
    !draftPreviewPage.includes('js/lesson-draft-preview-page.js') ||
    !draftPreviewPage.includes('js/exercise-ui.js') ||
    !draftPreviewPage.includes('js/exercise-authoring.js')) {
  errors.push("lesson draft preview: page must load its content host and reusable learner exercise renderer");
}
for (const capability of ["function loadDraft(", "function createState(", "function nextStep(", "function nextExercise(", "function progress(", "function mount("]) {
  if (!draftPreview.includes(capability)) errors.push("lesson draft preview: missing capability " + capability);
}
if (draftPreview.includes("localStorage.setItem") || draftPreview.includes("HiwarLessonRelease") ||
    draftPreview.includes("publication.enabled=true")) {
  errors.push("lesson draft preview: must not persist learner progress or bypass the publication boundary");
}
if (!draftPreviewTests.includes("through steps then into activities") ||
    !draftPreviewTests.includes("does not alter the source draft") ||
    !draftPreviewTests.includes("valid locally saved Hiwar draft")) {
  errors.push("lesson draft preview: tests must cover safe loading, navigation and source isolation");
}
if (!draftPreviewGuide.includes("not a lesson publication") ||
    !draftPreviewGuide.includes("does not write learner progress")) {
  errors.push("lesson draft preview: documentation must preserve non-publication and local-only boundaries");
}
if (!read("css/lesson-draft-preview.css").includes("@media(max-width:600px)")) {
  errors.push("lesson draft preview: responsive mobile styling is required");
}
const authoringRecoveryUi = read("js/lesson-authoring-ui.js");
if (!authoringRecoveryUi.includes("recoveryRequired=true") || !authoringRecoveryUi.includes("root.confirm(") || !authoringRecoveryUi.includes("preservedRawDraft") || !authoringRecoveryUi.includes("function downloadPreserved(") || !authoringRecoveryUi.includes("Browser storage could not be read") || !authoringRecoveryUi.includes("cannot export a value it could not read") || !authoringPage.includes("download-preserved") || authoringRecoveryUi.includes("removeItem(KEY)")) {
  errors.push("lesson authoring recovery: preserve unreadable saved drafts and require explicit confirmation before replacement");
}

/* 33. Tutor responses are versioned, bounded and backward-compatible. */
const tutorResponseSource = read("js/tutor-response.js");
const tutorResponseTests = read("tests/tutor-response.test.js");
const tutorAppSource = read("js/app.js");
if (!html.includes('js/tutor-response.js') ||
    !sw.includes('"./js/tutor-response.js"') ||
    !tutorAppSource.includes("window.HiwarTutorResponse?.parse(raw)")) {
  errors.push("tutor response: browser adapter must load before the app and be available offline");
}
for (const phrase of ["schema_version", "arabic_text", "support_translation", "support_language", 'language !== "en"', "function parseLegacy("]) {
  if (!tutorResponseSource.includes(phrase)) errors.push("tutor response: missing contract validation or legacy compatibility for " + phrase);
}
for (const phrase of ["versioned English structured tutor response", "unsupported or mismatched", "existing AR/TR/EN/FEEDBACK", "malformed and incomplete"]) {
  if (!tutorResponseTests.includes(phrase)) errors.push("tutor response tests: missing case " + phrase);
}
if (!tutorAppSource.includes("Return exactly one valid JSON object") ||
    !tutorAppSource.includes("support_language") ||
    !tutorAppSource.includes("could not safely read")) {
  errors.push("tutor response: prompt and malformed-response recovery must be explicit");
}

if (errors.length) {
  console.error("\n✖ " + errors.length + " problem(s) found:\n");
  for (const err of errors) console.error("  • " + err);
  process.exit(1);
}
console.log("✔ Educator review workspace regression checks passed.");


/* 32. Local storage recovery distinguishes absent, corrupt and inaccessible data. */
const reviewStoreSource = read("js/lesson-review-store.js");
const progressSource = read("js/lesson-progress.js");
const runnerSource = read("js/lesson-runner.js");
const recoveryTests = read("tests/lesson-review-store.test.js") + read("tests/lesson-progress.test.js") + read("tests/lesson-runner.test.js");
const recoveryDoc = read("docs/LOCAL-STORAGE-RECOVERY.md");
for (const [name, source] of [["review store", reviewStoreSource], ["lesson progress", progressSource]]) {
  if (!source.includes("function loadResult(") ||
      !source.includes('"found"') || !source.includes('"missing"') ||
      !source.includes('"corrupt"') || !source.includes('"unavailable"')) {
    errors.push(name + ": recovery-aware loadResult must distinguish all four storage outcomes");
  }
}
if (!runnerSource.includes("progress.loadResult(") ||
    !runnerSource.includes('loaded.status !== "corrupt"') ||
    !runnerSource.includes('loaded.status !== "unavailable"')) {
  errors.push("lesson runner: corrupt or inaccessible progress must disable persistence instead of overwriting saved data");
}
for (const phrase of ["distinguishes missing, unavailable and corrupt", "never overwritten", "left untouched"]) {
  if (!recoveryTests.includes(phrase)) errors.push("local storage recovery tests: missing coverage for " + phrase);
}
if (!recoveryDoc.includes("A read failure never clears") ||
    !recoveryDoc.includes("will not overwrite the original value")) {
  errors.push("local storage recovery: preservation rules must be documented");
}
if (!read("js/educator-review-ui.js").includes("Store.loadResult(") ||
    !read("js/educator-review-ui.js").includes("reviewStorageBlocked")) {
  errors.push("educator review UI: must block replacement when saved review data is corrupt or unavailable");
}


/* 33. Multilingual learner preferences remain explicit, local and validated */
const preferenceSource = read("js/learner-preferences.js");
const preferenceTests = read("tests/learner-preferences.test.js");
if (!exists("js/learner-preferences.js") || !exists("tests/learner-preferences.test.js")) {
  errors.push("learner preferences: module and regression tests are required");
}
if (!html.includes('id="set-support-language"') ||
    !html.includes("Hausa — planned, not yet reviewed") ||
    !html.includes("Twi — planned, not yet reviewed")) {
  errors.push("learner preferences: only reviewed support languages may be enabled");
}
if (!/supportLanguage: "en"/.test(preferenceSource) ||
    !/showTranslations: true/.test(preferenceSource) ||
    !/showTransliteration: false/.test(preferenceSource)) {
  errors.push("learner preferences: safe defaults are required");
}
if (!/HiwarLearnerPreferences/.test(appSrc) ||
    !/state.settings.supportLanguage/.test(appSrc) ||
    !/state.settings.showTranslations/.test(appSrc) ||
    !/state.settings.showTransliteration/.test(appSrc)) {
  errors.push("learner preferences: app must persist and pass validated preferences");
}
if (!/learner-preferences\.js/.test(sw)) errors.push("sw.js: learner preferences must be precached");
if (!/unknown or unvalidated support languages safely fall back/.test(preferenceTests)) {
  errors.push("learner preferences: unsupported-language fallback test is required");
}


/* 34. Assistant replies must never silently lose their English translation */
if (!/English translation unavailable — tap to retry/.test(appSrc) ||
    !/translation service returned an empty result/i.test(appSrc) ||
    !/English translation unavailable — retry/.test(appSrc)) {
  errors.push("translations: missing or empty English translations must remain visible and retryable");
}


/* 35. Listen phrase generation must never accept English as Arabic. */
const phraseParser = read("js/tutor-response.js");
const phraseTests = read("tests/tutor-response.test.js");
const phraseApp = read("js/app.js");
if (!phraseParser.includes("function hasArabicLetters(") ||
    !phraseParser.includes("!hasArabicLetters(ar)") ||
    !phraseParser.includes("!hasArabicLetters(out.ar)")) {
  errors.push("Listen phrase generation: Arabic fields must be validated for Arabic script");
}
if (!phraseApp.includes("arabic_text") ||
    !phraseApp.includes("MUST contain a real Arabic-script sentence") ||
    !phraseApp.includes("did not provide an English translation")) {
  errors.push("Listen phrase generation: prompt and required English translation validation are missing");
}
for (const phrase of [
  "rejects English repeated in the Arabic field",
  "rejects legacy phrase responses",
  "unlabelled English response",
  "accepts Arabic script with a distinct English translation",
]) {
  if (!phraseTests.includes(phrase)) errors.push("Listen phrase tests: missing regression case " + phrase);
}
