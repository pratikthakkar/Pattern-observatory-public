"use strict";
/* Loop 50: ER Allred score, relative dose intensity, bone-density reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 ER Allred checker in Evidence */
var a50f=[["all50Prop","Proportion score 0-5",4],["all50Int","Intensity score 0-3",2]];
if(block("evidence","all50","<h3>ER Allred checker — how many cells wear the badge, and how brightly</h3>"+
 '<p class="note">Teaching simplification: Allred score adds proportion of stained tumour cells (0-5) and staining intensity (0-3). A total alone hides whether few bright cells or many faint cells produced it — report both parts.</p>'+
 fields(a50f)+'<p><button class="btn gold" id="all50Run" type="button">Check Allred score</button> <button class="btn ghost" id="all50Export" type="button">Export Allred check</button></p><div id="all50Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#all50Run").onclick=function(){
  var prop=num("#all50Prop"),inten=num("#all50Int"),out=$("#all50Out");
  if(![prop,inten].every(isFinite)||prop<0||prop>5||inten<0||inten>3||prop%1!==0||inten%1!==0){out.textContent="Enter whole-number proportion score between 0 and 5 and intensity score between 0 and 3.";lastA=null;return;}
  var total=prop+inten;
  var verdict=(prop===0&&inten>0)?"INCONSISTENT SCORE WARNING: intensity above 0 with no stained cells cannot both be true — recount the slide before trusting any total.":(total>=3?"POSITIVE SIGNAL: Allred total at or above 3 in this simplified model, so oestrogen-receptor badges are present — still confirm percentage, intensity, controls and current guideline cutoffs before any label.":"No positive signal in this simplified model — sampling, fixation and a focal positive clone can still hide receptor badges, so a low score is not proof of absence.");
  lastA={kind:"er-allred-check",at:new Date().toISOString(),proportionScore:prop,intensityScore:inten,allredTotal:total,verdict:verdict,caveat:"Teaching simplification only, not a clinical ER classification. Real reporting uses percentage stained, intensity, controls, heterogeneity and current guideline thresholds. Research audit only, no treatment advice."};
  out.textContent="Allred total "+total.toFixed(0)+" of 8 (proportion "+prop.toFixed(0)+" + intensity "+inten.toFixed(0)+"). "+verdict;
 };
 $("#all50Export").onclick=function(){if(!lastA){$("#all50Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-er-allred-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Relative dose intensity checker in Experiment */
var d50f=[["rdi50Planned","Planned total dose units",600],["rdi50Delivered","Delivered total dose units",450],["rdi50Weeks","Planned weeks",12],["rdi50Actual","Actual weeks",15]];
if(block("experiment","rdi50","<h3>Relative dose intensity checker — dose promised is not dose delivered</h3>"+
 '<p class="note">Research model: relative dose intensity combines delivered/planned dose with planned/actual time. Reductions and delays quietly shrink the packet pressure a rogue family actually feels.</p>'+
 fields(d50f)+'<p><button class="btn gold" id="rdi50Run" type="button">Check dose intensity</button> <button class="btn ghost" id="rdi50Export" type="button">Export dose-intensity check</button></p><div id="rdi50Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#rdi50Run").onclick=function(){
  var planned=num("#rdi50Planned"),delivered=num("#rdi50Delivered"),weeks=num("#rdi50Weeks"),actual=num("#rdi50Actual"),out=$("#rdi50Out");
  if(![planned,delivered,weeks,actual].every(isFinite)||planned<=0||delivered<0||weeks<=0||actual<=0){out.textContent="Enter planned dose and planned/actual weeks above 0, and delivered dose at or above 0.";lastD=null;return;}
  var doseRatio=delivered/planned,timeRatio=weeks/actual,rdi=doseRatio*timeRatio*100;
  var verdict=rdi<85?"DOSE-INTENSITY WARNING: delivered pressure falls below 85% of planned in this model, so outcome claims must state reductions and delays, not only the protocol name.":"Dose intensity holds at or above 85% of planned in this model — toxicity, organ exposure and per-cycle peaks can still differ from the average.";
  lastD={kind:"relative-dose-intensity-check",at:new Date().toISOString(),plannedDose:planned,deliveredDose:delivered,plannedWeeks:weeks,actualWeeks:actual,doseRatioPercent:doseRatio*100,timeRatioPercent:timeRatio*100,relativeDoseIntensityPercent:rdi,verdict:verdict,caveat:"Synthetic average-intensity model. Real interpretation needs regimen, cycle-level doses, delays, toxicity and patient factors. Research model only, no treatment advice."};
  out.textContent="Relative dose intensity "+rdi.toFixed(1)+"% (dose "+(doseRatio*100).toFixed(1)+"%, time "+(timeRatio*100).toFixed(1)+"%). "+verdict;
 };
 $("#rdi50Export").onclick=function(){if(!lastD){$("#rdi50Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-relative-dose-intensity-check.json",JSON.stringify(lastD,null,2));};
}
/* 3 Bone-density reserve checker in Ageing */
var b50f=[["bone50Now","Current T-score",-1],["bone50Floor","Osteoporosis threshold T-score",-2.5],["bone50Loss","Yearly T-score loss",0.05]];
if(block("ageing","bone50","<h3>Bone-density reserve checker — the skeleton spends its savings slowly</h3>"+
 '<p class="note">Teaching model, no dataset claimed: distance from current T-score to the osteoporosis threshold, divided by yearly loss, gives years of bone reserve. Quiet loss looks harmless until fracture risk jumps.</p>'+
 fields(b50f)+'<p><button class="btn gold" id="bone50Run" type="button">Check bone reserve</button> <button class="btn ghost" id="bone50Export" type="button">Export bone check</button></p><div id="bone50Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bone50Run").onclick=function(){
  var now=num("#bone50Now"),floor=num("#bone50Floor"),loss=num("#bone50Loss"),out=$("#bone50Out");
  if(![now,floor,loss].every(isFinite)||floor>=now||loss<=0){out.textContent="Enter current T-score above the threshold and yearly loss above 0.";lastB=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=30.000001?"RESERVE WARNING: at this loss rate the threshold arrives within about three decades in this model, so protecting loading, protein, vitamin D and fall risk buys skeletal years — trajectory matters more than one scan.":"Reserve lasts many decades at this loss rate in this model — illness, steroids or inactivity can still cut density sharply, so remeasure rather than assume.";
  lastB={kind:"bone-density-reserve-check",at:new Date().toISOString(),currentTScore:now,thresholdTScore:floor,yearlyLoss:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-loss model, no ageing dataset claimed. Real fracture risk needs DXA site, FRAX-type factors, falls and nonlinear change. Research model only, no medical advice."};
  out.textContent="Reserve "+(now-floor).toFixed(2)+" T-score units, about "+years.toFixed(1)+" years to threshold at this loss rate. "+verdict;
 };
 $("#bone50Export").onclick=function(){if(!lastB){$("#bone50Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bone-density-reserve-check.json",JSON.stringify(lastB,null,2));};
}
})();
