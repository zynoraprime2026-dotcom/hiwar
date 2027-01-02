"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

test("desktop package includes every standalone Hiwar page", () => {
  const files = pkg.build?.files || [];
  for (const page of [
    "index.html",
    "educator-review.html",
    "lesson-authoring.html",
    "lesson-preview.html"
  ]) {
    assert.ok(files.includes(page), `desktop package must include ${page}`);
    assert.ok(fs.existsSync(path.join(root, page)), `expected page to exist: ${page}`);
  }
});

test("desktop package includes shared styles, scripts and local fonts", () => {
  const files = pkg.build?.files || [];
  for (const pattern of ["css/**/*", "js/**/*", "fonts/**/*", "electron/**/*"]) {
    assert.ok(files.includes(pattern), `desktop package must include ${pattern}`);
  }
});

test("desktop shell opens with the Hiwar light theme and product title", () => {
  const main = fs.readFileSync(path.join(root, "electron", "main.js"), "utf8");
  assert.ok(main.includes('backgroundColor: "#FBF9F4"'));
  assert.ok(main.includes('title: "Hiwar — Arabic Learning & Conversation"'));
});
