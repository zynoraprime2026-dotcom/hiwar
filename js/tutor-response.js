/* Hiwar tutor response contract. Browser + Node compatible; never renders model output as HTML. */
(function (root) {
  "use strict";

  const MAX_FIELD_LENGTH = 1600;

  function hasArabicLetters(value) {
    return typeof value === "string" &&
      /[ء-يٮ-ۓݐ-ݿࢠ-ࣿ]/.test(value);
  }

  function hasLatinLetters(value) {
    return typeof value === "string" && /[A-Za-z]/.test(value);
  }

  function text(value, max = MAX_FIELD_LENGTH) {
    return typeof value === "string" && value.trim().length > 0 && value.length <= max
      ? value.trim()
      : "";
  }

  function parseStructured(raw) {
    let value;
    try { value = JSON.parse(raw); } catch { return null; }
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { ok: false, reason: "invalid_object" };
    }
    const ar = text(value.arabic_text);
    const en = text(value.support_translation);
    const language = text(value.support_language, 16).toLowerCase();
    const tr = value.transliteration == null ? "" : text(value.transliteration);
    const feedback = value.feedback == null || value.feedback === "" ? "none" : text(value.feedback, 1000);
    if (value.schema_version !== 1 || !ar || !hasArabicLetters(ar) ||
        !en || !hasLatinLetters(en) || language !== "en" ||
        (value.transliteration != null && !tr) ||
        (value.feedback != null && value.feedback !== "" && !feedback)) {
      return { ok: false, reason: "invalid_fields" };
    }
    return { ok: true, ar, en, tr, feedback, supportLanguage: language };
  }

  function parseLegacy(raw) {
    const clean = String(raw || "").replace(/```[a-zA-Z]*\n?/g, "").trim();
    const out = { ar: "", en: "", tr: "", feedback: "none", supportLanguage: "en" };
    const arM = clean.match(/(?:^|\n)\s*AR\s*[:：]\s*([\s\S]*?)(?=\n\s*(?:EN|TR|FEEDBACK)\s*[:：]|$)/i);
    const enM = clean.match(/(?:^|\n)\s*EN\s*[:：]\s*([\s\S]*?)(?=\n\s*(?:TR|FEEDBACK)\s*[:：]|$)/i);
    const trM = clean.match(/(?:^|\n)\s*TR\s*[:：]\s*([\s\S]*?)(?=\n\s*(?:EN|FEEDBACK)\s*[:：]|$)/i);
    const fbM = clean.match(/(?:^|\n)\s*FEEDBACK\s*[:：]\s*([\s\S]*)$/i);
    if (arM) out.ar = arM[1].trim();
    if (enM) out.en = enM[1].trim();
    if (trM) out.tr = trM[1].trim();
    if (fbM) out.feedback = fbM[1].trim() || "none";
    if (!out.ar && !/^\s*\{/.test(clean)) out.ar = clean;
    if (!out.ar || !hasArabicLetters(out.ar) ||
        (out.en && !hasLatinLetters(out.en)) ||
        out.ar.length > MAX_FIELD_LENGTH || out.en.length > MAX_FIELD_LENGTH ||
        out.tr.length > MAX_FIELD_LENGTH || out.feedback.length > 1000) {
      return { ok: false, reason: "invalid_legacy_response" };
    }
    return { ok: true, ...out };
  }

  function parse(raw) {
    let source = String(raw ?? "").replace(/^\\uFEFF/, "").trim();
    if (!source) return { ok: false, reason: "empty_response" };

    // Some compatible AI models wrap otherwise-valid JSON in a Markdown
    // code fence despite the prompt. Accept only a single complete JSON fence;
    // do not extract JSON from arbitrary surrounding prose.
    const fenced = source.match(/^\x60\x60\x60(?:json)?\\s*\\r?\\n([\\s\\S]*?)\\r?\\n\x60\x60\x60$/i);
    if (fenced) source = fenced[1].trim();

    if (source.startsWith("{")) return parseStructured(source) || { ok: false, reason: "invalid_json" };
    return parseLegacy(source);
  }

  const api = Object.freeze({ parse });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HiwarTutorResponse = api;
})(typeof window !== "undefined" ? window : globalThis);
