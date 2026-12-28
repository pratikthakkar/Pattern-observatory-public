"use strict";
/* Loop 15: absolute risk, non-inferiority, regression to the mean. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
/* 1 absolute risk in Evidence */
if(block("evidence","absoluteRisk15","<h3>Absolute-risk translator — relative risk hides the stakes</h3>"+
 '<p class="note">"Halves the risk" can mean 40% to 20% or 0.04% to 0.02%. Always translate: treated risk = baseline x RR, absolute difference in percentage points, and NNT/NNH. Baseline must match YOUR population and time horizon.</p>'+
 '<label for="ar15Base">Baseline risk % (control, this horizon)</label><input id="ar15Base" type="number" min="0.01" max="100" step="0.5" value="10">'+
 '<label for="ar15RR">Relative risk (treated / control)</label><input id="ar15RR" type="number" min="0.01" step="0.1" value="0.5">'+
 '<p><button class="btn gold" id="ar15Run" type="button">Translate to absolute</button> <button class="btn ghost" id="ar15Export" type="button">Export absolute-risk check</button></p><div id="ar15Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ar15Run").onclick=function(){
  var b=Number($("#ar15Base").value),rr=Number($("#ar15RR").value),out=$("#ar15Out");
  if(!(b>0&&b<=100)||!(rr>0)||b*rr>100){out.textContent="Enter baseline risk above 0 and at most 100%, and relative risk above 0, with baseline x RR not above 100%.";lastA=null;return;}
  var t=b*rr,diff=b-t,nnt=diff!==0?Math.ceil(100/Math.abs(diff)):null;
  var label=diff>0?"NNT "+nnt+" to prevent one event":diff<0?"NNH "+nnt+" for one extra event":"No absolute difference (RR=1)";
  lastA={kind:"absolute-risk-check",at:new Date().toISOString(),baselinePct:b,relativeRisk:rr,treatedPct:t,absoluteDifferencePp:diff,nntOrNnh:nnt,caveat:"Assumes RR transports to this baseline and horizon; harms, competing risks and adherence are separate ledgers. Quote absolute numbers per 1000 alongside any relative claim."};
  out.textContent="Baseline "+b.toFixed(1)+"% x RR "+rr+" -> treated "+t.toFixed(2)+"%. Absolute difference "+diff.toFixed(2)+" percentage points ("+Math.round(10*diff)+" per 1000). "+label+". Same RR at a 0.1% baseline would move only "+(0.1*Math.abs(1-rr)*10).toFixed(2)+" per 1000 — the baseline is the story.";
 };
 $("#ar15Export").onclick=function(){if(!lastA){$("#ar15Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-absolute-risk-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 non-inferiority in Experiment */
if(block("experiment","noninferiority15","<h3>Non-inferiority checker — not worse by more than the margin</h3>"+
 '<p class="note">Higher outcome = better. Non-inferiority is met only if the whole confidence interval sits above -margin. A non-significant superiority test proves nothing; the margin must be pre-specified and clinically justified, not chosen after seeing the CI.</p>'+
 '<label for="ni15Diff">Difference (new - control)</label><input id="ni15Diff" type="number" step="0.5" value="-1">'+
 '<label for="ni15Low">CI lower bound</label><input id="ni15Low" type="number" step="0.5" value="-3">'+
 '<label for="ni15High">CI upper bound</label><input id="ni15High" type="number" step="0.5" value="1">'+
 '<label for="ni15Margin">Pre-specified NI margin (positive)</label><input id="ni15Margin" type="number" min="0.01" step="0.5" value="5">'+
 '<p><button class="btn gold" id="ni15Run" type="button">Check non-inferiority</button> <button class="btn ghost" id="ni15Export" type="button">Export NI check</button></p><div id="ni15Out" aria-live="polite"></div>')){
 var lastN=null;
 $("#ni15Run").onclick=function(){
  var d=Number($("#ni15Diff").value),lo=Number($("#ni15Low").value),hi=Number($("#ni15High").value),m=Number($("#ni15Margin").value),out=$("#ni15Out");
  if(![d,lo,hi].every(isFinite)||!(m>0)||lo>hi||d<lo||d>hi){out.textContent="Enter a difference inside its CI (lower at most upper) and a positive pre-specified margin.";lastN=null;return;}
  var verdict=lo>0?"Superiority shown (CI above 0), so non-inferiority is also met.":
   lo>-m?"Non-inferiority met: CI lower bound "+lo+" is above -margin "+(-m)+", though superiority is not shown.":
   hi<-m?"Inferior: the whole CI is below -margin; the new option is worse by more than the margin.":
   "Inconclusive: CI crosses -margin, so non-inferiority is NOT met — widening the margin now would be goalpost-moving.";
  lastN={kind:"noninferiority-check",at:new Date().toISOString(),difference:d,ciLow:lo,ciHigh:hi,margin:m,noninferiorityMet:lo>-m,superiorityMet:lo>0,caveat:"Assay sensitivity and constancy must hold: the control must beat placebo in this setting, and per-protocol plus ITT analyses should agree. Margin justification belongs in the protocol, pre-data."};
  out.textContent="Difference "+d+" (CI "+lo+" to "+hi+"), margin "+m+": "+verdict;
 };
 $("#ni15Export").onclick=function(){if(!lastN){$("#ni15Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-noninferiority-check.json",JSON.stringify(lastN,null,2));};
}
/* 3 regression to the mean in Audit */
if(block("audit","regressionMean15","<h3>Regression to the mean — extreme first readings fall on their own</h3>"+
 '<p class="note">Select on an extreme noisy measurement and the repeat drifts toward the population mean with NO intervention: expected repeat = mean + reliability x (observed - mean). Before/after studies on selected extremes must beat this free improvement, ideally with a control arm.</p>'+
 '<label for="rt15Mean">Population mean</label><input id="rt15Mean" type="number" step="1" value="100">'+
 '<label for="rt15Obs">Observed extreme value</label><input id="rt15Obs" type="number" step="1" value="130">'+
 '<label for="rt15Rel">Measurement reliability (0 to 1)</label><input id="rt15Rel" type="number" min="0" max="1" step="0.05" value="0.6">'+
 '<p><button class="btn gold" id="rt15Run" type="button">Predict the repeat</button> <button class="btn ghost" id="rt15Export" type="button">Export regression check</button></p><div id="rt15Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rt15Run").onclick=function(){
  var mu=Number($("#rt15Mean").value),x=Number($("#rt15Obs").value),r=Number($("#rt15Rel").value),out=$("#rt15Out");
  if(!isFinite(mu)||!isFinite(x)||!(r>=0&&r<=1)){out.textContent="Enter finite mean and observed values, and reliability from 0 to 1.";lastR=null;return;}
  var exp=mu+r*(x-mu),free=x-exp;
  lastR={kind:"regression-to-mean-check",at:new Date().toISOString(),populationMean:mu,observed:x,reliability:r,expectedRepeat:exp,freeDrift:free,caveat:"Linear/normal approximation with stable population and reliability; true change, treatment and drift over time add on top. A control group selected the same extreme way is the clean separator."};
  out.textContent="Expected repeat with no intervention: "+exp.toFixed(1)+" (mean "+mu+" + "+r+" x "+(x-mu)+"). That is "+Math.abs(free).toFixed(1)+" units of free drift toward the mean — any claimed effect must exceed this, not just differ from the extreme baseline.";
 };
 $("#rt15Export").onclick=function(){if(!lastR){$("#rt15Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-regression-to-mean-check.json",JSON.stringify(lastR,null,2));};
}
})();
