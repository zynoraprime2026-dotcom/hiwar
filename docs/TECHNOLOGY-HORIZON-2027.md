# Hiwar Technology Horizon and 2027 Readiness Roadmap

**Product:** Hiwar (حوار)  
**Parent:** HAQQEOUS Technologies  
**Planning horizon:** 2027–2030  
**Status:** Strategic direction; capability adoption requires separate evaluation and approval  
**Date:** 2 January 2027

## 1. Strategic position

Hiwar should evolve from a conventional Arabic-learning web application into a multilingual, voice-first, adaptive Arabic-learning platform.

The objective is not to adopt every new AI release. The objective is to build durable learning capabilities that can use better technology as it becomes available, while preserving educational quality, learner privacy, affordability, accessibility and provider independence.

## 2. Technology signals to monitor

### A. Real-time speech-to-speech AI

AI systems are increasingly able to listen, reason, translate and respond in a continuous spoken interaction. Examples announced by providers in 2026 include OpenAI realtime audio models and Google's Gemini Live family.

**Hiwar implication:** design a future live conversation mode with natural turn-taking, interruption handling, low-latency replies and optional bilingual captions. Do not make it the first dependency: validate the text tutor, translations, privacy and cost first.

### B. Multilingual translation and code-switching

Speech and text systems are expanding language coverage and real-time translation. Broad advertised language counts do not prove equal quality for every language, dialect or educational task.

**Hiwar implication:** separate Arabic learning language, learner support language and Arabic variety. Validate each support language with human-reviewed beginner examples before listing it as supported. English is the initial baseline; Hausa and Twi are candidates to investigate, not yet validated support.

### C. Speech recognition and speech generation

Streaming transcription and increasingly natural speech generation are becoming more accessible across cloud and device environments.

**Hiwar implication:** provide Arabic listening, replay, slower playback, speech-to-text and clear fallbacks. Evaluate recognition specifically for MSA and each dialect track. A transcript match is not a phonetic pronunciation assessment. Do not award pronunciation scores without validated methods and human-reviewed evaluation samples.

### D. On-device and smaller AI models

Smaller models and mobile speech components are progressing, including offline-capable speech recognition and synthesis demonstrations.

**Hiwar implication:** architect optional local capabilities for low-latency, privacy-sensitive and low-connectivity use. Keep heavy reasoning and complex dialogue on a replaceable server-side provider where necessary. Do not require learners to download large models or assume all devices can run them.

### E. Adaptive AI tutors and controlled agents

AI products are moving from one-turn answers towards context-aware systems that can plan, use tools and maintain task context.

**Hiwar implication:** build a bounded learning orchestrator that selects the next exercise using curriculum goals and learner-approved progress signals. Keep deterministic curriculum rules and reviewed content in control. The AI may recommend practice; it must not silently rewrite curriculum, publish lessons or make unsupported proficiency claims.

### F. Multimodal and spatial learning

Models increasingly accept combinations of text, audio and visual context. Cameras, wearables and immersive interfaces may make object-based language practice more natural.

**Hiwar implication:** consider a later camera-assisted vocabulary mode (identify an object, show reviewed Arabic vocabulary, hear it and practise a sentence). Treat camera access as optional and consent-based. Do not collect images by default.

### G. Evaluation, provenance and safety

As AI becomes more capable, reliability, traceability, evaluation and disclosure become more important.

**Hiwar implication:** maintain test sets for Arabic accuracy, translation quality, dialect consistency, age-appropriate explanations, refusal boundaries, privacy and cost. Store model/provider/version metadata for internal evaluation where proportionate. Clearly distinguish AI-generated suggestions from educator-reviewed curriculum.

## 3. Target architecture

Keep Hiwar's learning logic independent of any vendor.

1. **Learner experience:** accessible web/PWA interface, Arabic-first content, translation, transcript, playback and voice controls.
2. **Learner preference layer:** support language, Arabic variety, level, translation visibility, transliteration and playback speed.
3. **Learning orchestration:** reviewed curriculum, bounded context, progress signals and next-activity selection.
4. **Tutor contract:** versioned structured output containing Arabic text, support translation, language tag, optional transliteration, feedback and next prompt.
5. **Language services:** replaceable translation, speech recognition and speech synthesis adapters.
6. **Provider gateway:** server-side credentials, timeouts, bounded history, usage accounting, rate/cost controls and provider selection.
7. **Privacy and resilience:** data minimisation, no unnecessary raw audio retention, graceful non-AI learning paths and explicit handling of unsupported devices.

The browser must never receive secret provider API keys. Model output must be validated and rendered as text, not trusted HTML.

## 4. Roadmap

### 2027 — Strong foundations and useful voice

