/* Hiwar visual exercise editor. Uses native controls and safe DOM APIs. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 if(root)root.HiwarExerciseAuthoringUI=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const el=(tag,value)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n};
 const field=(name,node)=>{const l=el("label",name);l.append(node);return l};
 const text=(value,max=500)=>{const n=document.createElement("input");n.type="text";n.maxLength=max;n.value=value||"";return n};
 const area=(value,max=1000)=>{const n=document.createElement("textarea");n.maxLength=max;n.rows=3;n.value=value||"";return n};
 const button=(name,fn)=>{const n=el("button",name);n.type="button";n.addEventListener("click",fn);return n};
 const option=(select,value,label)=>{const n=el("option",label);n.value=value;select.append(n)};
 function render(host,exercises,onChange){
  host.replaceChildren();
  if(!exercises.length){host.append(el("p","No exercises yet. Add a recognition, matching or sorting activity to begin."));return}
  exercises.forEach((x,index)=>{
   const card=el("article");card.className="editor-card visual-exercise-card";
   card.append(el("h3",(index+1)+". "+x.type+" · "+x.id));
   const prompt=area(x.prompt);prompt.setAttribute("aria-label","Exercise prompt");prompt.addEventListener("input",()=>{x.prompt=prompt.value;onChange()});card.append(field("Learner instruction",prompt));
   if(x.type==="recognition"){
    const list=el("div");list.className="visual-item-list";card.append(el("h4","Answer choices"));
    x.options.forEach((item,i)=>{
     const row=el("div");row.className="visual-item-row";
     const value=text(item.label);value.setAttribute("aria-label","Choice "+(i+1));value.addEventListener("input",()=>{item.label=value.value;onChange()});
     const correct=document.createElement("input");correct.type="radio";correct.name="correct-"+x.id;correct.checked=x.answerId===item.id;correct.setAttribute("aria-label","Mark choice "+(i+1)+" as correct");correct.addEventListener("change",()=>{x.answerId=item.id;onChange()});
     row.append(field("Choice "+(i+1),value),field("Correct answer",correct));
     if(x.options.length>2)row.append(button("Remove",()=>{x.options.splice(i,1);if(x.answerId===item.id)x.answerId=x.options[0].id;onChange(true)}));
     list.append(row)
    });
    list.append(button("Add choice",()=>{let i=1;while(x.options.some(o=>o.id==="option-"+i))i++;x.options.push({id:"option-"+i,label:"New choice"});onChange(true)}));card.append(list)
   }
   if(x.type==="matching"){
    card.append(el("h4","Match each left item to a right item"));
    x.leftItems.forEach((item,i)=>{
     const row=el("div");row.className="visual-item-row";
     const left=text(item.label);left.setAttribute("aria-label","Left item "+(i+1));left.addEventListener("input",()=>{item.label=left.value;onChange()});
     const pair=x.pairs.find(p=>p.leftId===item.id);
     const select=document.createElement("select");select.setAttribute("aria-label","Correct match for left item "+(i+1));
     x.rightItems.forEach(r=>option(select,r.id,r.label||"Unlabelled right item"));select.value=pair?.rightId||"";
     select.addEventListener("change",()=>{if(pair)pair.rightId=select.value;else x.pairs.push({leftId:item.id,rightId:select.value});onChange()});
     row.append(field("Left item "+(i+1),left),field("Correct matching item",select));
     if(x.leftItems.length>1)row.append(button("Remove pair",()=>{x.leftItems.splice(i,1);x.pairs=x.pairs.filter(p=>p.leftId!==item.id);onChange(true)}));
     card.append(row)
    });
    card.append(button("Add left item",()=>{let i=1;while(x.leftItems.some(v=>v.id==="left-"+i))i++;let j=1;while(x.rightItems.some(v=>v.id==="right-"+j))j++;x.leftItems.push({id:"left-"+i,label:"New left item"});x.rightItems.push({id:"right-"+j,label:"New right item"});x.pairs.push({leftId:"left-"+i,rightId:"right-"+j});onChange(true)}));
    x.rightItems.forEach((item,i)=>{const input=text(item.label);input.setAttribute("aria-label","Right item "+(i+1));input.addEventListener("input",()=>{item.label=input.value;onChange()});card.append(field("Right item "+(i+1),input))})
   }
   if(x.type==="sorting"){
    card.append(el("h4","Groups"));
    x.groups.forEach((group,i)=>{const input=text(group.label);input.setAttribute("aria-label","Group "+(i+1));input.addEventListener("input",()=>{group.label=input.value;onChange()});card.append(field("Group "+(i+1),input))});
    card.append(button("Add group",()=>{let i=1;while(x.groups.some(g=>g.id==="group-"+i))i++;x.groups.push({id:"group-"+i,label:"New group"});onChange(true)}),el("h4","Items to sort"));
    x.items.forEach((item,i)=>{
     const row=el("div");row.className="visual-item-row";
     const input=text(item.label);input.setAttribute("aria-label","Item "+(i+1));input.addEventListener("input",()=>{item.label=input.value;onChange()});
     const select=document.createElement("select");select.setAttribute("aria-label","Correct group for item "+(i+1));x.groups.forEach(g=>option(select,g.id,g.label));select.value=item.groupId;select.addEventListener("change",()=>{item.groupId=select.value;onChange()});
     row.append(field("Item "+(i+1),input),field("Correct group",select));
     if(x.items.length>1)row.append(button("Remove item",()=>{x.items.splice(i,1);onChange(true)}));
     card.append(row)
    });
    card.append(button("Add item",()=>{let i=1;while(x.items.some(v=>v.id==="item-"+i))i++;x.items.push({id:"item-"+i,label:"New item",groupId:x.groups[0].id});onChange(true)}))
   }
   card.append(el("h4","Hints and explanation"));
   x.hints.forEach((hint,i)=>{const input=area(hint,500);input.setAttribute("aria-label","Hint "+(i+1));input.addEventListener("input",()=>{x.hints[i]=input.value;onChange()});const row=el("div");row.className="visual-item-row";row.append(field("Hint "+(i+1),input));if(x.hints.length>1)row.append(button("Remove hint",()=>{x.hints.splice(i,1);onChange(true)}));card.append(row)});
   card.append(button("Add hint",()=>{if(x.hints.length<5){x.hints.push("Add an educator-reviewed hint.");onChange(true)}}));
   const explanation=area(x.answerExplanation);explanation.setAttribute("aria-label","Answer explanation");explanation.addEventListener("input",()=>{x.answerExplanation=explanation.value;onChange()});card.append(field("Answer explanation",explanation));
   const note=el("p","Draft only — educator review required. Structural validation does not verify Arabic accuracy or teaching quality.");note.className="hint";card.append(note,button("Remove exercise",()=>{exercises.splice(index,1);onChange(true)}));host.append(card)
  })
 }
 return Object.freeze({render});
});
