# Hiwar Guided-Lesson Content Audit

**Document:** HIWAR-CONTENT-AUDIT-001  
**Version:** 1.0.0  
**Status:** Technical inventory and editorial risk review — not an educator approval  
**Source inspected:** `js/guided.js`, branch `haqqeous-product-foundation`  
**Scope:** The 21 guided conversation scenes currently defined in `GUIDED_SCENES` and their corresponding `SCENE_META` entries.

## 1. Purpose and limits

This audit records what the current guided lessons contain, checks whether their structure supports a coherent learning pathway, and identifies material that needs qualified review.

It is a code-level and instructional-design readiness audit. It is **not** a validation of Arabic grammar, morphology, vocabulary accuracy, transliteration, register, regional naturalness, religious wording, or pedagogical suitability. No scene is marked educator-approved by this document. Arabic changes should be reviewed by a qualified Arabic educator before release.

## 2. Inventory snapshot

| Measure | Current finding |
|---|---:|
| Guided scenes | 21 |
| Beginner scenes | 10 |
| Intermediate scenes | 9 |
| Advanced scenes | 2 |
| Conversation turns per scene | 4 |
| Partner prompts | 84 |
| Learner reply options | 168 (2 per turn) |
| Inline language tips | 36 |
| Scenes with no inline tips | 3 (school, hotel, airport) |

All 21 scenes currently use the same four-turn, two-choice structure. This is predictable and easy to navigate, but it limits variation in practice and does not itself establish progressive mastery.

### Scene-by-scene inventory

| Scene key | Display label | Current level | Stated lesson goal | Turns | Tips |
|---|---|---|---|---:|---:|
| `greetings` | Greetings & Introductions | beginner | Greet someone, give your name, say where you are from and what you do. | 4 | 6 |
| `shopping` | Shopping & Bargaining | beginner | Ask for what you want, ask the price, and bargain politely. | 4 | 4 |
| `travel` | Travel & Directions | intermediate | Ask for directions, understand the answer, and ask about the bus. | 4 | 4 |
| `cafe` | Café & Restaurant | beginner | Order a drink and food, comment on it, and ask for the bill. | 4 | 3 |
| `family` | Family & Small Talk | intermediate | Answer warm questions about family the way people actually do. | 4 | 3 |
| `work` | Work & Appointments | intermediate | Arrive for a meeting, explain your business, and agree the next step. | 4 | 2 |
| `free` | Free Conversation | intermediate | Talk about your day, your plans and what you find hard. | 4 | 1 |
| `numbers` | Numbers & Prices | beginner | Use numbers for age, family and money without freezing. | 4 | 3 |
| `time` | Time & Days | beginner | Ask and tell the time, and agree when to meet. | 4 | 1 |
| `taxi` | Taking a Taxi | beginner | Name your destination, agree a fare, and pay without confusion. | 4 | 1 |
| `pharmacy` | At the Pharmacy | beginner | Describe a simple symptom and understand the instructions. | 4 | 1 |
| `school` | At School | beginner | Introduce yourself as a student and ask what you need for class. | 4 | 0 |
| `mosque` | At the Mosque | beginner | Greet people properly and ask your way around the mosque. | 4 | 1 |
| `weather` | Weather & Seasons | beginner | Make small talk about heat, rain and the seasons. | 4 | 1 |
| `doctor` | At the Doctor | intermediate | Explain a complaint, answer the doctor's questions and follow the plan. | 4 | 1 |
| `hotel` | Hotel Check-in | intermediate | Check in, ask about breakfast and wifi, and sort out the room. | 4 | 0 |
| `airport` | At the Airport | intermediate | Handle the check-in desk: documents, bags, excess weight. | 4 | 0 |
| `phone` | On the Phone | intermediate | Make a call, give your details and leave a message. | 4 | 1 |
| `invitation` | Invitations & Visiting | intermediate | Accept an invitation, offer to bring something and reply graciously. | 4 | 1 |
| `news` | News & Opinions | advanced | Give an opinion, support it, and answer a counter-argument politely. | 4 | 1 |
| `story` | Telling a Story | advanced | Narrate something that happened, in order and with feeling. | 4 | 1 |

