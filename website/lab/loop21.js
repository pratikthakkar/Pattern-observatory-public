"use strict";
/* Loop 21: attrition bounds, surrogate trap, batch confounding. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 attrition bounds in Evidence */
var af=[["at21N","People enrolled",200],["at21Comp","Completers analysed",160],["at21Succ","Successes among completers",96],["at21Target","Claim threshold success %",55]];
if(block("evidence","attrition21","<h3>Attrition-bounds checker — the missing can flip the claim</h3>"+
 '<p class="note">Completers-only rates assume dropouts resemble completers. Worst/best (Manski) bounds assume every dropout failed, then every dropout succeeded. If the claim threshold sits inside those bounds, the data alone do not settle it — the missingness assumption does.</p>'+
 fields(af)+'<p><button class="btn gold" id="at21Run" type="button">Check attrition bounds</button> <button class="btn ghost" id="at21Export" type="button">Export attrition-bounds check</button></p><div id="at21Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#at21Run").onclick=function(){
  var v=af.map(function(f){return num("#"+f[0]);}),out=$("#at21Out");
  if(!v.every(isFinite)||v[0]<=0||v[1]<=0||v[1]>v[0]||v[2]<0||v[2]>v[1]||v[3]<0||v[3]>100){out.textContent="Enter enrolled above 0, completers between 1 and enrolled, successes at most completers, and a threshold percent 0-100.";lastA=null;return;}
  var drop=v[0]-v[1],comp=v[2]/v[1],lo=v[2]/v[0],hi=(v[2]+drop)/v[0],target=v[3]/100;
  var need=drop>0?(target*v[0]-v[2])/drop:null;
  var verdict=drop===0?"No attrition entered: bounds collapse to the observed rate.":
   target<=lo?"Even if every dropout failed, the rate stays at or above the threshold: attrition cannot flip this claim.":
   target>hi?"Even if every dropout succeeded, the rate stays below the threshold: attrition cannot rescue this claim.":
   "Threshold sits inside the bounds: claim holds only if at least "+(100*need).toFixed(1)+"% of dropouts succeeded. Report bounds and reasons for dropout, not completers alone.";
  lastA={kind:"attrition-bounds-check",at:new Date().toISOString(),enrolled:v[0],completers:v[1],successes:v[2],dropouts:drop,completerRate:comp,worstBound:lo,bestBound:hi,threshold:target,dropoutSuccessRateNeeded:need,verdict:verdict,caveat:"Bounds are assumption-free but wide; narrower claims need a stated missingness mechanism (MCAR/MAR/MNAR), inverse-probability weighting or sensitivity analysis. Differential attrition between arms needs arm-specific bounds."};
  out.textContent="Completers "+(100*comp).toFixed(1)+"%. Assumption-free bounds "+(100*lo).toFixed(1)+"% to "+(100*hi).toFixed(1)+"% with "+drop+" dropouts. "+verdict;
 };
 $("#at21Export").onclick=function(){if(!lastA){$("#at21Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-attrition-bounds-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 surrogate trap in Paper */
var sf=[["su21Surr","Surrogate improvement % (e.g. biomarker)",30],["su21Clin","Clinical outcome improvement % (e.g. survival)",3],["su21R2","Trial-level R-squared surrogate vs clinical (0-1)",0.45],["su21Disc","Trials where surrogate and clinical disagreed %",25]];
if(block("paper","surrogate21","<h3>Surrogate-endpoint checker — moving the marker is not saving the patient</h3>"+
 '<p class="note">A surrogate earns trust at trial level: across trials, does the treatment effect on the marker predict the effect on the outcome patients feel? Patient-level correlation is not enough, and a treatment can move the marker through a pathway that bypasses — or harms — the outcome.</p>'+
 fields(sf)+'<p><button class="btn gold" id="su21Run" type="button">Check surrogate trust</button> <button class="btn ghost" id="su21Export" type="button">Export surrogate-endpoint check</button></p><div id="su21Out" aria-live="polite"></div>')){
 var lastS=null;
 $("#su21Run").onclick=function(){
  var v=sf.map(function(f){return num("#"+f[0]);}),out=$("#su21Out");
  if(!v.every(isFinite)||v[0]===0||v[2]<0||v[2]>1||v[3]<0||v[3]>100){out.textContent="Enter a non-zero surrogate effect, trial-level R-squared 0-1, and discordant trials 0-100%. Zero surrogate movement validates nothing.";lastS=null;return;}
  var ratio=v[1]/v[0],signFlip=(v[0]>0)!==(v[1]>0)&&v[1]!==0;
  var verdict=signFlip?"SURROGATE PARADOX on these inputs: marker and clinical outcome move in opposite directions. The marker must not headline this claim.":
   v[2]>=0.8&&v[3]<=10?"Trial-level prediction looks strong on these inputs; still demand the prediction interval for a new trial, not R-squared alone.":
   "Weak trial-level link (R-squared "+v[2].toFixed(2)+", "+v[3].toFixed(0)+"% discordant trials): clinical benefit is only "+ratio.toFixed(2)+"x the surrogate movement. Treat the marker as a hypothesis, not an outcome.";
  lastS={kind:"surrogate-endpoint-check",at:new Date().toISOString(),surrogateImprovementPct:v[0],clinicalImprovementPct:v[1],trialLevelRSquared:v[2],discordantTrialsPct:v[3],clinicalToSurrogateRatio:ratio,signDiscordant:signFlip,verdict:verdict,caveat:"Prentice criteria and trial-level meta-analytic validation (Buyse) are the standard; proportion mediated in one trial is fragile. Surrogates validated for one drug class may fail for another mechanism."};
  out.textContent="Clinical/surrogate ratio "+ratio.toFixed(2)+". "+verdict;
 };
 $("#su21Export").onclick=function(){if(!lastS){$("#su21Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-surrogate-endpoint-check.json",JSON.stringify(lastS,null,2));};
}
/* 3 batch confounding in Experiment */
var bf=[["ba21Case","Cases processed in Batch A %",80],["ba21Ctrl","Controls processed in Batch A %",20],["ba21Shift","Batch A vs B shift (SD units)",0.5],["ba21Obs","Observed case-control effect (SD units)",0.4]];
if(block("experiment","batch21","<h3>Batch-effect checker — the run order can invent the signal</h3>"+
 '<p class="note">If cases and controls are processed in different batches, days, sites or reagent lots, the batch shift leaks into the effect: bias is about (case batch share minus control batch share) x batch shift. Randomise and balance processing order; never batch by outcome.</p>'+
 fields(bf)+'<p><button class="btn gold" id="ba21Run" type="button">Check batch confounding</button> <button class="btn ghost" id="ba21Export" type="button">Export batch-effect check</button></p><div id="ba21Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ba21Run").onclick=function(){
  var v=bf.map(function(f){return num("#"+f[0]);}),out=$("#ba21Out");
  if(!v.every(isFinite)||v[0]<0||v[0]>100||v[1]<0||v[1]>100){out.textContent="Enter batch shares as percents 0-100 and finite shift/effect in SD units.";lastB=null;return;}
  var diff=(v[0]-v[1])/100,bias=diff*v[2],adj=v[3]-bias,share=v[3]!==0?100*bias/v[3]:null;
  var verdict=Math.abs(diff)>=0.999?"COMPLETE CONFOUNDING: batch and outcome are the same variable here; no adjustment can separate them. Re-run balanced.":
   Math.abs(bias)>=Math.abs(v[3])&&v[3]!==0?"Batch bias alone can explain the whole observed effect. Do not publish the signal until processing is balanced or batch is modelled with overlap.":
   "Batch bias about "+bias.toFixed(2)+" SD leaves an adjusted effect near "+adj.toFixed(2)+" SD. Balance batches by design; adjustment is the backup, not the plan.";
  lastB={kind:"batch-effect-check",at:new Date().toISOString(),caseBatchAPct:v[0],controlBatchAPct:v[1],batchShiftSD:v[2],observedEffectSD:v[3],biasSD:bias,adjustedEffectSD:adj,biasShareOfObservedPct:share,verdict:verdict,caveat:"Linear two-batch approximation. Real batch effects can interact with biology; ComBat-style correction needs balanced design and can erase real signal when confounded. Prevention by randomisation/blocking beats correction."};
  out.textContent="Batch bias about "+bias.toFixed(2)+" SD"+(share===null?"":" ("+share.toFixed(0)+"% of observed)")+"; adjusted effect about "+adj.toFixed(2)+" SD. "+verdict;
 };
 $("#ba21Export").onclick=function(){if(!lastB){$("#ba21Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-batch-effect-check.json",JSON.stringify(lastB,null,2));};
}
})();
