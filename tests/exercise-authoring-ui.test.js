"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const source=fs.readFileSync(require.resolve("../js/exercise-authoring-ui.js"),"utf8");
test("visual exercise editor exposes safe form-based authoring for all activity types",()=>{
 for(const token of ["function render(","recognition","matching","sorting","Add choice","Correct answer","Correct matching item","Correct group","Answer explanation","Add hint","Remove exercise"])assert.ok(source.includes(token),token);
 assert.equal(source.includes("innerHTML"),false);
});
test("visual editor uses native input controls and textContent for labels",()=>{
 for(const token of ["document.createElement(\"input\")","document.createElement(\"select\")","document.createElement(\"textarea\")","textContent"])assert.ok(source.includes(token),token);
});

test("learner preview supports interactive answer checking for every exercise type",()=>{
 for(const token of ["function renderLearnerPreview(","Learner preview","Check preview answer","Complete every answer before checking.","Preview answer is correct.","x.answerId","pair.rightId","item.groupId","aria-live"])assert.ok(source.includes(token),token);
});
