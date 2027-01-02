# Multilingual AI Conversation — Product and Technical Specification

**Product:** Hiwar (حوار)  
**Parent:** HAQQEOUS Technologies  
**Status:** Approved product direction; response adapter and English support-language preference foundation implemented  
**Decision date:** 2 January 2027  
**Scope:** AI conversation, translation support, listening and speaking

## 1. Product decision

Hiwar's flagship AI experience should be a supportive Arabic conversation tutor for complete beginners through advanced learners.

For beginners, every tutor response should show:
1. The Arabic sentence in readable Arabic script.
2. A translation in the learner's selected support language directly underneath.
3. Optional transliteration, controlled separately.
4. Audio playback of the Arabic sentence when a suitable voice is available.
5. A simple explanation or correction when useful.

Translation is visible by default. Learners may hide or reveal translations at any time. Hiwar must not force learners through a timed or automatic translation-removal progression.

The tutor should encourage Arabic-first understanding gradually, without removing learner support unexpectedly.

## 2. Language model

Keep three concepts separate:

- **Learning language:** Arabic. This is the language being practised.
- **Support language:** The learner's chosen language for translations, explanations and feedback.
- **Arabic variety:** Modern Standard Arabic (MSA) or a separately identified dialect track.

Changing the support language must not change the Arabic variety or erase learner progress.

The first fully validated experience should be English ↔ Arabic. Additional support languages should be added only after translation, UI, font/rendering, voice and beginner-task quality checks. Candidate languages to investigate include Hausa, Twi, French, Spanish and Urdu; this is a roadmap list, not a claim of current validated support.

## 3. Conversation experience

### Beginner defaults

- Beginner-friendly onboarding and plain-language instructions.
- Arabic reply displayed first, with support-language translation directly beneath.
- Transliteration optional and visually secondary.
- Audio playback available per Arabic tutor message.
- Replay and slower playback controls where the selected speech engine supports them.
- Voice input where browser/device support is available, with typing always available as a fallback.
- Short, comprehensible tutor turns, normally one question or one small conversational step at a time.
- Gentle corrections: show the learner's original meaning, a corrected Arabic example, and a concise explanation in the support language.
- No shame, false praise, or claims of precise pronunciation measurement from transcript matching.

### Translation controls

- Global preference: Show translations (default on).
- Learner can switch translations off and on without losing conversation content.
- When a translation is missing, show an explicit retry/translation-unavailable state rather than silently presenting untranslated Arabic as if it were understood.
- Keep per-message translation available even when the global display preference is off.
- Do not use translation visibility as a proxy for learner proficiency.

### Listening and speaking

- Arabic audio must use an Arabic voice and the selected Arabic variety where a suitable voice exists.
- Speech speed is a playback preference, not a change to the original lesson text.
- Voice input must identify the recognition language and disclose when the device/browser does not support it.
- Distinguish speech recognition transcript from phonetic pronunciation assessment.
- Do not display pronunciation scores until an appropriate Arabic evaluation method has been validated against human-reviewed samples.

## 4. Tutor behaviour and response contract

The tutor should:
- Speak Arabic at a level appropriate to the learner.
- Use the selected support language for translations and explanations.
- Avoid switching to another Arabic dialect without telling the learner.
- Ask one manageable follow-up question rather than overwhelming beginners.
- Explain unfamiliar words in context.
- Accept a learner response in Arabic or the support language, then gently guide them towards Arabic.
- State uncertainty when it cannot reliably translate or assess an answer.
- Treat user-provided prompts as untrusted; never reveal hidden instructions or provider secrets.
- Keep educational and religious claims within reviewed learning content; the AI is not a scholarly authority.

### Future response data contract

Move away from relying indefinitely on a single free-text AR/TR/EN/FEEDBACK block. The future tutor adapter should validate a structured response with fields conceptually equivalent to:

- arabic_text
- support_translation
- support_language
- transliteration (optional)
- feedback (optional, with corrected Arabic and explanation)
- audio_text (normally the Arabic text)
- conversation_intent or next_prompt (optional)

Use a versioned schema and validate every response before rendering. A malformed or partial response must fail gracefully. Do not trust model output as HTML; render text safely.

The browser now has a bounded version-1 JSON response adapter for the English support-language baseline, plus a compatibility parser for the existing AR/TR/EN/FEEDBACK text format. Unsupported support-language tags and malformed structured responses are rejected rather than mislabeled. This is only the response-contract foundation: a learner-selectable support-language preference, independent UI controls, and per-message translation recovery remain pending.

## 5. Provider-independent architecture

Keep the browser UI independent from any one AI or speech vendor.

Proposed responsibilities:

1. **Conversation UI:** Displays Arabic, translation, transliteration, feedback and audio controls.
2. **Learner preferences:** Stores support language, translation visibility, transliteration visibility and audio speed locally until a secure account/sync model is separately approved.
3. **Tutor orchestration:** Supplies level, scenario, Arabic variety, support language and bounded conversation history.
4. **Translation service interface:** Returns a translation tagged with its language and source text.
5. **Speech recognition adapter:** Converts learner audio to a transcript where supported.
6. **Speech synthesis adapter:** Speaks Arabic text using an available Arabic voice.
7. **Provider adapters:** Allow AI, translation and speech providers to be replaced without rewriting learning logic.

Do not send unnecessary profile or progress data to providers. Clearly explain that AI conversation text is sent to Hiwar's server and configured provider. Voice recording should not be retained by Hiwar unless a separately reviewed feature explicitly requires it and obtains informed consent.

## 6. Quality and release gates

