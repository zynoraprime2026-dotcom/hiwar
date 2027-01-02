"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parse } = require("../js/tutor-response");

test("parses the versioned English structured tutor response", () => {
  assert.deepEqual(parse(JSON.stringify({
    schema_version: 1,
    arabic_text: "مَرْحَبًا، كَيْفَ حَالُكَ؟",
    support_translation: "Hello, how are you?",
    support_language: "en",
    transliteration: "Marhaban, kayfa haluk?",
    feedback: "none",
  })), {
    ok: true,
    ar: "مَرْحَبًا، كَيْفَ حَالُكَ؟",
    en: "Hello, how are you?",
    tr: "Marhaban, kayfa haluk?",
    feedback: "none",
    supportLanguage: "en",
  });
});

test("rejects unsupported or mismatched support-language labels", () => {
  const result = parse(JSON.stringify({
    schema_version: 1, arabic_text: "مرحبا", support_translation: "Hello",
    support_language: "ha",
  }));
  assert.equal(result.ok, false);
});

test("rejects malformed and incomplete structured responses", () => {
  assert.equal(parse('{"schema_version":1,').ok, false);
  assert.equal(parse(JSON.stringify({
    schema_version: 1, arabic_text: "مرحبا", support_language: "en",
  })).ok, false);
  assert.equal(parse("").ok, false);
});

test("preserves compatibility with the existing AR/TR/EN/FEEDBACK format", () => {
  const result = parse([
    "AR: صباح الخير!",
    "TR: Sabah al-khayr!",
    "EN: Good morning!",
    "FEEDBACK: none",
  ].join("\n"));
  assert.equal(result.ok, true);
  assert.equal(result.ar, "صباح الخير!");
  assert.equal(result.tr, "Sabah al-khayr!");
  assert.equal(result.en, "Good morning!");
  assert.equal(result.supportLanguage, "en");
});

test("keeps plain Arabic fallback but rejects oversized legacy fields", () => {
  assert.equal(parse("أهلاً وسهلاً").ar, "أهلاً وسهلاً");
  assert.equal(parse("x".repeat(1700)).ok, false);
});
