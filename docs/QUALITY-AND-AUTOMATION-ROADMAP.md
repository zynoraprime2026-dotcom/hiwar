# Hiwar Quality and Automation Roadmap

**Document ID:** HIWAR-QAR-001  
**Status:** Working plan — not a release approval  
**Product:** Hiwar (حوار) — Arabic Learning & Conversation Platform  
**Owner:** HAQQEOUS Technologies

## Purpose

Make Hiwar a dependable, comprehensive Arabic-learning platform through a staged programme of product quality, learning design, accessibility, privacy, security, testing and responsible automation.

Automation should reduce repetitive work and catch regressions. It must not impersonate qualified Arabic educators, health professionals, religious scholars, or the learner. Automated checks never grant educational approval.

## Current product foundation

The existing application already includes guided conversation scenes, chat-based AI tutoring, listen-and-repeat, speech recognition where supported, dictionary lookup, vocabulary storage, quizzes, mistake review, local progress, lesson reflections, export/restore, PWA offline shell and an Electron desktop wrapper.

These are useful foundations, not evidence that every capability is pedagogically validated or works on every device.

## Priority 0 — Trust, privacy and operational safety

1. **Accurate data-flow disclosures.** Explain that local practice data stays in browser storage, while AI tutor messages are sent to Hiwar's serverless endpoint and the configured AI provider. State that provider policies apply. Avoid absolute claims such as "nothing uploaded" or "fully private".
2. **Durable AI cost controls.** Current endpoint counters are in-memory and best-effort across serverless instances. Before meaningful public traffic, implement a durable shared rate limiter and global usage accounting, or equivalent provider-side enforcement. Provider budgets and alerts are required. Any new paid service needs explicit financial approval.
3. **Abuse protection.** Validate request sizes and roles, bound upstream time, protect secrets, avoid logging message bodies, and review trusted-proxy handling for forwarded IP headers. Consider bot mitigation and per-session controls without collecting unnecessary personal data.
4. **Incident readiness.** Document provider outage behaviour, key rotation, emergency tutor disablement, abuse response and rollback.
5. **Release gates.** Keep preview, production and public launch distinct. No merge to main, domain/DNS migration, paid infrastructure or public launch without explicit approval.

## Priority 1 — Learning experience and curriculum

1. Organise the learner journey around six pillars: Learn, Listen, Speak, Understand, Practise and Improve.
2. Build a learner dashboard showing a clear next step, recently studied lessons, due vocabulary and progress without presenting unvalidated scores as proficiency.
3. Develop a structured curriculum: measurable outcomes, vocabulary, grammar/function targets, prerequisites, skill objectives, level rationale, provenance and review history.
4. Pilot one scene at a time with a qualified Arabic educator. Do not invent vocabulary or grammar mappings or mark scenes approved without evidence.
5. Review dialect and register explicitly. Keep Modern Standard Arabic and colloquial varieties clearly labelled; do not mix them silently.
6. Rewrite/review pharmacy and doctor role-play with a qualified health professional and Arabic educator. The existing disclaimer is only a mitigation, not content approval.
7. Review mosque-related wording with a qualified Arabic educator and appropriate scholarly/cultural reviewer.
8. Expand practice variety gradually: listening comprehension, open-ended production, contextual vocabulary, grammar noticing, retrieval practice and spaced review. Distinguish self-assessment from validated assessment.

## Priority 2 — Accessibility, language and device quality

- Test keyboard-only navigation, focus visibility, semantic headings, screen-reader labels, contrast, reduced motion and zoom.
- Verify English and Arabic layouts, correct document language/direction, mixed Arabic/Latin text and long translated labels.
- Test narrow Android screens, larger phones, tablets, desktop browsers and the Electron shell.
- Verify speech recognition and speech synthesis feature detection, permission denial, unsupported browsers, network interruption and language availability.
- Do not claim pronunciation accuracy when the feature only compares recognised transcript text with an expected phrase.
- Verify offline install, update, stale-cache recovery, backup and restore.

## Priority 3 — Automation programme

Automate the following in CI where feasible:

| Automation | Purpose | Human boundary |
|---|---|---|
| Repository and syntax checks | Catch malformed code and missing files | Developer reviews failures |
| Unit/API tests | Validate request handling, limits, safe errors and provider fallback | Security review still required |
| HTML/accessibility checks | Catch duplicate IDs, missing labels, invalid landmarks and contrast risks | Manual assistive-technology testing |
| Curriculum schema validation | Ensure every scene has complete metadata and traceable review state | Educator approves language/content |
| Content safety checks | Flag medical/religious sensitive scenes and prohibited claims | Qualified reviewers decide correctness |
| Browser smoke/E2E tests | Check key learner flows on supported browsers | Human exploratory testing |
| PWA/offline tests | Check cache install, update and offline fallback | Real-device network testing |
| Dependency/security scans | Surface vulnerable dependencies and risky configuration | Triage and approve upgrades |
| Deployment checks | Verify preview commit, build result and route availability | User approves production release |
| Regression monitoring | Detect crashes, provider failures and cost anomalies | Privacy-preserving operations review |

Avoid adding paid monitoring, browser farms or external data stores without approval. Start with GitHub Actions and local test tooling already in the repository.

## Priority 4 — Product completeness

Potential staged capabilities, subject to learner research and curriculum review:

- Guided beginner-to-advanced pathways with clear prerequisites.
- Listening lessons with replay, slowed audio and comprehension questions.
- Speaking tasks with transparent transcript feedback and device support notes.
- Vocabulary notebooks with learner-controlled review and example context.
- Grammar explanations linked to actual lesson objectives.
- Searchable lesson library and filters by level, skill, dialect and topic.
- Downloadable lesson packs and reliable offline use.
- Teacher/classroom features only after privacy, consent, safeguarding and account requirements are designed.
- Optional integrations with HAQQEOUS AI or IKN only through controlled, documented interfaces and only where learner value is clear.

## Current known limitations

- The 21 existing guided scenes have not been validated as a complete Arabic curriculum.
- Vocabulary and grammar targets are intentionally blank pending educator review.
- Current learning-path ordering is a progression scaffold, not an approved syllabus.
- Vocabulary scheduling is a simple learner-controlled interval system, not a validated spaced-repetition model.
- Speaking feedback is transcript matching, not phonetic pronunciation assessment.
- Browser/device speech support and full end-to-end learner flows need manual verification.
- Shared tutor usage counters are process-memory only and not durable global cost controls.
- Local progress does not sync across devices; there are no learner accounts.
- The preview URL is deployment-specific. A stable custom domain should be considered only after ownership, availability, DNS and release approval are confirmed.

## Definition of done for each milestone

A milestone is complete only when:
1. Scope and acceptance criteria are recorded.
2. Changes are implemented on the approved working branch.
3. Automated checks pass on the exact commit.
4. Manual checks are performed where browser/device behaviour is involved.
5. Known limitations and data flows are documented.
6. Preview deployment is tied to the exact commit and inspected.
7. Production/merge/public launch remains separately authorised.

## Immediate sequence

1. Correct misleading privacy and provider metadata disclosures.
2. Run CI on the exact current branch head and inspect a new preview deployment.
3. Perform a manual mobile/desktop smoke test with the owner.
4. Audit and simplify the main navigation into the six learning pillars.
5. Build the dashboard and lesson catalogue incrementally on top of existing data.
6. Start the educator-reviewed Greetings pilot before populating curriculum targets across all scenes.
7. Design durable tutor cost controls before increasing public usage.

**Governance note:** This roadmap is a working engineering and product plan. It does not approve production deployment, paid services, domain changes, educational content, medical content, or public launch.
