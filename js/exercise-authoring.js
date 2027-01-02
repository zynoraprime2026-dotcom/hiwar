/* Hiwar exercise authoring. Neutral templates only; all authored content requires educator review. */
(function(root,factory){
 const engine=typeof module==="object"&&module.exports?require("./exercises.js"):root.HiwarExercises;
 const api=factory(engine);
 if(typeof module==="object"&&module.exports)module.exports=api;
 if(root)root.HiwarExerciseAuthoring=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(engine){
"use strict";
function assert(ok,message){if(!ok)throw new Error(message)}
function clone(value){return JSON.parse(JSON.stringify(value))}
function starter(type,id){
 const base={id,type,prompt:"Replace this neutral placeholder with an educator-reviewed instruction.",hints:["Add a reviewed hint that supports the learner without revealing the answer."],answerExplanation:"Add an educator-verified explanation of the answer.",editorial_status:"draft_requires_review"};
 if(type==="recognition")return {...base,options:[{id:"option-a",label:"Placeholder option A"},{id:"option-b",label:"Placeholder option B"}],answerId:"option-a"};
 if(type==="matching")return {...base,leftItems:[{id:"left-a",label:"Placeholder item A"},{id:"left-b",label:"Placeholder item B"}],rightItems:[{id:"right-a",label:"Placeholder match A"},{id:"right-b",label:"Placeholder match B"}],pairs:[{leftId:"left-a",rightId:"right-a"},{leftId:"left-b",rightId:"right-b"}]};
 if(type==="sorting")return {...base,groups:[{id:"group-a",label:"Placeholder group A"},{id:"group-b",label:"Placeholder group B"}],items:[{id:"item-a",label:"Placeholder card A",groupId:"group-a"},{id:"item-b",label:"Placeholder card B",groupId:"group-b"}]};
 throw new Error("Unsupported exercise type.");
}
function validate(exercise){
 assert(engine&&typeof engine.validateExercise==="function","Reusable exercise engine is unavailable.");
 engine.validateExercise(exercise);
 assert(typeof exercise.answerExplanation==="string"&&exercise.answerExplanation.trim()&&exercise.answerExplanation.length<=1000,"Each exercise needs an educator-reviewed answer explanation (maximum 1000 characters).");
 assert(exercise.editorial_status==="draft_requires_review","Exercise content must remain marked as draft requiring review.");
 assert(exercise.hints.length>0&&exercise.hints.length<=5&&exercise.hints.every(h=>typeof h==="string"&&h.trim()&&h.length<=500),"Provide between one and five non-empty hints (maximum 500 characters each).");
 assert(exercise.prompt.length<=1000,"Exercise prompt must be at most 1000 characters.");
 return true;
}
function validateAll(exercises){
 assert(Array.isArray(exercises),"Exercises must be an array.");
 assert(exercises.length<=100,"A lesson can contain at most 100 draft exercises.");
 const ids=exercises.map(x=>x&&x.id);
 assert(ids.every(x=>typeof x==="string"&&x.trim())&&new Set(ids).size===ids.length,"Exercise IDs must be unique and non-empty.");
 exercises.forEach(validate);
 return true;
}
function create(type,existing){
 const prefix=type==="recognition"?"recognition":type==="matching"?"matching":"sorting";
 let n=1;while((existing||[]).some(x=>x.id===prefix+"-"+n))n++;
 const item=starter(type,prefix+"-"+n);validate(item);return item;
}
function serialize(exercises){validateAll(exercises);return JSON.stringify({format:"hiwar-exercise-draft",format_version:"1.0.0",exercises},null,2)}
function importExercises(data){
 assert(data&&data.format==="hiwar-exercise-draft"&&data.format_version==="1.0.0","Unsupported exercise draft export format.");
 validateAll(data.exercises);return clone(data.exercises);
}
return Object.freeze({starter,validate,validateAll,create,serialize,importExercises});
});