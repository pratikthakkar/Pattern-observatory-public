"use strict";
/* Loop 9: claim-drift detector, hypothesis pre-mortem, weekly question pack.
   Local only, transparent rules, no contact/publish/payment. */
(function(){
var store=(window.PO&&PO.store)||{get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function $(s){return document.querySelector(s);}
function dl(name,text,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function nums(s){return (String(s).match(/\d+(?:\.\d+)?%?/g)||[]);}
function words(s,list){var low=" "+String(s).toLowerCase()+" ";return list.filter(function(w){return low.indexOf(w)>-1;});}
/* 1 claim drift in Paper */
var ph=document.getElementById("paper");
if(ph&&!document.getElementById("claimDrift")){
 var d=document.createElement("div");d.id="claimDrift";d.className="expand-block";ph.appendChild(d);
 d.innerHTML="<h3>Claim-drift detector — did the claim quietly change?</h3>"+
 '<p class="note">Paste the original claim and the later version (abstract → press release, protocol → paper). Transparent word/number checks flag strengthening, weakening, number changes and population/outcome words. A flag is a question, not an accusation.</p>'+
 '<label for="driftOld">Original claim</label><textarea id="driftOld" rows="3" placeholder="e.g. In 40 mice, treatment may reduce tumour growth by 20%."></textarea>'+
 '<label for="driftNew">Later claim</label><textarea id="driftNew" rows="3" placeholder="e.g. Treatment cures cancer, reducing tumours by 80% in patients."></textarea>'+
 '<p><button class="btn gold" id="driftRun" type="button">Compare claims</button> <button class="btn ghost" id="driftExport" type="button">Export drift report</button></p><div id="driftOut" aria-live="polite"></div>';
 var last=null;
 $("#driftRun").onclick=function(){
  var a=$("#driftOld").value.trim(),b=$("#driftNew").value.trim(),out=$("#driftOut");
  if(!a||!b){out.textContent="Paste both versions first — drift needs two claims.";last=null;return;}
  var strong=["cure","cures","proves","proven","breakthrough","revolutionary","eliminates","guaranteed","all patients","every patient"];
  var hedge=["may","might","could","suggests","preliminary","in mice","in cells","associated"];
  var popA=words(a,["mice","mouse","cells","patients","humans","adults","children"]),popB=words(b,["mice","mouse","cells","patients","humans","adults","children"]);
  var flags=[];
  var sNew=words(b,strong).filter(function(w){return words(a,strong).indexOf(w)<0;});
  if(sNew.length)flags.push("Strengthened language added: "+sNew.join(", "));
  var hLost=words(a,hedge).filter(function(w){return words(b,hedge).indexOf(w)<0;});
  if(hLost.length)flags.push("Hedges removed: "+hLost.join(", "));
  if(nums(a).join(",")!==nums(b).join(","))flags.push("Numbers changed: "+(nums(a).join(", ")||"none")+" → "+(nums(b).join(", ")||"none"));
  if(popA.join(",")!==popB.join(","))flags.push("Population words changed: "+(popA.join(", ")||"none")+" → "+(popB.join(", ")||"none"));
  if(/survival|mortality|death/.test(b.toLowerCase())&&!/survival|mortality|death/.test(a.toLowerCase()))flags.push("Hard outcome (survival/mortality) appears only in later claim — check it was measured.");
  last={kind:"claim-drift-report",at:new Date().toISOString(),original:a,later:b,flags:flags,note:"Rule-based flags, not proof of misconduct. Check source, population, endpoint and denominators."};
  out.textContent=flags.length?("Drift flags ("+flags.length+"): "+flags.join(" · ")+". Ask: same population, endpoint, denominator and uncertainty?"):"No drift flags from these rules. Still check population, endpoint and denominators manually.";
 };
 $("#driftExport").onclick=function(){if(!last){$("#driftOut").textContent="Run the comparison first, then export.";return;}dl("pattern-observatory-claim-drift.json",JSON.stringify(last,null,2));};
}
/* 2 pre-mortem in Experiment */
var eh=document.getElementById("experiment");
if(eh&&!document.getElementById("preMortem")){
 var e=document.createElement("div");e.id="preMortem";e.className="expand-block";eh.appendChild(e);
 var causes=[["contrast","Signal is not rogue-only (normal cells share it)"],["delivery","Audit question never reaches hidden/core cells"],["escape","Subclone lacks signal / third bridge opens"],["assay","Assay measures prediction, not displayed biology"],["stats","Underpowered, multiplicity, or surrogate endpoint"],["safety","Good tissue harmed at effective dose"]];
 e.innerHTML="<h3>Hypothesis pre-mortem — assume it failed. Why?</h3>"+
 '<p class="note">Tick every plausible failure cause before spending. Each tick becomes a killing test to run first. Local only.</p>'+
 '<label for="pmHyp">Hypothesis</label><textarea id="pmHyp" rows="2" placeholder="e.g. MTAP-deleted rogue cells die when salvage bridge closes; good cells survive."></textarea>'+
 causes.map(function(c){return '<label class="check"><input type="checkbox" data-pm="'+c[0]+'"> '+c[1]+"</label>";}).join("")+
 '<p><button class="btn gold" id="pmRun" type="button">Build killing-test plan</button> <button class="btn ghost" id="pmExport" type="button">Export pre-mortem</button></p><div id="pmOut" aria-live="polite"></div>';
 var tests={contrast:"Paired tumour/normal + isogenic restore control; kill if normal cells respond equally.",
  delivery:"Measure concentration/coverage in core + hidden sites; kill if rim-only.",
  escape:"Mix signal-positive + signal-negative cells; kill if negative fraction regrows.",
  assay:"Measure displayed molecule directly, not model score; kill if display absent.",
  stats:"Pre-register n, endpoint, multiplicity; kill if effect vanishes under correction.",
  safety:"Dose good tissue at effective exposure; kill if therapeutic window absent."};
 var lastPm=null;
 $("#pmRun").onclick=function(){
  var hyp=$("#pmHyp").value.trim(),out=$("#pmOut");
  var picked=[];e.querySelectorAll("[data-pm]").forEach(function(c){if(c.checked)picked.push(c.getAttribute("data-pm"));});
  if(!hyp){out.textContent="Write the hypothesis first — a pre-mortem needs a claim to kill.";lastPm=null;return;}
  if(!picked.length){out.textContent="Tick at least one failure cause. If none seem plausible, that is the first red flag.";lastPm=null;return;}
  lastPm={kind:"hypothesis-pre-mortem",at:new Date().toISOString(),hypothesis:hyp,causes:picked,killingTests:picked.map(function(k){return tests[k];})};
  var hist=store.get("po_premortems",[]);if(!Array.isArray(hist))hist=[];hist.push(lastPm);store.set("po_premortems",hist);
  out.textContent="Killing-test plan ("+picked.length+"): "+picked.map(function(k){return tests[k];}).join(" ")+" Saved locally ("+hist.length+" pre-mortems). Run cheapest killing test first.";
 };
 $("#pmExport").onclick=function(){if(!lastPm){$("#pmOut").textContent="Build the plan first, then export.";return;}dl("pattern-observatory-premortem.json",JSON.stringify(lastPm,null,2));};
}
/* 3 weekly question pack in Course */
var ch=document.getElementById("course");
if(ch&&!document.getElementById("weeklyPack")){
 var w=document.createElement("div");w.id="weeklyPack";w.className="expand-block";ch.appendChild(w);
 function gaps(){
  var missed=0,tried=0;["po_bench","po_arena2","po_arena3","po_arena4","po_arena5"].forEach(function(k){var m=store.get(k,{});if(m&&typeof m==="object")Object.keys(m).forEach(function(id){if(m[id]===0||m[id]===1){tried++;if(m[id]===0)missed++;}});});
  var done=store.get("po-course-progress",{});var lessons=(done&&typeof done==="object")?Object.keys(done).filter(function(k){return done[k];}).length:0;
  var led=store.get("po_ledger",[]);var pred=store.get("po_predictions",[]);
  return {missed:missed,tried:tried,lessons:lessons,ledger:Array.isArray(led)?led.length:0,predictions:Array.isArray(pred)?pred.length:0};
 }
 function pack(){
  var g=gaps();var qs=[];
  qs.push(g.missed?"You missed "+g.missed+" traps: which trap type fooled you most — contrast, delivery, escape, or statistics? What paired measurement would settle it?":"Try 10 Arena traps, then ask: which signal looked clean but lacked a normal-cell contrast?");
  qs.push(g.lessons<25?"Lesson progress "+g.lessons+"/25: from your next lesson, what audit signal could reveal hidden rogue cells without harming good tissue?":"All 25 lessons done: design one audit signal + delivery route + falsification test for a hidden-cell family.");
  qs.push(g.predictions?"Resolve one open prediction: did data support, weaken, or kill it — and what correction goes in the ledger?":"Register one prediction before looking at data: outcome, date, and what result would kill it.");
  qs.push("Ageing: if a clock moves but function does not, what measurement would prove platform repair rather than a moved dial?");
  return {g:g,qs:qs};
 }
 function renderW(){var p=pack();
  w.innerHTML="<h3>Weekly question pack — from your local gaps</h3>"+
  '<p class="note">Async community fuel, generated locally from missed traps, lesson progress and predictions. Nothing is posted or sent — copy/export and share only if you choose.</p><ol>'+
  p.qs.map(function(q){return "<li>"+q+"</li>";}).join("")+"</ol>"+
  '<p><button class="btn gold" id="weeklyExport" type="button">Export question pack</button> <button class="btn ghost" id="weeklyRefresh" type="button">Refresh from my progress</button></p><p class="note" id="weeklyMsg" aria-live="polite"></p>';
  $("#weeklyRefresh").onclick=renderW;
  $("#weeklyExport").onclick=function(){var p2=pack();dl("pattern-observatory-weekly-questions.json",JSON.stringify({kind:"weekly-question-pack",exportedAt:new Date().toISOString(),gaps:p2.g,questions:p2.qs,note:"Local generation; no post/contact made."},null,2));$("#weeklyMsg").textContent="Question pack exported. Nothing was posted or sent.";};
 }
 renderW();
}
window.__PO_LOOP9={claimDrift:true,preMortem:true,weeklyPack:true,totalTraps:100};
})();