## 3. Structural findings

### Present today

- Each scene has a title, a learner-facing goal, four partner prompts, and two selectable Arabic replies per prompt.
- Reply options generally include Arabic text, transliteration and English meaning.
- Some options include a short inline language tip.
- Scene metadata supplies a level label and a separate AI-tutor brief/opener.
- Guided completion, local progress, learner reflection, phrase saving and vocabulary review are implemented elsewhere in the app.

### Missing or not consistently represented in lesson data

1. **Measurable learning outcomes:** the current `goal` is a broad scenario description, not a set of observable “can do” outcomes.
2. **Vocabulary syllabus:** no curated per-lesson vocabulary list, lexical difficulty, prerequisite vocabulary, or explicit vocabulary recycling map.
3. **Grammar syllabus:** no structured grammar targets, examples, prerequisite links, or progression map.
4. **Skill objectives:** listening, reading, speaking, interaction and writing objectives are not individually mapped to scenes.
5. **Difficulty rationale:** levels exist, but there is no documented rubric explaining why a scene is beginner, intermediate or advanced.
6. **Assessment criteria:** no lesson-specific rubric or mastery threshold; selectable answers are practice choices, not a validated proficiency test.
7. **Differentiation:** each scene has the same number of turns and options; there are no recorded easier/harder variants or scaffold levels.
8. **Content provenance and review:** scene data has no source/reference, author, reviewer, review date, dialect/register declaration, or content version.
9. **Revision links:** there is no explicit map from a lesson's vocabulary and grammar to later retrieval practice or cumulative review.
10. **Alternative responses:** a single pair of choices per turn may not represent the range of natural, context-appropriate responses.

## 4. Priority editorial and safety flags

### High priority: health-related role-play

The **At the Pharmacy** scene includes a partner line that tells the learner to take a medicine at a specific frequency and amount (one tablet morning and evening). The **At the Doctor** scene includes a test suggestion and a prompt about fasting before a test. These are fictional dialogue examples, but without a prominent role-play disclaimer they could be mistaken for real medical instructions.

The original doctor-scene tip made a broad claim that fasting before a test changes the result. That claim has been replaced on this branch with neutral wording that encourages the learner to ask whether preparation is required. The scene's remaining medical dialogue still needs specialist review.

**Implemented safeguard on this branch:** health-related guided scenes now display a clear language-role-play disclaimer, and the overbroad fasting tip has been replaced with neutral wording. This reduces ambiguity but does not certify the medical dialogue as safe or accurate.

**Still required before public release:**
- Have a qualified Arabic educator review the language and a qualified health professional review the clinical framing.
- Rewrite the exchange to avoid specifying a dose, test, diagnosis or preparation instruction as generally applicable.
- Clearly label the scenario as language role-play, not medical advice.
- Keep any real health decision directed to a qualified healthcare professional.

### High priority: religious and culturally situated language

The **At the Mosque** scene includes Islamic greetings, prayer-time language, ablution vocabulary and Qur'an-related terms. A qualified Arabic educator should review the language and register. Where religious expressions or practice descriptions carry a religious claim, obtain appropriate scholarly review rather than relying on an AI-generated assessment.

### High priority: advanced scene progression

Only **News & Opinions** and **Telling a Story** are labelled advanced. Their long, complex responses should be checked against a documented advanced-level rubric. The current level label alone does not demonstrate that the scene is suitable for advanced learners.

### General language review required for all scenes

Review Arabic orthography and diacritics, agreement, case endings where taught, transliteration consistency, English translation fidelity, naturalness, register, gender/address forms, regional assumptions, and whether each answer actually responds to the partner prompt. Record accepted variants rather than treating one model answer as the only valid response.

## 5. Recommended curriculum model

Before expanding the number of scenes, introduce a reviewable lesson schema. Each lesson should eventually carry:

- Stable lesson ID and content version.
- Level plus the rubric/reason supporting that level.
- One concise communicative objective and 2–4 observable learner outcomes.
- Prerequisite lesson IDs.
- Explicit vocabulary targets with Arabic, transliteration, meaning, usage example and review tags.
- Explicit grammar/function targets with reviewed examples.
- Listening, speaking, interaction and (where appropriate) reading/writing activity mapping.
- Guided practice, freer transfer task and retrieval/revision links.
- Accepted alternative answers and feedback rationale.
- Dialect/register label.
- Content source/provenance, author, Arabic reviewer, specialist reviewer where relevant, review date and status.

