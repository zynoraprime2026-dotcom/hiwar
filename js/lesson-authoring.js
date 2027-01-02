/* Hiwar lesson authoring: local draft preparation only; never approves or publishes content. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.HiwarLessonAuthoring=api})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const SLOT_STATES=["empty_pending_review","draft_requires_review"];
function clone(value){return JSON.parse(JSON.stringify(value))}
function assert(ok,message){if(!ok)throw new Error(message)}
function nextPatch(version){const m=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(String(version||""));assert(m,"Lesson content version must use semantic versioning.");return m[1]+"."+m[2]+"."+(Number(m[3])+1)}
function uniqueIds(items,label){const ids=items.map(x=>x&&x.id);assert(ids.every(x=>typeof x==="string"&&x.trim())&&new Set(ids).size===ids.length,label+" IDs must be unique and non-empty.")}
function validateDraft(lesson){
 assert(lesson&&typeof lesson==="object"&&!Array.isArray(lesson),"A lesson object is required.");
 assert(lesson.schema_version==="1.0.0"&&lesson.product==="Hiwar","Unsupported lesson schema or product.");
 assert(typeof lesson.lesson_id==="string"&&/^[a-z0-9-]{3,100}$/.test(lesson.lesson_id),"Lesson ID is invalid.");
 assert(typeof lesson.content_version==="string"&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(lesson.content_version),"Lesson content version is invalid.");
 assert(typeof lesson.title==="string"&&lesson.title.trim()&&lesson.title.length<=180,"Lesson title is required and must be at most 180 characters.");
 assert(lesson.content_status==="draft_structure_only","Only draft-structure lessons can be edited in this prototype.");
 assert(lesson.publication&&lesson.publication.enabled===false,"Draft publication must remain disabled.");
 assert(lesson.review_record&&lesson.review_record.status==="not_reviewed"&&lesson.review_record.reviewer_name===null&&lesson.review_record.reviewed_at===null&&lesson.review_record.approval_scope===null,"Draft must not contain an approval record.");
 assert(lesson.language_policy&&typeof lesson.language_policy.planned_track==="string","A planned language track is required.");
 assert(Array.isArray(lesson.learning_outcomes)&&lesson.learning_outcomes.length>0,"At least one learning outcome is required.");
 uniqueIds(lesson.learning_outcomes,"Learning outcome");
 for(const outcome of lesson.learning_outcomes)assert(typeof outcome.text==="string"&&outcome.text.trim()&&outcome.text.length<=500&&outcome.status==="draft_requires_review","Learning outcomes must remain draft text requiring review.");
 assert(Array.isArray(lesson.lesson_flow)&&lesson.lesson_flow.length>0,"At least one lesson step is required.");
 uniqueIds(lesson.lesson_flow,"Lesson step");
 for(const step of lesson.lesson_flow){for(const key of ["title","purpose","learner_action","completion_evidence"])assert(typeof step[key]==="string"&&step[key].trim()&&step[key].length<=1000,"Every lesson step needs "+key+".")}
 assert(lesson.exercises===undefined||(Array.isArray(lesson.exercises)&&lesson.exercises.length<=100),"Draft exercises must be an array with at most 100 items.");
 const exerciseAuthoring=typeof module==="object"&&module.exports?require("./exercise-authoring.js"):globalThis.HiwarExerciseAuthoring;
 assert(exerciseAuthoring&&typeof exerciseAuthoring.validateAll==="function","Exercise authoring validator is unavailable.");
 exerciseAuthoring.validateAll(lesson.exercises||[]);
 assert(Array.isArray(lesson.content_slots)&&lesson.content_slots.length>0,"Content slots are required.");
 uniqueIds(lesson.content_slots,"Content slot");
 for(const slot of lesson.content_slots)assert(SLOT_STATES.includes(slot.status),"Content slot status must remain unreviewed.");
 return true;
}
function createDraft(source){validateDraft(source);const draft=clone(source);draft.content_version=nextPatch(source.content_version);draft.content_status="draft_structure_only";draft.publication.enabled=false;draft.publication.reason="Authoring draft only. Qualified educator review and separate release authorisation are required.";draft.review_record={status:"not_reviewed",reviewer_name:null,reviewed_at:null,approval_scope:null};draft.exercises=[];draft.learning_outcomes.forEach(x=>x.status="draft_requires_review");draft.content_slots.forEach(x=>{if(x.status==="reviewed_approved")x.status="draft_requires_review"});validateDraft(draft);return draft}
function compareVersion(a,b){const x=a.split(".").map(Number),y=b.split(".").map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i]}return 0}
function validateImportedDraft(draft,source){validateDraft(draft);assert(source&&draft.lesson_id===source.lesson_id,"Imported draft belongs to a different lesson.");assert(compareVersion(draft.content_version,source.content_version)>0,"Imported draft must use a newer content version.");assert(draft.publication.enabled===false&&draft.content_status==="draft_structure_only","Imported draft cannot be published.");return clone(draft)}
function restoreSavedDraft(raw,source){assert(typeof raw==="string"&&raw.length>0,"A saved draft is required.");let parsed;try{parsed=JSON.parse(raw)}catch(_){throw new Error("The saved draft is not valid JSON. Its original data has been preserved.")}return validateImportedDraft(parsed,source)}
function serializeDraft(draft){validateDraft(draft);return JSON.stringify({format:"hiwar-lesson-draft",format_version:"1.0.0",lesson:draft},null,2)}
return Object.freeze({SLOT_STATES,validateDraft,createDraft,validateImportedDraft,restoreSavedDraft,serializeDraft,nextPatch,compareVersion});
});