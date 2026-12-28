"use strict";
/* Loop 24: interrupted time series, transportability, dose-response trend. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
/* 1 interrupted time series in Audit */
var itf=[["its24Start","Pre-intervention rate at start %",20],["its24PreEnd","Pre-intervention rate at last pre point %",17],["its24PreN","Pre-intervention periods (start to last pre)",3],["its24PostN","Periods from last pre point to post point",3],["its24Post","Observed post-intervention rate %",10]];
if(block("audit","its24","<h3>Interrupted-time-series checker — the trend was already moving</h3>"+
 '<p class="note">A before/after drop means little if the outcome was already falling. This extrapolates the pre-intervention slope to build the counterfactual, then compares observed against it. The counterfactual is an assumption wearing a number, so inspect the pre-trend, seasonality and any co-intervention at the same date.</p>'+
 fields(itf)+'<p><button class="btn gold" id="its24Run" type="button">Check interrupted time series</button> <button class="btn ghost" id="its24Export" type="button">Export ITS check</button></p><div id="its24Out" aria-live="polite"></div>')){
 var lastI=null;
 $("#its24Run").onclick=function(){
  var v=itf.map(function(f){return num("#"+f[0]);}),out=$("#its24Out");
  if(!v.every(isFinite)||v[0]<0||v[0]>100||v[1]<0||v[1]>100||v[4]<0||v[4]>100||v[2]<=0||v[3]<=0){out.textContent="Enter rates as percents 0-100 and period counts above 0.";lastI=null;return;}
  var slope=(v[1]-v[0])/v[2],counter=v[1]+slope*v[3],effect=v[4]-counter,naive=v[4]-v[1];
  var verdict=counter<0||counter>100?"COUNTERFACTUAL WARNING: extrapolating the pre-slope leaves the possible 0-100 range, so a linear trend cannot be the right model here. Use a bounded or segmented model on all points.":
   Math.abs(slope*v[3])>=Math.abs(effect)&&effect!==0?"Most of the naive before/after change was already baked into the pre-trend. Quote the trend-adjusted effect, not the raw drop, and test slope change as well as level change.":
   "Trend-adjusted effect exceeds the extrapolated drift. Still check seasonality, autocorrelation, coding changes and co-interventions starting the same period before calling it causal.";
  lastI={kind:"interrupted-time-series-check",at:new Date().toISOString(),preSlopePointsPerPeriod:slope,counterfactualPercent:counter,observedPostPercent:v[4],trendAdjustedEffectPoints:effect,naiveBeforeAfterPoints:naive,verdict:verdict,caveat:"Two pre points cannot show seasonality, curvature or autocorrelation. Fit segmented regression on every time point, model autocorrelation, pre-specify lag/ramp, and use a control series where one exists. A simultaneous co-intervention is indistinguishable from the intervention in a single series."};
  out.textContent="Pre-slope "+slope.toFixed(2)+" points/period; counterfactual "+counter.toFixed(1)+"%, observed "+v[4].toFixed(1)+"%, trend-adjusted effect "+effect.toFixed(1)+" points (naive before/after "+naive.toFixed(1)+"). "+verdict;
 };
 $("#its24Export").onclick=function(){if(!lastI){$("#its24Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-interrupted-time-series-check.json",JSON.stringify(lastI,null,2));};
}
/* 2 transportability reweighting in Experiment */
if(block("experiment","transport24","<h3>Transportability checker — trial patients are not your patients</h3>"+
 '<p class="note">One line per stratum: name, effect in that stratum, percent of trial, percent of target population. Reweighting the same stratum effects to the target mix shows how far the headline trial average travels. It cannot fix strata the trial never enrolled.</p>'+
 '<label for="tr24Lines">Strata (name,effect,trial %,target % per line)</label><textarea id="tr24Lines" rows="3">young,-2,70,40\nold,-6,30,60</textarea>'+
 '<p><button class="btn gold" id="tr24Run" type="button">Check transportability</button> <button class="btn ghost" id="tr24Export" type="button">Export transport check</button></p><div id="tr24Out" aria-live="polite"></div>')){
 var lastT=null;
 $("#tr24Run").onclick=function(){
  var out=$("#tr24Out"),rows=[];
  var lines=$("#tr24Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(s){return s.trim();});
   if(p.length!==4||!p[0]||p.slice(1).some(function(x){return !isFinite(Number(x));})||Number(p[2])<0||Number(p[3])<0){out.textContent="Each line needs name,effect,trial %,target % with percents at least 0.";lastT=null;return;}
   rows.push({name:p[0],effect:Number(p[1]),trial:Number(p[2]),target:Number(p[3])});}
  var sumTrial=rows.reduce(function(a,r){return a+r.trial;},0),sumTarget=rows.reduce(function(a,r){return a+r.target;},0);
  if(!rows.length||sumTrial<=0||sumTarget<=0){out.textContent="Each line needs name,effect,trial %,target % with percents at least 0.";lastT=null;return;}
  var trialAvg=rows.reduce(function(a,r){return a+r.effect*r.trial;},0)/sumTrial;
  var targetAvg=rows.reduce(function(a,r){return a+r.effect*r.target;},0)/sumTarget;
  var missing=rows.filter(function(r){return r.trial===0&&r.target>0;});
  var verdict=missing.length?"TRANSPORT WARNING: target includes strata absent from the trial ("+missing.map(function(r){return r.name;}).join(", ")+"). Their effects are assumed, not measured; no reweighting repairs missing support.":
   Math.abs(targetAvg-trialAvg)>=Math.abs(trialAvg)*0.25&&trialAvg!==0?"The transported average shifts materially from the trial headline. Report the target-weighted estimate with its stratum table, and check effect modifiers you did not stratify on.":
   "Target reweighting barely moves the average for these strata. Unmeasured modifiers, adherence, co-care and setting can still block transport.";
  lastT={kind:"transportability-check",at:new Date().toISOString(),strata:rows,trialWeightedEffect:trialAvg,targetWeightedEffect:targetAvg,shift:targetAvg-trialAvg,missingSupport:missing.map(function(r){return r.name;}),verdict:verdict,caveat:"Reweighting assumes stratum effects themselves transport: same intervention version, adherence, background care and outcome measurement. Check positivity for every target stratum, use individual-level transport estimators with uncertainty, and validate in the target setting where possible."};
  out.innerHTML="Trial-weighted effect "+trialAvg.toFixed(2)+"; target-weighted effect "+targetAvg.toFixed(2)+" (shift "+(targetAvg-trialAvg).toFixed(2)+"). "+esc(verdict);
 };
 $("#tr24Export").onclick=function(){if(!lastT){$("#tr24Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-transportability-check.json",JSON.stringify(lastT,null,2));};
}
/* 3 dose-response trend in Paper */
if(block("paper","dose24","<h3>Dose-response checker — more exposure should move the needle in order</h3>"+
 '<p class="note">One line per dose level: dose, events, total. A monotone trend across ordered doses supports causality more than one exposed/unexposed split, but confounding that also rises with dose can draw the same staircase.</p>'+
 '<label for="dr24Lines">Dose levels (dose,events,total per line)</label><textarea id="dr24Lines" rows="4">0,10,100\n1,8,100\n2,6,100\n3,4,100</textarea>'+
 '<p><button class="btn gold" id="dr24Run" type="button">Check dose-response</button> <button class="btn ghost" id="dr24Export" type="button">Export dose check</button></p><div id="dr24Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#dr24Run").onclick=function(){
  var out=$("#dr24Out"),rows=[];
  var lines=$("#dr24Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(s){return Number(s.trim());});
   if(p.length!==3||!p.every(isFinite)||p[2]<=0||p[1]<0||p[1]>p[2]){out.textContent="Each line needs dose,events,total with 0 <= events <= total, and at least 3 dose levels.";lastD=null;return;}
   rows.push({dose:p[0],rate:100*p[1]/p[2]});}
  if(rows.length<3){out.textContent="Each line needs dose,events,total with 0 <= events <= total, and at least 3 dose levels.";lastD=null;return;}
  rows.sort(function(a,b){return a.dose-b.dose;});
  if(rows.some(function(r,i){return i>0&&r.dose===rows[i-1].dose;})){out.textContent="Dose levels must be distinct; combine duplicate doses first.";lastD=null;return;}
  var n=rows.length,mx=rows.reduce(function(a,r){return a+r.dose;},0)/n,my=rows.reduce(function(a,r){return a+r.rate;},0)/n;
  var slope=rows.reduce(function(a,r){return a+(r.dose-mx)*(r.rate-my);},0)/rows.reduce(function(a,r){return a+(r.dose-mx)*(r.dose-mx);},0);
  var monoDown=rows.every(function(r,i){return i===0||r.rate<=rows[i-1].rate;});
  var monoUp=rows.every(function(r,i){return i===0||r.rate>=rows[i-1].rate;});
  var verdict=(monoDown||monoUp)?"Monotone across every dose step, consistent with a dose-response gradient. Still ask what else rises with dose: severity, adherence, surveillance and healthy-user selection can all staircase.":
   "NON-MONOTONE: the staircase breaks. A threshold, saturation, competing harm at high dose, or confounding/measurement error may explain it; do not summarise with a single linear trend alone.";
  lastD={kind:"dose-response-check",at:new Date().toISOString(),levels:rows,slopePointsPerDoseUnit:slope,monotone:monoDown||monoUp,verdict:verdict,caveat:"Unweighted slope across level rates is a screen, not a trend test. Use Cochran-Armitage or regression on individual data with dose modelled flexibly (splines/categories), adjust confounders that track dose, and check exposure measurement error, which flattens gradients."};
  out.textContent="Rates "+rows.map(function(r){return r.rate.toFixed(1)+"%";}).join(" -> ")+"; slope "+slope.toFixed(2)+" points per dose unit. "+verdict;
 };
 $("#dr24Export").onclick=function(){if(!lastD){$("#dr24Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-dose-response-check.json",JSON.stringify(lastD,null,2));};
}
})();