- Complete the English–Arabic bilingual tutor with translation shown by default.
- Add a distinct support-language preference, independent of interface language and Arabic variety.
- Move tutor responses towards a versioned structured schema with validation and compatibility tests.
- Improve beginner conversation design, short turns, gentle corrections and transparent translation recovery.
- Add robust playback speed and voice capability/fallback handling.
- Evaluate speech recognition quality across MSA and selected dialects.
- Add a repeatable Arabic/translation evaluation set with educator review.
- Introduce adaptive practice using explicit, local learner progress signals.
- Measure provider latency, failures and costs before selecting real-time speech services.

### 2028 — Multilingual expansion and live conversation

- Add support languages one at a time after human review; investigate Hausa and Twi as priority candidates alongside other languages.
- Pilot real-time speech-to-speech conversation behind an opt-in feature flag.
- Add streaming captions and learner-controlled bilingual transcript display.
- Introduce validated pronunciation feedback only if evidence supports it.
- Improve low-bandwidth behaviour and local caching of reviewed learning materials.

### 2029 — Personalised and multimodal learning

- Add deeper adaptive pathways based on demonstrated learning needs.
- Explore camera-assisted object vocabulary and contextual roleplay with explicit permission.
- Evaluate optional offline speech components on supported devices.
- Add richer listening comprehension and scenario simulations.
- Expand educator review and curriculum analytics without exposing unnecessary learner data.

### 2030 — Interoperable learning companion

- Evaluate wearable and ambient voice experiences only if accessibility, privacy and learner benefit justify them.
- Support portable learner progress export and standards-based interoperability where appropriate.
- Keep model, provider and device choices replaceable.
- Continue to validate educational outcomes rather than measuring success by AI novelty.

These are planning horizons, not delivery commitments or predictions that every technology will mature on schedule.

## 5. Prioritisation framework

Evaluate each new technology against:

- Educational benefit: does it improve Arabic comprehension, speaking or retention?
- Arabic quality: has it been tested for the exact Arabic variety and task?
- Support-language quality: is the translation natural and suitable for beginners?
- Accessibility: does it work for learners with different devices and abilities?
- Affordability: can the feature operate within an approved usage budget?
- Privacy: what audio, text, images or progress data leave the device?
- Resilience: what happens with weak internet, provider failure or unsupported hardware?
- Replaceability: can we change providers without redesigning Hiwar?
- Evidence: can we demonstrate the feature works beyond a marketing claim?

A feature should not enter the main product solely because a provider announces it.

## 6. Hardware and affordability strategy

Do not require local foundation models. Design optional on-device capabilities and benchmark them on representative low-cost Android phones and ordinary laptops. Test memory, battery, latency, offline behaviour, Arabic quality and installation size.

Prefer a tiered architecture:
- Core learning and reviewed lessons work without AI.
- Basic browser audio works where supported.
- AI conversation is optional and usage-bounded.
- Advanced real-time voice is opt-in and introduced only after cost and privacy review.
- Offline models are optional, small and tested; no assumption that all learners have capable hardware.

## 7. Governance and release gates

- Qualified Arabic educators review Arabic curriculum and corrections.
- Competent reviewers validate support-language translations.
- Health, religious or other specialist scenarios require the appropriate specialist review.
- Automated tests establish software behaviour, not linguistic correctness.
- No pronunciation accuracy, proficiency certification or CEFR equivalence claims without validated evidence.
- No paid service, new database, account system, production deployment, public launch or PR merge without the relevant separate approval.
- Keep AI provider credentials server-side and apply abuse, privacy and cost controls before broader public use.

## 8. Sources to monitor

These 2026 announcements illustrate technology directions; they do not constitute a recommendation to adopt a particular vendor:

- OpenAI, “Advancing voice intelligence with new models in the API” (7 May 2026): https://openai.com/index/advancing-voice-intelligence-with-new-models-in-the-api/
- Google, “Introducing Gemini 4 Live and Gemini 4 Live Translate” (2 December 2026): https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/
- Google Developers Blog, “On-Device Speech Recognition and Text-to-Speech in Google AI Edge Gallery” (10 November 2026): https://developers.googleblog.com/en/on-device-speech-recognition-and-text-to-speech-in-google-ai-edge-gallery/
- Microsoft Edge Blog, “Expanding on-device AI in Microsoft Edge” (2 June 2026): https://blogs.windows.com/msedgedev/2026/06/02/expanding-on-device-ai-in-microsoft-edge-new-models-and-apis-for-the-web/

## 9. Scope boundary

This roadmap records strategic direction only. It does not authorise paid AI services, new infrastructure, database or account changes, production deployment, public launch, merge, collection of learner recordings/images, or publication of unreviewed educational content.
