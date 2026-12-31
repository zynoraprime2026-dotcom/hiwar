# Hiwar — حوار

**A patient Arabic-learning and conversation platform, developed within HAQQEOUS Technologies.**

Hiwar (حوار, "dialogue") gives every learner a judgment-free place to learn and *speak*
Arabic: guided lessons, conversation practice, listening, vocabulary and gentle feedback.
Hiwar is an independently developed product in the HAQQEOUS Technologies ecosystem.
It has its own product identity, codebase and learning roadmap; it does not depend on
HAQQEOUS AI or IKN to operate.

No learner account is required. Practice progress and chat history are stored locally
on the learner's device. When the shared AI tutor is used, the conversation is sent to
Hiwar's serverless tutor endpoint and then to the configured AI provider.

[**Open Hiwar in the browser**](https://hiwar-zynora1.vercel.app/) ·
[**Download the Windows app**](https://github.com/zynoraprime2026-dotcom/hiwar/releases/latest) ·
[Report a problem](https://github.com/zynoraprime2026-dotcom/hiwar/issues)

---

## Screenshots

| Guided practice | Your reply, compared on device | Scene complete |
|---|---|---|
| ![Welcome screen offering free practice or the AI tutor](docs/screenshots/welcome.png) | ![A guided reply with a transcript-match score](docs/screenshots/guided-reply.png) | ![Finishing a scene](docs/screenshots/guided-complete.png) |

![Built-in dictionary](docs/screenshots/dictionary.png)

## Why it exists

Private tutors cost money, apps want subscriptions, and many people learning Arabic
have nobody to practise with. Hiwar aims to close that gap: it runs on a phone, a laptop
or a Windows desktop, and offers guided practice without an account or personal AI key.
When the shared tutor is enabled, learners can also practise with AI. It is developed
as an accessible learning service, with a commitment to useful, affordable practice
and a learning experience that can grow responsibly.

## Product home and independence

Hiwar is part of **HAQQEOUS Technologies**. Its Arabic-learning experience, application
code, curriculum, AI tutor integration and release process are maintained as a distinct
product. Future integrations with HAQQEOUS AI or IKN must use explicit, documented
interfaces and must not make Hiwar dependent on those products for core operation.

## What it does

| | |
|---|---|
| 🧭 **Guided practice** | 21 scripted conversations that need no key, no account and no connection |
| 💬 **Real conversation** | Modern Standard Arabic, or Egyptian and Levantine dialect |
| 🎤 **Voice in, voice out** | Speak your reply with the mic; tap any bubble to hear it read aloud |
| ✏️ **Gentle corrections** | Mistakes explained in simple English with the corrected Arabic |
| 🎧 **Listen & repeat** | The tutor speaks a phrase, you repeat it, and Hiwar compares the speech-recognition transcript with the target phrase. This is not a validated pronunciation assessment. |
| 🎤 **Speak your guided replies** | Tap *Say it* on any guided line and compare the recognised transcript with the expected reply, on device, with no key |
| 👆 **Tap to learn** | Tap any word for its meaning, then save it to your vocabulary |
| 📖 **Built-in dictionary** | Browse alif to yāʾ, search in Arabic or English, works offline |
| 🎯 **Study hub** | Vocabulary quiz and mistakes flashcards built from your own practice |
| 🧾 **Session summary** | A recap of new words, weak points and what to practise next |
| 🎭 **21 scenes, three levels** | Beginner to advanced: market, taxi, pharmacy, school, mosque, hotel, airport, phone, opinions and more |
| 📊 **Three levels** | Beginner (vocalized, short), intermediate, advanced (idioms and nuance) |
| 🔥 **Streak & daily goal** | Small daily steps instead of one heroic session |
| 📱 **Installable everywhere** | Phone home screen, laptop window, or native Windows desktop app |
| 🔌 **Offline-ready** | The whole app shell is cached; only the AI needs a connection |
| 💾 **Backup & restore** | Export your streak, vocabulary and corrections to a JSON file |

## Where it runs

| | |
|---|---|
| **Vercel (primary)** | https://hiwar-zynora1.vercel.app — every push to `main` deploys automatically |
| **GitHub Pages (mirror)** | https://zynoraprime2026-dotcom.github.io/hiwar/ |
| **Windows 10/11** | Installer and portable `.exe` on the [releases page](https://github.com/zynoraprime2026-dotcom/hiwar/releases/latest) |

### Turning on the shared tutor

The AI tutor can run without asking anyone for a key: `api/tutor.js` keeps one key on the server and
proxies the conversation. To switch it on, add an environment variable in Vercel (Project → Settings →
Environment Variables, Production):

| Variable | Value |
|---|---|
| `GEMINI_API_KEY` | a free key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `OPENROUTER_API_KEY` | or a key from [openrouter.ai/keys](https://openrouter.ai/keys) |

Any one of them is enough. A Google key is recognised by its prefix (`AQ.` or `AIza`) even if it is
stored under `OPENROUTER_API_KEY`, which is how this deployment is set up. If neither exists, the
Vercel AI Gateway is used when the project has an OIDC token.

Optional: `TUTOR_MODEL` forces a single model across configured providers; otherwise the endpoint tries its ordered provider/model fallback list. `TUTOR_DAILY_PER_IP` (default 40) and `TUTOR_DAILY_TOTAL` (default 1500) are best-effort in-memory limits only and are not durable spending controls across serverless instances. Configure provider-side budgets and alerts. `HIWAR_PUBLIC_URL` sets the public site URL sent as the OpenRouter HTTP referrer; until a canonical domain is configured, the GitHub repository URL is used as a fallback. Without a configured provider the endpoint reports `configured: false` and Hiwar stays on guided practice, which works offline.

`vercel.json` pins the deployment to plain static files: no install step and no build step, so
Vercel serves `index.html` and the assets as they are.

## Stage 0 Arabic foundations pilot

The app includes a preview player for the first pre-beginner lesson, **Arabic Writing
Direction and Letter Shapes**. It reads its lesson sequence from
`docs/lessons/stage-0-writing-direction-and-letter-shapes.json`, saves the learner's
preview position locally, and can be explored without an AI tutor connection.

This is intentionally a **preview of the lesson structure, not a released Arabic lesson**.
Arabic examples, positional labels, instructional content and answer keys remain locked
until a qualified Arabic educator reviews them. Preview navigation is not counted as
completed lesson progress. The player and lesson data are included in the service-worker
precache for offline access.

See [the Stage 0 educator review packet](docs/reviews/STAGE0-WRITING-DIRECTION-PILOT.md)
for the review scope and release gates.

Lesson authors can also save a local draft in the [lesson authoring workspace](lesson-authoring.html) and open a learner-style [draft preview](lesson-preview.html). The preview is temporary and does not approve or publish content.

## Get started

1. Open the app — in a browser, on a home screen, or in the Windows app.
2. Choose your level and daily goal, then **Start free practice** and work through a guided scene.
   Nothing to install, no account; it runs offline.
3. Tap **Talk to the AI tutor** whenever you want free conversation with corrections and voice.
   It is free and there is nothing to set up.
4. Pick a scene and level, then speak or type in Arabic.

You do not need to supply a personal API key or create an account to use guided practice.
The shared AI tutor is available when the deployment has a provider configured. Learners
who choose to configure a personal provider can do so in Settings; see *Deploy the web app*
if you are running your own copy.

## Install

**Windows** — download from [Releases](https://github.com/zynoraprime2026-dotcom/hiwar/releases/latest):
`Hiwar Setup <version>.exe` installs normally (per-user, no admin rights needed);
`Hiwar <version>.exe` is portable — run it from anywhere, including a USB stick.

**Android** — Chrome menu → *Install app* (or the 📥 button inside Hiwar).

**iPhone / iPad** — Safari → Share → *Add to Home Screen*.

**Laptop browser** — the install icon in the address bar, or *Install Hiwar* in the menu.

## Run it locally

```bash
npm run serve      # http://localhost:4173 — no dependencies needed
npm run check      # validate scripts, JSON, asset references, service worker
```

Opening `index.html` directly also works, but a real http origin is needed for the
service worker and PWA install, so prefer `npm run serve`.

## Build the desktop app

```bash
npm install
npm start          # run the desktop shell
npm run dist:win   # Windows installer + portable .exe in dist/
npm run dist:mac   # macOS .dmg
npm run dist:linux # Linux AppImage
```

Windows builds are produced automatically by GitHub Actions
(`.github/workflows/desktop.yml`) on every push to `main`, and published as a GitHub
Release when you push a tag:

```bash
git tag v2.0.0
git push origin v2.0.0
```

The desktop shell (`electron/`) serves the app from a privileged `app://` origin, keeps
the renderer sandboxed (no Node access), opens external links in the system browser,
remembers window size and position, and adds a native menu with `Ctrl+N` for a new chat.

## Deploy the web app

- **Vercel** — import the repository; `vercel.json` already sets security headers, keeps
  `sw.js` uncached, and allows the microphone only for the app itself.
- **GitHub Pages** — served from `main`, no build step.
- **Netlify** — publish directory `.`, no build command.

The app is plain HTML, CSS and JavaScript with no bundler, so any static host works.

## Project layout

```
index.html          single-page app shell
css/style.css       theme, layout, responsive and accessibility rules
js/app.js           state, AI plumbing, chat, voice, repeat mode, quizzes
js/stage0.js         gated Stage 0 lesson preview and local preview progress
docs/lessons/        structured lesson data contracts and curriculum content
js/dictionary.js    offline dictionary data and lookup
js/vendor/          locally vendored Tailwind (no CDN, works offline)
fonts/              self-hosted Inter and Noto Naskh Arabic
electron/           desktop shell (main process + preload bridge)
scripts/            check.js (CI self-check), serve.js (local server)
manifest.json       PWA manifest and install shortcuts
sw.js               offline cache and navigation fallback
```

## Privacy

No learner accounts, analytics or advertising trackers are used by the app. Streak,
vocabulary, corrections and chat history live in `localStorage` on your device. When
you use the shared AI tutor, the conversation is sent to Hiwar's serverless endpoint
and forwarded to its configured AI provider; provider-side processing and retention
are governed by that provider's policies. See [SECURITY.md](SECURITY.md).

## Contributing

Corrections to the Arabic, better scenarios, new dialects and accessibility fixes are
all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) — use it, fork it, teach with it, ship it. Attribution is appreciated but
not required.

---

Built by [Abdul Rahim Abubakar](https://github.com/zynoraprime2026-dotcom) · صدقة جارية
for everyone learning Arabic.


## Lesson authoring and educator review (3.0.0)

Hiwar includes a version-specific review workflow for lesson sequence, Arabic content, answer keys and accessibility. Review findings are tracked by severity and approval is blocked while major or critical findings remain open. The workflow can prepare a structured release record, but it does not verify reviewer credentials or judge educational correctness. Review records may be stored in local browser storage for development only; this is not tamper-resistant or suitable as authoritative institutional approval. Stage 0 remains unpublished and requires qualified educator review.


## Educator review workspace prototype

A separate development page is available at [educator-review.html](educator-review.html). It supports local review records, four review scopes, findings, decisions, and version-checked JSON import/export. It is **not** an authenticated or authoritative approval system: reviewer qualifications are not verified, local records are editable, and recording approval does not publish a lesson. See [the workspace boundary and operating notes](docs/EDUCATOR-REVIEW-WORKSPACE.md). Stage 0 remains unpublished and requires qualified Arabic educator review.


## Lesson authoring workspace prototype (3.2.0)

The separate [lesson-authoring.html](lesson-authoring.html) page creates a versioned local draft from the Stage 0 lesson structure. Authors can edit outcomes and lesson-step wording, save locally, and import/export JSON drafts. The source lesson file is not changed by the browser editor. Content slots remain unreviewed, the release record is reset, and publication remains disabled. This is a local authoring prototype, not collaborative or server-backed content management. See [the authoring workspace guide](docs/LESSON-AUTHORING-WORKSPACE.md).


## Interactive exercise authoring (3.3.0)

The lesson authoring workspace now supports draft recognition, matching and sorting activities. It uses the reusable exercise engine to validate structure and answer-key references, requires draft-only editorial status, hints and an answer explanation, and includes exercises in lesson draft import/export. Neutral templates are placeholders only; structural validation does not certify Arabic correctness or pedagogy. Qualified educator review remains required. See [Exercise Authoring](docs/EXERCISE-AUTHORING.md).


### Visual exercise authoring (3.4.0)

The lesson authoring workspace includes form-based editors for recognition, matching and sorting activities, including choices/pairs/groups, answer keys, hints and explanations. Teachers do not need to edit raw JSON for routine authoring. Drafts remain local or exported files, structurally validated, unpublished and subject to qualified educator review.
