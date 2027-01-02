# Hiwar product foundation

**Product:** Hiwar (حوار)  
**Parent ecosystem:** HAQQEOUS Technologies  
**Product type:** Independent Arabic-language learning platform  
**Status:** Foundation direction — implementation in progress

## 1. Product identity

Hiwar is an independently developed product within the HAQQEOUS Technologies ecosystem. It is not a Zynora Prime product.

Hiwar has its own:
- Product identity and user experience.
- Repository and application codebase.
- Arabic-learning content and progression model.
- AI tutor integration and provider configuration.
- Data handling, security controls and release process.
- Product roadmap and quality standards.

Hiwar may integrate with other HAQQEOUS Technologies products when there is a clear learner benefit. Such integrations must use documented, permissioned interfaces. Hiwar must remain usable without HAQQEOUS AI or IKN.

## 2. Product mission

Help people learn and use Arabic with confidence through structured practice, useful explanations and supportive conversation. The product should serve beginners through advanced learners, work across common devices, and remain accessible where connectivity or budget is limited.

## 3. Core learning pillars

1. **Learn:** Structured lessons, clear learning objectives, Arabic script and vocabulary foundations.
2. **Listen:** Comprehensible audio, listening activities and replay at learner-controlled speed.
3. **Speak:** Guided speaking and conversation practice with clear limitations around automated speech assessment.
4. **Understand:** Contextual explanations, translations, grammar and vocabulary support.
5. **Practise:** Scenarios, exercises, quizzes and revision activities.
6. **Improve:** Progress feedback, mistake review and spaced revision that helps learners retain what they study.

The existing guided scenes, dictionary, conversation tutor, repeat practice and local progress are foundations to assess and improve, not features to discard automatically.

## 4. Product and architecture principles

- **Independent product:** Keep Hiwar's core runtime and learning experience independent from other HAQQEOUS products.
- **Offline-first where practical:** Core lessons, dictionary and saved learning materials should remain available offline.
- **AI is assistive:** AI can explain, converse and generate practice, but learning content and assessment quality require validation.
- **Honest assessment:** Transcript similarity is not the same as phonetic pronunciation assessment. Label current speech scoring accurately until validated pronunciation technology is implemented.
- **Privacy by design:** Minimise collection, explain local storage and external AI processing, and provide understandable data controls.
- **Provider flexibility:** Keep AI provider integration behind a controlled adapter so the product is not locked to one model vendor.
- **Accessible and affordable:** Support mobile and desktop layouts, low-bandwidth use and a useful free learning path.
- **Maintainable, not overengineered:** Introduce services and infrastructure only when a demonstrated product or reliability need justifies them.

## 5. Development sequence

### Phase 0 — Foundation and correctness
- Correct product ownership and documentation.
- Fix the shared tutor's system-instruction handling.
- Bring serverless API files into automated syntax checks.
- Correct privacy documentation and explicitly state that in-memory counters are not durable spending limits.
- Establish baseline tests for the tutor endpoint, learning flows and data export/import.

### Phase 1 — Learning experience
- Review onboarding, learner level selection and learning goals.
- Define a coherent progression from beginner to advanced.
- Review guided scenes for language accuracy, coverage and consistent difficulty.
- Improve vocabulary review, mistake revision and lesson completion feedback.
- Ensure mobile usability, accessibility and offline behaviour.

### Phase 2 — AI tutor quality
- Separate tutor orchestration from UI code behind a stable interface.
- Validate prompt behaviour across levels, scenarios and dialects.
- Improve graceful failure, timeouts, provider fallback and usage visibility.
- Add automated tests for response format, error handling and abuse boundaries.
- Introduce durable shared rate limiting and usage accounting before significant public usage.

### Phase 3 — Listening and speaking
- Test browser speech support and provide clear fallbacks.
- Improve audio controls, listening exercises and repeat practice.
- Distinguish speech-recognition transcript matching from pronunciation assessment.
- Do not claim phonetic accuracy scores until validated against suitable speech evaluation methods and human review.

