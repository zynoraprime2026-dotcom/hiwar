# Hiwar Curriculum Architecture

**Document:** HIWAR-CURRICULUM-ARCH-001  
**Version:** 1.0.0  
**Status:** Curriculum architecture proposal and implementation blueprint — not an approved Arabic syllabus  
**Companion data:** `docs/curriculum-pathway.json` and `docs/lesson-curriculum.json`

## 1. Purpose

Hiwar needs a coherent learning journey, not only a collection of conversation scenarios. This architecture organises the existing 21 guided scenes into a staged pathway and identifies the missing foundations required by a true beginner.

The pathway is intentionally not labelled as CEFR A1/A2 or another external proficiency standard. The current scenes have not been mapped or assessed against a validated standard. Hiwar's stages are internal planning stages until a qualified curriculum team confirms an appropriate framework.

## 2. Stages

| Stage | Purpose | Current state |
|---|---|---|
| Stage 0 — Foundations | Arabic writing direction, letter forms, sound awareness, joining, short vowels and supported decoding | Planned; no complete lesson modules yet |
| Stage 1 — Everyday Beginner | Greetings, personal details, numbers, time, food, weather, shopping and classroom language | Partly mapped to existing guided scenes |
| Stage 2 — Growing Independence | Family, transport, routines, work, invitations, phone, travel and specialist-sensitive situations | Partly mapped; health and mosque units have explicit review gates |
| Stage 3 — Extended Communication | Opinions, reasons, narration and connected expression | Mapped to two existing advanced scenes; requires review |

The Stage 0 work is a prerequisite for learners who cannot yet read Arabic. Learners who already read Arabic should eventually be able to take a placement check and begin at an appropriate point; placement must not be inferred from a self-selected label alone.

## 3. Standard lesson blueprint

A complete Hiwar lesson should progressively include:

1. **Purpose and outcomes** — plain-language goals describing what a learner can do.
2. **Prerequisite check** — what the learner should already recognise or know.
3. **Presentation** — a short, accessible explanation with reviewed examples.
4. **Listen** — clear audio, replay and comprehension checks where audio is available.
5. **Notice and understand** — vocabulary, grammar/function and context, with register labels.
6. **Guided practice** — supported recognition and production with scaffolding.
7. **Communicative practice** — a realistic exchange with more than one acceptable response where appropriate.
8. **Independent attempt** — a new but appropriately levelled task.
9. **Feedback** — explain the language pattern and correction; distinguish system confidence from verified correctness.
10. **Retrieval and revision** — link key words and functions to later review.
11. **Reflection and next step** — learner self-reflection plus a recommendation based on demonstrated task evidence.

Not every lesson needs every activity type in the same order. The blueprint is a quality checklist, not a rigid screen template.

## 4. Skill coverage

The pathway should deliberately develop:

- Listening comprehension
- Speaking and interaction
- Reading and decoding
- Writing and sentence construction
- Vocabulary and grammar in context
- Pragmatics: greetings, politeness, turn-taking and register

A multiple-choice reply is a useful supported exercise, but it does not by itself demonstrate spontaneous speaking, listening comprehension, reading ability or writing proficiency.

## 5. Language and dialect policy

The foundation track should select and consistently teach a clearly identified variety, expected to be Modern Standard Arabic for the initial literacy and structured-learning pathway, subject to qualified educator confirmation.

Regional spoken Arabic can be valuable and should not be excluded. It should be introduced as clearly labelled tracks or modules, with region, register, context and educator-reviewed examples made explicit. Avoid presenting a mixture of MSA and dialect as one universally natural way to speak.

Transliteration is a temporary support, not a replacement for Arabic script. Audio must have known provenance and be reviewed for clarity and language quality.

## 6. Assessment and progress

Progress should be based on evidence from different task types, not only lesson completion or time spent.

- Recognition: identify a letter, word, expression or meaning.
- Decoding: read reviewed Arabic material at the taught level.
- Listening: select or explain information heard in an audio item.
- Supported production: construct a phrase with scaffolding.
- Interaction: respond appropriately and ask a relevant follow-up.
- Writing: produce a short written response when the skill is taught.
- Retrieval: recall previously taught vocabulary after a delay.

Hiwar should report specific task performance and areas to practise. Do not claim fluency, pronunciation accuracy or formal proficiency unless a validated assessment method and qualified review support that claim. Existing transcript similarity is not a pronunciation score.

## 7. Editorial and release governance

- Draft learning outcomes and curriculum mappings are proposals until approved by a qualified Arabic educator.
- Arabic script, grammar, vocabulary, translation, transliteration, audio and register require human review.
- Health-related language role-play requires both Arabic educator and health-professional review, and must not be confused with medical advice.
- Religiously situated language may require appropriate scholarly review in addition to language review.
- Automated checks validate data shape, unique IDs, links and declared release gates. They do not approve language content.
- Review records should include reviewer identity, relevant qualification, date, scope and version reviewed.

## 8. Implementation sequence

1. Obtain qualified educator feedback on Stage 0 sequencing and the intended language variety.
2. Build a small Stage 0 pilot covering letters, sound awareness, joining and decoding.
3. Include listening, reading, recognition, supported production and low-stakes formative checks.
4. Test the pilot with real beginner learners and revise based on observed learning and usability.
5. Add reviewed vocabulary and grammar targets and explicit prerequisite/revision links.
6. Expand Stage 1 only after the pilot is reviewed and its content is ready.
7. Add placement, differentiated practice and further dialect tracks only when their assessment and editorial requirements are defined.

## 9. Current implementation boundary

The companion JSON file is a structured roadmap that maps the existing 21 guided scenes and records planned Stage 0 units. It does not create new Arabic lessons, certify the existing scenes, or imply that all listed skills are currently supported by the app.

The next product implementation should be a single complete, educator-reviewed Stage 0 pilot lesson. Avoid generating a large volume of unreviewed lesson text simply to make the curriculum look comprehensive.
