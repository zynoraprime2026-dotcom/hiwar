"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const Review=require("../js/lesson-review.js"),UI=require("../js/educator-review-ui.js");
const lesson={product:"Hiwar",lesson_id:"stage-0-writing-direction-and-letter-shapes",content_version:"1.0.0"};
function record(){return Review.createReview(lesson,{name:"Example reviewer",qualification_statement:"Example qualification supplied for fixture testing only."})}
test("imports a structurally valid review for the exact lesson content version",()=>{const source=record(),copy=UI.validateImportedRecord(source,lesson,Review);assert.deepEqual(copy,source);assert.notEqual(copy,source)});
test("rejects a review for a different lesson or content version",()=>{const source=record();assert.throws(()=>UI.validateImportedRecord(source,{...lesson,content_version:"2.0.0"},Review),/different lesson or content version/);assert.throws(()=>UI.validateImportedRecord(source,{...lesson,lesson_id:"another"},Review),/different lesson or content version/)});
test("rejects malformed review records before import",()=>{const source=record();source.scope.arabic_content.status="unknown";assert.throws(()=>UI.validateImportedRecord(source,lesson,Review),/Invalid review status/)});
test("exports a versioned portable envelope and validates the review first",()=>{const source=record(),parsed=JSON.parse(UI.serializeRecord(source,Review));assert.equal(parsed.format,"hiwar-lesson-review");assert.equal(parsed.format_version,"1.0.0");assert.deepEqual(parsed.record,source);source.findings.push({id:"bad",scope:"arabic_content",severity:"urgent",description:"x",status:"open",resolution:""});assert.throws(()=>UI.serializeRecord(source,Review),/Finding/)});
