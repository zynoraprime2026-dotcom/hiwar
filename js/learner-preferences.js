"use strict";
(function (root) {
  const SUPPORTED = Object.freeze({ en: Object.freeze({ label: "English", status: "supported" }) });
  const CANDIDATES = Object.freeze(["ha", "tw", "fr", "es", "ur"]);
  function normalizeLanguage(value) {
    return typeof value === "string" && Object.prototype.hasOwnProperty.call(SUPPORTED, value) ? value : "en";
  }
  function normalize(settings) {
    const source = settings && typeof settings === "object" && !Array.isArray(settings) ? settings : {};
    return {
      supportLanguage: normalizeLanguage(source.supportLanguage),
      showTranslations: typeof source.showTranslations === "boolean" ? source.showTranslations : true,
      showTransliteration: typeof source.showTransliteration === "boolean" ? source.showTransliteration : false,
    };
  }
  function label(language) { return SUPPORTED[normalizeLanguage(language)].label; }
  const api = Object.freeze({ SUPPORTED, CANDIDATES, normalize, normalizeLanguage, label });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.HiwarLearnerPreferences = api;
})(typeof window !== "undefined" ? window : globalThis);
