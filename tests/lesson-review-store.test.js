"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Review = require("../js/lesson-review.js");
const Store = require("../js/lesson-review-store.js");
function memory() {
 const values = new Map();
 return { getItem: (key) => values.get(key) ?? null, setItem: (key,value) => values.set(key,String(value)) };
}
function makeReview(version="1.0.0") {
 return Review.createReview({lesson_id:"lesson-a",content_version:version},{
  name:"Test educator",qualification_statement:"Fixture qualification; not verified."
 });
}
test("review records persist locally and are isolated by lesson content version", () => {
 const storage=memory(), one=makeReview("1.0.0"), two=makeReview("2.0.0");
 Store.save(storage,one,Review); Store.save(storage,two,Review);
 assert.equal(Store.load(storage,"lesson-a","1.0.0",Review).content_version,"1.0.0");
 assert.equal(Store.load(storage,"lesson-a","2.0.0",Review).content_version,"2.0.0");
 assert.equal(Store.listForLesson(storage,"lesson-a",Review).length,2);
});
test("review store validates records and safely ignores corrupt saved data", () => {
 const storage=memory();
 assert.throws(()=>Store.save(storage,{lesson_id:"x"},Review));
 storage.setItem(Store.KEY,"{bad json");
 assert.equal(Store.load(storage,"lesson-a","1.0.0",Review),null);
 assert.throws(()=>Store.listForLesson(storage,"lesson-a",Review));
});
test("loaded review data is returned as a copy", () => {
 const storage=memory(), review=makeReview();
 Store.save(storage,review,Review);
 const loaded=Store.load(storage,"lesson-a","1.0.0",Review);
 loaded.reviewer.name="Changed";
 assert.equal(Store.load(storage,"lesson-a","1.0.0",Review).reviewer.name,"Test educator");
});
