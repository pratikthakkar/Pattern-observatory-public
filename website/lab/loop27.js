"use strict";
/* Loop 27: reviewer kappa, Bland-Altman agreement, limit of detection. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Cohen kappa in Expert */
var k27f=[["kap27A","Both reviewers: yes / flag",40],["kap27B","Reviewer 1 yes, reviewer 2 no",10],["kap27C","Reviewer 1 no, reviewer 2 yes",5],["kap27D","Both reviewers: no / clear",45]];
if(block("expert","kappa27","<h3>Reviewer-agreement checker — agreement beyond luck</h3>"+
 '<p class="note">Two reviewers agreeing 85% sounds strong, but some agreement happens by chance when most cases are easy. Cohen kappa removes the chance part, so reviewer calibration cannot hide behind easy cases.</p>'+
 fields(k27f)+'<p><button class="btn gold" id="kap27Run" type="button">Check agreement</button> <button class="btn ghost" id="kap27Export" type="button">Export agreement check</button></p><div id="kap27Out" aria-live="polite"></div>')){
 var lastK=null;
 $("#kap27Run").onclick=function(){
  var a=num("#kap27A"),b=num("#kap27B"),c=num("#kap27C"),d=num("#kap27D"),out=$("#kap27Out"),n=a+b+c+d;
  if(![a,b,c,d].every(isFinite)||[a,b,c,d].some(function(x){return x<0;})||n<=0){out.textContent="Enter non-negative counts with at least one case.";lastK=null;return;}
  var po=(a+d)/n,pe=((a+b)*(a+c)+(c+d)*(b+d))/(n*n);
  if(pe>=1){out.textContent="Kappa undefined: every case falls in one category, so chance agreement is 100%. Add mixed cases before claiming reviewer agreement.";lastK=null;return;}
  var k=(po-pe)/(1-pe);
  var verdict=k>=0.8?"Strong beyond-chance agreement. Still audit the disagreements: they are where the rubric is ambiguous.":
   k>=0.6?"Substantial but not settled: calibrate on the disagreement cases before trusting verdicts at scale.":
   k>=0.4?"Moderate: the rubric, not the reviewers, is probably the weak part. Rewrite definitions with examples, then re-measure.":
   "Weak beyond-chance agreement: do not scale these verdicts. Fix the rubric and training set first; raw percent agreement is flattering you.";
  lastK={kind:"reviewer-kappa-check",at:new Date().toISOString(),bothYes:a,onlyFirst:b,onlySecond:c,bothNo:d,cases:n,observedAgreementPercent:100*po,chanceAgreementPercent:100*pe,kappa:k,verdict:verdict,caveat:"Kappa depends on prevalence: with very rare flags, high raw agreement can still give low kappa (the kappa paradox). Report raw agreement, prevalence and kappa together, use blinded independent reviewers, and inspect disagreements qualitatively."};
  out.textContent="Observed agreement "+(100*po).toFixed(1)+"%, chance agreement "+(100*pe).toFixed(1)+"%, Cohen kappa "+k.toFixed(2)+". "+verdict;
 };
 $("#kap27Export").onclick=function(){if(!lastK){$("#kap27Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-reviewer-kappa-check.json",JSON.stringify(lastK,null,2));};
}
/* 2 Bland-Altman in Diagnostics */
if(block("diagnostics","bland27","<h3>Assay-agreement checker — correlation is not agreement</h3>"+
 '<p class="note">Research only. A new assay can correlate perfectly with the reference while reading consistently high. Bland-Altman looks at differences: mean bias and the limits where most differences fall.</p>'+
 '<label for="ba27Lines">Pairs, one per line: reference,new assay</label><textarea id="ba27Lines" rows="5">10,12\n20,21\n30,33\n40,42</textarea>'+
 '<label for="ba27Tol">Largest difference you would tolerate</label><input id="ba27Tol" type="number" step="any" value="5">'+
 '<p><button class="btn gold" id="ba27Run" type="button">Check agreement</button> <button class="btn ghost" id="ba27Export" type="button">Export agreement check</button></p><div id="ba27Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ba27Run").onclick=function(){
  var out=$("#ba27Out"),tol=num("#ba27Tol"),rows=$("#ba27Lines").value.split(/\n+/).map(function(s){return s.trim();}).filter(Boolean).map(function(s){return s.split(",").map(Number);});
  if(rows.length<3||rows.some(function(x){return x.length!==2||!x.every(isFinite);})||!isFinite(tol)||tol<=0){out.textContent="Enter at least 3 lines as reference,new assay and a positive tolerance.";lastB=null;return;}
  var diffs=rows.map(function(x){return x[1]-x[0];}),mean=diffs.reduce(function(s,x){return s+x;},0)/diffs.length;
  var sd=Math.sqrt(diffs.reduce(function(s,x){return s+(x-mean)*(x-mean);},0)/(diffs.length-1)),lo=mean-1.96*sd,hi=mean+1.96*sd;
  var verdict=(lo>=-tol&&hi<=tol)?"Limits sit inside your tolerance: agreement is good enough for this stated purpose, at these levels. Confirm across the full measuring range, especially near decision thresholds.":
   "AGREEMENT WARNING: limits exceed your tolerance, so swapping assays can move individual results by more than you accept, whatever the correlation says. Recalibrate, widen the study, or keep the reference method.";
  lastB={kind:"bland-altman-agreement-check",at:new Date().toISOString(),pairs:rows.length,meanBias:mean,sdDifferences:sd,lowerLimit:lo,upperLimit:hi,tolerance:tol,verdict:verdict,caveat:"Limits assume differences are roughly normal with constant spread across levels. Check difference-vs-average trend and heteroscedasticity, pre-specify tolerance from the decision the result drives, and never validate agreement on the same samples used to calibrate."};
  out.textContent="Mean bias "+mean.toFixed(2)+", 95% limits of agreement "+lo.toFixed(2)+" to "+hi.toFixed(2)+" (tolerance ±"+tol.toFixed(2)+"). "+verdict;
 };
 $("#ba27Export").onclick=function(){if(!lastB){$("#ba27Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-bland-altman-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Limit of detection in Simulator */
var l27f=[["lod27Conc","Rogue copies per mL of blood",10],["lod27Vol","Blood volume actually assayed (mL)",0.5],["lod27Rec","Recovery through extraction + assay %",60]];
if(block("simulator","lod27","<h3>Limit-of-detection checker — empty tube, empty answer</h3>"+
 '<p class="note">Synthetic teaching model. At low copy numbers, sampling is Poisson: some tubes simply contain zero rogue copies. Detection needs about 3 recovered copies on average for 95% reliability, however good the chemistry is.</p>'+
 fields(l27f)+'<p><button class="btn gold" id="lod27Run" type="button">Check detection limit</button> <button class="btn ghost" id="lod27Export" type="button">Export detection check</button></p><div id="lod27Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#lod27Run").onclick=function(){
  var conc=num("#lod27Conc"),vol=num("#lod27Vol"),rec=num("#lod27Rec"),out=$("#lod27Out");
  if(![conc,vol,rec].every(isFinite)||conc<0||vol<=0||rec<=0||rec>100){out.textContent="Enter copies per mL at least 0, volume above 0, and recovery above 0 up to 100%.";lastL=null;return;}
  var lambda=conc*vol*rec/100,p=1-Math.exp(-lambda),lod95=2.9957/(vol*rec/100);
  var verdict=p>=0.95?"At or above the 95% detection bar for this input. A negative here starts to mean something, within this model.":
   p>=0.5?"Coin-flip territory: many true-positive samples will read negative from sampling alone. More volume or better recovery beats fancier analysis.":
   "Sampling-starved: most tubes contain no rogue copy at all. A negative result here proves almost nothing about hidden cells.";
  lastL={kind:"limit-of-detection-check",at:new Date().toISOString(),copiesPerMl:conc,volumeMl:vol,recoveryPercent:rec,meanRecoveredCopies:lambda,detectionProbabilityPercent:100*p,lod95CopiesPerMl:lod95,verdict:verdict,caveat:"Poisson sampling only: real LoD also depends on background noise, assay efficiency per molecule, inhibitors, fragment length and calling thresholds. Validate LoD95 empirically with dilution series and replicates; a model bar is a design target, not a claim."};
  out.textContent="Mean recovered rogue copies "+lambda.toFixed(2)+", detection probability "+(100*p).toFixed(1)+"%, LoD95 "+lod95.toFixed(2)+" copies/mL at this volume and recovery. "+verdict;
 };
 $("#lod27Export").onclick=function(){if(!lastL){$("#lod27Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-limit-of-detection-check.json",JSON.stringify(lastL,null,2));};
}
})();
