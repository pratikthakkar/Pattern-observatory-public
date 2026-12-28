"use strict";
/* Loop 20: competing risks, measurement error, spectrum bias. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 competing risks in Evidence */
var cf=[["cr20N","People at start",1000],["cr20Event","Events of interest (e.g. cancer death)",80],["cr20Compete","Competing events first (e.g. other-cause death)",220],["cr20Censor","Censored / lost before end",100]];
if(block("evidence","competing20","<h3>Competing-risk checker — the dead cannot die again</h3>"+
 '<p class="note">Crude cumulative incidence = events of interest / people at start. Treating competing events as ordinary censoring (1 minus Kaplan-Meier) inflates the risk, because it pretends those people could still have the event later. This simple end-of-follow-up version ignores timing; with event times use Aalen-Johansen / Fine-Gray.</p>'+
 fields(cf)+'<p><button class="btn gold" id="cr20Run" type="button">Check competing risk</button> <button class="btn ghost" id="cr20Export" type="button">Export competing-risk check</button></p><div id="cr20Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cr20Run").onclick=function(){
  var v=cf.map(function(f){return num("#"+f[0]);}),out=$("#cr20Out");
  if(!v.every(isFinite)||v[0]<=0||v.slice(1).some(function(x){return x<0;})||v[1]+v[2]+v[3]>v[0]){out.textContent="Enter a positive starting number and non-negative event, competing and censored counts that together do not exceed it.";lastC=null;return;}
  var crude=v[1]/v[0], naive=v[1]/(v[0]-v[2]-v[3]/2), over=naive-crude;
  var verdict=v[2]===0?"No competing events entered: crude and naive agree in spirit; censoring timing still matters.":
   "Competing events are "+(100*v[2]/v[0]).toFixed(1)+"% of the cohort: censoring them away overstates the event risk by about "+(100*over).toFixed(1)+" percentage points here. Report cumulative incidence, not 1-KM.";
  lastC={kind:"competing-risk-check",at:new Date().toISOString(),start:v[0],events:v[1],competing:v[2],censored:v[3],crudeCumulativeIncidence:crude,naiveOneMinusKMApprox:naive,overstatementPoints:100*over,verdict:verdict,caveat:"End-of-follow-up approximation; naive denominator removes competing events and half the censored. With individual times use Aalen-Johansen cumulative incidence; Fine-Gray models subdistribution hazard, cause-specific Cox models the hazard among survivors - they answer different questions."};
  out.textContent="Crude cumulative incidence "+(100*crude).toFixed(1)+"%. Naive 1-KM-style estimate about "+(100*naive).toFixed(1)+"%. "+verdict;
 };
 $("#cr20Export").onclick=function(){if(!lastC){$("#cr20Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-competing-risk-check.json",JSON.stringify(lastC,null,2));};
}
/* 2 measurement error in Paper */
var mf=[["me20Obs","Observed effect (e.g. log RR or slope)",0.30],["me20Rel","Exposure reliability 0-1 (repeat-measure correlation)",0.60],["me20N","Sample size (for context)",500]];
if(block("paper","measure20","<h3>Measurement-error checker — a blurry ruler shrinks the slope</h3>"+
 '<p class="note">Classical, non-differential measurement error in an exposure attenuates its effect toward zero by roughly the reliability ratio: corrected effect is about observed / reliability. Error in the outcome mostly costs precision; differential error (cases measured differently) can bias either way and no simple correction saves it.</p>'+
 fields(mf)+'<p><button class="btn gold" id="me20Run" type="button">Check attenuation</button> <button class="btn ghost" id="me20Export" type="button">Export measurement-error check</button></p><div id="me20Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#me20Run").onclick=function(){
  var v=mf.map(function(f){return num("#"+f[0]);}),out=$("#me20Out");
  if(!v.every(isFinite)||v[1]<=0||v[1]>1||v[2]<=0){out.textContent="Enter a finite observed effect, reliability above 0 and at most 1, and a positive sample size. Reliability 0 means the measure is noise.";lastM=null;return;}
  var corr=v[0]/v[1], shrink=100*(1-v[1]);
  var verdict=v[1]>=0.9?"Reliability is high: attenuation is under 10%, unlikely to explain a null or a headline.":
   "Reliability "+v[1].toFixed(2)+" shrinks a true effect by about "+shrink.toFixed(0)+"%: a null here may be a blurry ruler, not no effect. Demand a validation/repeat-measure substudy before believing either direction.";
  lastM={kind:"measurement-error-check",at:new Date().toISOString(),observedEffect:v[0],reliability:v[1],sampleSize:v[2],correctedEffectApprox:corr,attenuationPct:shrink,verdict:verdict,caveat:"Assumes classical non-differential error and a single exposure; correction inflates variance too, so intervals widen. Regression calibration / SIMEX need validation data. Differential error is not corrected by this ratio."};
  out.textContent="Corrected effect about "+corr.toFixed(3)+" vs observed "+v[0].toFixed(3)+" ("+shrink.toFixed(0)+"% attenuation). "+verdict;
 };
 $("#me20Export").onclick=function(){if(!lastM){$("#me20Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-measurement-error-check.json",JSON.stringify(lastM,null,2));};
}
/* 3 spectrum bias in Diagnostics */
var sf=[["sp20SeStudy","Sensitivity in study population %",95],["sp20SeReal","Sensitivity in milder/earlier real population %",70],["sp20Sp","Specificity %",98],["sp20Prev","Prevalence in target population %",1]];
if(block("diagnostics","spectrum20","<h3>Spectrum-bias checker — sickest patients flatter the test</h3>"+
 '<p class="note">Research only. Tests validated on advanced, obvious cases look more sensitive than they are in early, mild, real-world spectrum. Transport sensitivity to the target spectrum before quoting detection or PPV; specificity can shift too when controls are healthier than clinic patients.</p>'+
 fields(sf)+'<p><button class="btn gold" id="sp20Run" type="button">Check spectrum transport</button> <button class="btn ghost" id="sp20Export" type="button">Export spectrum-bias check</button></p><div id="sp20Out" aria-live="polite"></div>')){
 var lastS=null;
 function ppv(se,sp,pr){return se*pr/(se*pr+(1-sp)*(1-pr));}
 $("#sp20Run").onclick=function(){
  var v=sf.map(function(f){return num("#"+f[0])/100;}),out=$("#sp20Out");
  if(!v.every(isFinite)||v.some(function(x){return x<0||x>1;})||v[3]===0||v[3]===1){out.textContent="Enter percentages between 0 and 100, with prevalence strictly between 0 and 100. Prevalence 0 makes PPV undefined.";lastS=null;return;}
  var pStudy=ppv(v[0],v[2],v[3]),pReal=ppv(v[1],v[2],v[3]),missed=1000*v[3]*(v[0]-v[1]);
  var verdict=v[1]>=v[0]?"Target-spectrum sensitivity is not lower: no spectrum penalty on these inputs, but verify the spectrum really matches.":
   "Sensitivity falls "+(100*(v[0]-v[1])).toFixed(0)+" points in the real spectrum: about "+missed.toFixed(1)+" extra missed cases per 1,000 tested at this prevalence. Validate in the intended-use population, not the sickest.";
  lastS={kind:"spectrum-bias-check",at:new Date().toISOString(),sensitivityStudy:v[0],sensitivityTarget:v[1],specificity:v[2],prevalence:v[3],ppvStudySpectrum:pStudy,ppvTargetSpectrum:pReal,extraMissedPer1000:missed,verdict:verdict,caveat:"Research/education only, no patient advice. Holds specificity fixed; real spectrum shifts often move both sensitivity and specificity. Intended-use validation with consecutive, representative patients is the remedy."};
  out.textContent="PPV at study spectrum "+(100*pStudy).toFixed(1)+"% vs target spectrum "+(100*pReal).toFixed(1)+"%. "+verdict;
 };
 $("#sp20Export").onclick=function(){if(!lastS){$("#sp20Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-spectrum-bias-check.json",JSON.stringify(lastS,null,2));};
}
})();