Use a review status such as **draft**, **language-reviewed**, **specialist-reviewed**, and **approved-for-release**. Technical tests must never automatically promote content to an editorial approval state.

## 6. Recommended sequence of work

1. **Safety and accuracy pass:** resolve the pharmacy/doctor content flags and review culturally situated language.
2. **Define the level rubric:** document what beginner, intermediate and advanced mean for Hiwar's target learners.
3. **Build a vocabulary/grammar map:** map the 21 existing scenes to reviewed vocabulary and language functions; identify duplication and missing prerequisites.
4. **Re-sequence lessons:** order scenes by prerequisite knowledge and learner outcomes, not by object insertion order.
5. **Add outcome-based activities:** add retrieval, listening comprehension, freer response and transfer tasks where appropriate.
6. **Pilot with learners and educators:** collect usability and learning evidence before describing outcomes as measured or validated.

## 7. Release decision

**Current decision: editorial review required; not approved as a validated Arabic curriculum.**

The current guided scenes are useful starter conversation practice. They should not yet be marketed as a complete, level-calibrated Arabic curriculum. The technical team can improve structure and learner experience, but Arabic correctness and pedagogical approval must come from qualified human reviewers.


## 8. Structured curriculum metadata scaffold

**Implemented on the working branch:** `docs/lesson-curriculum.json` now contains a versioned metadata record for each of the 21 current guided scenes.

Each record carries the existing scene identity, level and goal; draft outcomes inferred only from that existing goal; empty vocabulary, grammar/function, prerequisite and skill-objective arrays; an explicitly unassessed dialect/register field; provenance placeholders; and a pending educator-review record.

Important interpretation:

- Draft outcomes are planning prompts, not verified learning outcomes.
- Empty vocabulary/grammar/prerequisite arrays mean **not yet mapped or reviewed**, not that a lesson has no relevant language content.
- Dialect/register remains unassessed; no dialect or register is inferred from the dialogue.
- No author, reviewer, qualification, review date or approval scope is fabricated.
- Pharmacy and doctor outcomes are deliberately framed around language for asking questions and clarification, not medical decision-making.
- The schema defines review states and requires human reviewer/date evidence before a scene can be recorded as language-reviewed, specialist-reviewed or approved for release. Release approval additionally requires a stated approval scope.
- Automated repository checks validate completeness and the evidence gate only. They do not perform or confer Arabic, pedagogical, religious, clinical or other specialist approval.

The repository checker now parses this JSON and verifies that its 21 scene IDs match the current guided scene metadata exactly. It also checks that the review state remains pending and that unreviewed records do not contain reviewer or approval claims.

This is a technical metadata foundation. It does not change the existing Arabic conversation text or make the current lessons a validated curriculum.


## 9. First educator-review pilot packet

A review packet has been prepared for the existing **Greetings & Introductions** scene:

- Packet: `docs/reviews/GREETINGS-PILOT-REVIEW.md`
- Stable ID: `GREETINGS-PILOT-001`
- Linked scene: `greetings`
- Packet status: `prepared_for_educator_review`
- Review status: **not reviewed; approval not granted**

The packet reproduces the existing four exchanges, including current Arabic, transliteration, English renderings and tips, so a qualified reviewer can evaluate them together. It includes worksheets for vocabulary, grammar/functions, transliteration, measurable outcomes, assessment evidence, register and reviewer credentials.

No proposed Arabic corrections or vocabulary/grammar targets have been invented. The packet explicitly treats the current beginner label as unvalidated and asks the reviewer to assess gender, register, context and the accuracy of each language element. The structured curriculum record links this packet to the greetings scene, and the repository checker verifies that the packet exists and remains unreviewed.

**Next human-dependent step:** obtain a qualified Arabic educator to complete the pilot review. Until then, the packet is only prepared documentation; it is not evidence of Arabic correctness or pedagogical approval.