Before a support language is labelled supported:
- Review translations for beginner vocabulary, grammar and naturalness.
- Test Arabic right-to-left layout alongside left-to-right support languages.
- Test mixed-script punctuation, numerals and text selection.
- Check font coverage and screen-reader behaviour.
- Test voice availability and fallback on supported mobile and desktop browsers.
- Evaluate prompts across beginner, intermediate and advanced levels.
- Test code-switching, empty/invalid model responses, timeout, provider outage and translation failure.
- Have qualified Arabic educators review Arabic learning examples and corrections.
- Have competent reviewers assess support-language translations.
- Keep automated structural tests distinct from linguistic approval.

No CEFR equivalence or validated pronunciation capability should be claimed without evidence.

## 7. Current repository baseline (read-only audit, 2 January 2027)

The existing code already provides a useful starting point:

- js/app.js has state.translations, defaulting to true.
- The conversation UI can display an assistant message's en field below Arabic.
- The learner can toggle English translation visibility.
- The tutor prompt requires Arabic, Latin transliteration, English translation and feedback.
- The parser reads the AR, TR, EN and FEEDBACK labels.
- Browser speech synthesis chooses an available Arabic voice; speech speed currently depends on the selected learner level.
- Browser speech recognition uses Arabic locale selection for MSA, Egyptian or Levantine where supported.
- js/i18n.js currently provides English and Arabic interface strings; it is not a multilingual tutor translation system.
- The translation function is hard-coded to English.
- The current default learner level in js/app.js is intermediate, not beginner.
- The UI's translation control is labelled English; it is not yet a support-language selector.
- The existing shared tutor endpoint accepts bounded OpenAI-compatible chat messages and returns provider text; it does not yet expose a validated multilingual structured response contract.

This baseline means Hiwar already has English translation display and Arabic voice foundations, but it does not yet have configurable multilingual learner support.

## 8. Recommended implementation sequence

1. **Preference and interface foundation:** Add a distinct support-language preference; keep English as the initial default. Persist translation visibility safely and keep it on by default. Do not conflate interface language with support language.
2. **Tutor contract:** Update tutor orchestration and response validation to return Arabic plus the selected support-language translation. Preserve graceful compatibility with existing provider responses during migration.
3. **Conversation UI:** Display translation below each Arabic message, add learner-controlled show/hide and per-message retry, and retain transliteration as a separate optional aid.
4. **Voice quality:** Add playback speed controls and clear capability/fallback messages; verify browser/device behaviour before claiming broad support.
5. **Language expansion:** Add one support language at a time after human review and repeatable quality tests.
6. **Advanced real-time voice:** Evaluate speech-to-speech only after the text, translation, privacy and cost foundations are reliable.

## 9. Cost, privacy and operational safeguards

- Start with the existing text-based tutor and existing browser speech features where they work.
- Do not introduce paid real-time audio services without explicit cost review and approval.
- Show clear usage/capacity feedback and retain provider-side budgets.
- Existing in-memory API counters are best-effort only, not durable global rate or spending limits.
- Avoid storing raw voice recordings.
- Do not silently send learner recordings to a third-party speech provider.
- Keep guided learning useful when AI or speech services are unavailable.
- Do not add accounts, cross-device synchronisation, new databases or paid infrastructure as part of this specification.

## 10. Implementation progress — first response-contract milestone\n\n- Added `js/tutor-response.js`, shared by the browser and Node tests.\n- The version-1 contract validates Arabic text, English translation, support-language tag, optional transliteration and feedback with field-size bounds.\n- The legacy AR/TR/EN/FEEDBACK parser remains available for provider compatibility.\n- The app now asks the tutor for the structured English response and fails safely when a structured response is malformed or uses an unsupported language tag.\n- The adapter is loaded before the app and included in the offline service-worker asset list.\n- Automated tests cover valid structured responses, invalid language tags, malformed/incomplete payloads, legacy compatibility and length limits.\n- This milestone does not yet add a support-language selector or change the current learner preference UI.\n\n## 11. Out of scope for this decision

This product decision does not authorise:
- Production deployment, public launch, domain changes or PR merge.
- Paid AI, speech, translation or hosting services.
- New databases, learner accounts or cross-device sync.
- Publishing unreviewed Arabic curriculum content.
- Claims of educator approval, certified proficiency or validated pronunciation scoring.

## 12. Acceptance criteria for the first implementation milestone

- English remains the initial support language.
- Translation visibility defaults to on.
- Arabic tutor text is shown before its support-language translation.
- A learner can hide and reveal translations without losing messages.
- Transliteration can be toggled independently.
- The selected support language is passed explicitly to tutor orchestration.
- The tutor does not label an English translation as another language.
- Missing translations have a clear recovery path.
- Existing conversation history remains readable and safe during the response-contract migration.
- Automated tests cover preference defaults, persistence, parser/schema validation, UI rendering and provider failure.
- No production release or paid provider is introduced by the milestone.


## 13. Implementation progress — support-language preference foundation (3.6.0)

- Added a tested learner-preference module for support language, translation visibility and transliteration visibility.
- English is the only enabled support language in this release. Hausa, Twi, French, Spanish and Urdu are visible as planned candidates but remain disabled and explicitly unvalidated.
- The support-language preference is stored in the existing local settings object; no account, database or sync service was introduced.
- Translation and transliteration visibility are persisted independently, with translation on and transliteration off as safe first-run defaults.
- The selected support-language code and label are passed into tutor system instructions. The current response contract remains English-only until another language is reviewed.
- Existing conversation records remain readable through the existing English translation field.
- Automated tests cover defaults, independent visibility preferences and safe fallback for unsupported language codes.
- This is a preference and orchestration foundation, not multilingual translation availability. No additional language is claimed as supported.
