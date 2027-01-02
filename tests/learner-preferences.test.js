"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Preferences = require("../js/learner-preferences");
test("new learners default to English translations visible and transliteration hidden", () => {
  assert.deepEqual(Preferences.normalize({}), { supportLanguage: "en", showTranslations: true, showTransliteration: false });
});
test("valid learner preferences are preserved independently", () => {
  assert.deepEqual(Preferences.normalize({ supportLanguage: "en", showTranslations: false, showTransliteration: true }),
    { supportLanguage: "en", showTranslations: false, showTransliteration: true });
});
test("unknown or unvalidated support languages safely fall back to English", () => {
  for (const value of ["ha", "tw", "fr", "es", "ur", "ar", "", null, 7]) assert.equal(Preferences.normalizeLanguage(value), "en");
});
test("support language label always matches the normalized language", () => {
  assert.equal(Preferences.label("en"), "English");
  assert.equal(Preferences.label("ha"), "English");
});
