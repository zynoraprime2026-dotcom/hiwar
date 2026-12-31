/* Hiwar lesson draft preview. Runs only on local, unapproved draft data. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.HiwarLessonDraftPreview=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const STORAGE_KEY="hiwar:lesson-authoring:draft:v1";
  function clone(value){return JSON.parse(JSON.stringify(value))}
  function loadDraft(storage,authoring){
    if(!storage||typeof storage.getItem!=="function")throw new Error("Local draft storage is unavailable.");
    const raw=storage.getItem(STORAGE_KEY);
    if(!raw)throw new Error("No saved lesson draft was found. Return to the authoring workspace and save a draft first.");
    let lesson;
    try{lesson=JSON.parse(raw)}catch(_){throw new Error("The saved lesson draft is not valid JSON. Return to the authoring workspace and repair or replace it.")}
    authoring.validateDraft(lesson);
    return clone(lesson);
  }
  function createState(lesson,authoring,engine){
    authoring.validateDraft(lesson);
    const copy=clone(lesson);
    return {lesson:copy,screen:"overview",stepIndex:0,exerciseIndex:0,session:copy.exercises.length?engine.createSession(copy.exercises):null};
  }
  function start(state){state.screen=state.lesson.lesson_flow.length?"steps":"activities";state.stepIndex=0;return state}
  function previousStep(state){if(state.screen==="steps"&&state.stepIndex>0)state.stepIndex--;return state}
  function nextStep(state){
    if(state.screen!=="steps")return state;
    if(state.stepIndex<state.lesson.lesson_flow.length-1)state.stepIndex++;
    else{state.screen="activities";state.exerciseIndex=0}
    return state;
  }
  function nextExercise(state){
    if(state.screen!=="activities"||!state.session)return state;
    if(state.exerciseIndex<state.session.exercises.length-1)state.exerciseIndex++;
    else state.screen="complete";
    return state;
  }
  function finish(state){state.screen="complete";return state}
  function progress(state){return state.session?state.session.exercises.reduce((out,item)=>{out.total++;if(item.completed)out.completed++;out.attempts+=item.attempts;out.hintsUsed+=item.hintsUsed;return out},{total:0,completed:0,attempts:0,hintsUsed:0}):{total:0,completed:0,attempts:0,hintsUsed:0}}
  function mount(doc,storage,authoring,engine,exerciseUI){
    const host=doc.getElementById("preview-content");
    const status=doc.getElementById("preview-status");
    const announce=message=>{status.textContent=message};
    const node=(tag,value)=>{const item=doc.createElement(tag);if(value!==undefined)item.textContent=String(value);return item};
    const action=(label,handler,kind)=>{const b=node("button",label);b.type="button";if(kind)b.className=kind;b.addEventListener("click",handler);return b};
    let state;
    try{state=createState(loadDraft(storage,authoring),authoring,engine)}
    catch(error){host.replaceChildren(node("h2","Draft preview unavailable"),node("p",error.message),action("Return to lesson authoring",()=>{root.location.href="lesson-authoring.html"}));announce("No valid saved draft is available.");return false}
    function shell(eyebrow,title,description){
      host.replaceChildren();
      const label=node("p",eyebrow);label.className="preview-eyebrow";
      const heading=node("h2",title);heading.tabIndex=-1;
      host.append(label,heading);
      if(description)host.append(node("p",description));
      heading.focus();
    }
    function render(){
      const lesson=state.lesson;
      if(state.screen==="overview"){
        shell("LESSON DRAFT · PREVIEW ONLY",lesson.title,"This is an unsaved learning simulation using your local draft. It is not an approved or published lesson.");
        const outcomes=node("section");outcomes.className="preview-card";outcomes.append(node("h3","Learning goals"));
        const list=node("ul");lesson.learning_outcomes.forEach(item=>list.append(node("li",item.text)));outcomes.append(list);host.append(outcomes);
        const meta=node("p","Draft version "+lesson.content_version+" · "+lesson.lesson_flow.length+" lesson steps · "+lesson.exercises.length+" activities");
        meta.className="preview-meta";host.append(meta,action("Start lesson preview",()=>{start(state);render()},"primary"));
      }else if(state.screen==="steps"){
        const step=lesson.lesson_flow[state.stepIndex];
        shell("LESSON STEP "+(state.stepIndex+1)+" OF "+lesson.lesson_flow.length,step.title,step.purpose);
        const card=node("section");card.className="preview-card";card.append(node("h3","Your task"),node("p",step.learner_action),node("h3","What this step is designed to show"),node("p",step.completion_evidence));host.append(card);
        const nav=node("div");nav.className="preview-actions";
        if(state.stepIndex>0)nav.append(action("Previous step",()=>{previousStep(state);render()}));
        nav.append(action(state.stepIndex===lesson.lesson_flow.length-1?(state.session?"Continue to activities":"Finish preview"):"Next step",()=>{nextStep(state);if(state.screen==="activities"&&!state.session)finish(state);render()},"primary"));
        host.append(nav);
        announce("Step "+(state.stepIndex+1)+" of "+lesson.lesson_flow.length);
      }else if(state.screen==="activities"){
        shell("PRACTICE ACTIVITIES", "Try the draft exercises", "Your answers and attempts exist only in this preview session. They are not saved as learner progress.");
        if(!state.session||!state.session.exercises.length){host.append(node("p","No activities have been added to this lesson draft."),action("Finish preview",()=>{finish(state);render()},"primary"));return}
        const current=state.session.exercises[state.exerciseIndex];
        const counter=node("p","Activity "+(state.exerciseIndex+1)+" of "+state.session.exercises.length);counter.className="preview-meta";host.append(counter);
        const activity=node("div");activity.className="preview-card";host.append(activity);
        exerciseUI.renderExercise(activity,state.session,current.id,{engine,onProgress:(value,result)=>{const p=progress(state);announce(result.correct?"Correct answer. Activity complete.":"Answer checked. You can try again.");const progressNode=doc.getElementById("draft-activity-progress");if(progressNode)progressNode.textContent=p.completed+" of "+p.total+" activities completed in this preview."}});
        const progressLine=node("p",progress(state).completed+" of "+state.session.exercises.length+" activities completed in this preview.");progressLine.id="draft-activity-progress";progressLine.className="preview-meta";host.append(progressLine);
        const nav=node("div");nav.className="preview-actions";nav.append(action(state.exerciseIndex===state.session.exercises.length-1?"Finish preview":"Next activity",()=>{nextExercise(state);render()},"primary"),action("End preview now",()=>{finish(state);render()}));host.append(nav);
      }else{
        const p=progress(state);
        shell("PREVIEW COMPLETE","You reached the end of this draft","This result describes this preview session only. It is not a learner assessment, proficiency result, or lesson completion record.");
        const card=node("section");card.className="preview-card";card.append(node("h3","Preview summary"),node("p",lesson.lesson_flow.length+" lesson steps viewed in sequence."),node("p",p.completed+" of "+p.total+" activities completed."),node("p",p.attempts+" answer attempts · "+p.hintsUsed+" hints used."));host.append(card);
        host.append(node("p","Draft remains unpublished. Qualified educator review is still required before any Arabic content can be released."));
        host.append(action("Return to lesson authoring",()=>{root.location.href="lesson-authoring.html"},"primary"));
      }
    }
    render();return true;
  }
  return Object.freeze({STORAGE_KEY,loadDraft,createState,start,previousStep,nextStep,nextExercise,finish,progress,mount});
});
