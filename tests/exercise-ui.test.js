"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const UI = require("../js/exercise-ui.js");

const recognition = { type: "recognition", options: [{ id: "a" }, { id: "b" }] };
const matching = { type: "matching", leftItems: [{ id: "l1" }, { id: "l2" }] };
const sorting = { type: "sorting", items: [{ id: "i1" }, { id: "i2" }] };

test("builds a recognition response from the selected choice", () => {
  assert.equal(UI.buildResponse(recognition, { choiceId: "b" }), "b");
  assert.equal(UI.buildResponse(recognition, {}), null);
});

test("builds a matching response only when every row is answered", () => {
  assert.deepEqual(UI.buildResponse(matching, { l1: "r2", l2: "r1" }), { l1: "r2", l2: "r1" });
  assert.equal(UI.buildResponse(matching, { l1: "r2" }), null);
});

test("builds a sorting response only when every item is assigned", () => {
  assert.deepEqual(UI.buildResponse(sorting, { i1: "g2", i2: "g1" }), { i1: "g2", i2: "g1" });
  assert.equal(UI.buildResponse(sorting, { i1: "g2" }), null);
});

test("rejects missing or unsupported response inputs", () => {
  assert.equal(UI.buildResponse(null, {}), null);
  assert.equal(UI.buildResponse({ type: "unknown" }, {}), null);
  assert.equal(UI.buildResponse(recognition, null), null);
});

test("renderer uses textContent and does not inject content as HTML", () => {
  const source = require("node:fs").readFileSync(require("node:path").join(__dirname, "../js/exercise-ui.js"), "utf8");
  assert.match(source, /\.textContent\s*=\s*value/);
  assert.doesNotMatch(source, /\.innerHTML\s*=/);
  assert.match(source, /aria-live/);
});

test("renderer is loaded by the app and precached for offline use", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  assert.match(html, /<script src="js\/exercise-ui\.js"><\/script>/);
  assert.match(sw, /"\.\/js\/exercise-ui\.js"/);
});

test("exercise UI stylesheet is linked and precached", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const css = fs.readFileSync(path.join(root, "css/exercise-ui.css"), "utf8");
  assert.match(html, /href="css\/exercise-ui\.css"/);
  assert.match(sw, /"\.\/css\/exercise-ui\.css"/);
  assert.match(css, /@media \(max-width: 520px\)/);
  assert.match(css, /:focus-visible/);
});


test("renderer keeps restored completed activities locked", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const source = fs.readFileSync(path.join(__dirname, "../js/exercise-ui.js"), "utf8");
  assert.match(source, /if \(exercise\.completed\)/);
  assert.match(source, /This activity is already complete\./);
  assert.match(source, /submit\.disabled = true/);
});