### Phase 4 — Content quality and educator support
- Establish a review workflow with qualified Arabic educators or fluent reviewers.
- Track content corrections and dialect-specific differences.
- Explore teacher-supported learning only after the learner experience is stable.

### Phase 5 — Optional HAQQEOUS integrations
- Identify a concrete learner benefit before integrating with HAQQEOUS AI or IKN.
- Define data boundaries, consent, authentication and API contracts before implementation.
- Keep integrations optional; core Hiwar learning must continue if another ecosystem service is unavailable.

## 6. Quality gates

A feature is not complete merely because it has been coded. Completion requires:
- Automated checks and relevant tests passing.
- Manual verification on supported mobile and desktop environments.
- Clear error and offline behaviour.
- Privacy and security implications reviewed.
- Arabic learning content reviewed where correctness matters.
- Documentation updated to match actual behaviour.

Production deployment, domain migration, public launch and consequential changes to data handling or paid infrastructure remain separate approval gates.

## 7. Current known foundation risks

- The shared tutor endpoint uses in-memory counters; these are not reliable global cost or rate limits across serverless instances.
- External AI providers may process or retain submitted conversation data under their own policies.
- Browser speech recognition and speech synthesis support varies by platform.
- The current repeat-mode score is based on transcript text similarity and must not be represented as a validated phonetic pronunciation score.
- Runtime, cross-browser, desktop packaging and live deployment verification are still required.

## 8. Scope boundary

This document covers Hiwar as an Arabic-language learning product within HAQQEOUS Technologies. It does not assign Hiwar ownership of unrelated HAQQEOUS products or services, and it does not authorise domain changes, production deployment, public launch or a dependency on another product.


## 9. Multilingual AI conversation direction (2 January 2027)

Hiwar's flagship AI experience should be a supportive Arabic conversation tutor for complete beginners through advanced learners. For beginners, Arabic tutor replies should appear first, with a translation in the learner's selected support language directly underneath. Translation visibility defaults to on and remains under learner control; learners can hide or reveal it at any time. Transliteration remains a separate optional aid.

Keep the learning language (Arabic), support language (translation and explanations), and Arabic variety (MSA or a separately identified dialect track) as distinct settings. English is the first support-language baseline. Additional languages such as Hausa, Twi, French, Spanish and Urdu are candidates for investigation, not yet validated product support.

The current application already displays English translations by default, supports a translation visibility toggle, and has browser Arabic speech synthesis and speech recognition where available. However, the tutor prompt, translation function and UI are currently English-specific; the interface language selector (English/Arabic) is not a learner support-language selector. The current default learner level is intermediate. These are explicit gaps, not completed multilingual capabilities.

The recommended sequence is to add a support-language preference, define and validate a versioned tutor response contract, improve bilingual message rendering and missing-translation recovery, strengthen voice controls and fallbacks, and only then expand support languages. Keep AI and speech providers replaceable. Do not add paid real-time speech, accounts, new databases or cross-device sync without separate review and approval.

See [Multilingual AI Conversation specification](MULTILINGUAL-AI-CONVERSATION.md) for behaviour, architecture, quality gates, cost/privacy safeguards and acceptance criteria. This direction does not authorize production deployment, public launch, merge, paid services or publication of unreviewed Arabic content.


## 10. Technology horizon and 2027–2030 readiness

Hiwar's longer-term direction is a multilingual, voice-first, adaptive Arabic-learning platform. The roadmap prepares for real-time speech-to-speech AI, broader multilingual translation, stronger speech recognition and synthesis, optional on-device AI, bounded adaptive learning agents, and later multimodal learning. These are technology signals to evaluate, not commitments to adopt every provider release. The learning experience and curriculum remain Hiwar-controlled; AI and speech providers remain replaceable. Adoption must be evidence-led, Arabic-quality-reviewed, affordable, privacy-preserving and tested on representative devices. See [Technology Horizon and 2027 Readiness Roadmap](TECHNOLOGY-HORIZON-2027.md).
