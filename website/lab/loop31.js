"use strict";
/* Loop 31: mutual exclusivity, allele dropout, winner's curse. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Mutual exclusivity in Evidence */
var m31f=[["mutex31Both","Tumours with both alterations",5],["mutex31A","Alteration A only",45],["mutex31B","Alteration B only",45],["mutex31Neither","Neither alteration",905]];
if(block("evidence","mutex31","<h3>Mutual-exclusivity checker — together less often than chance?</h3>"+
 '<p class="note">Two alterations that rarely co-occur may hit the same pathway; together more often than chance suggests cooperation. Compare observed overlap with independence before telling either story.</p>'+
 fields(m31f)+'<p><button class="btn gold" id="mutex31Run" type="button">Check mutual exclusivity</button> <button class="btn ghost" id="mutex31Export" type="button">Export exclusivity check</button></p><div id="mutex31Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#mutex31Run").onclick=function(){
  var both=num("#mutex31Both"),a=num("#mutex31A"),b=num("#mutex31B"),neither=num("#mutex31Neither"),out=$("#mutex31Out");
  if(![both,a,b,neither].every(isFinite)||[both,a,b,neither].some(function(x){return x<0;})||both+a+b+neither<10){out.textContent="Enter counts at least 0, with at least 10 tumours total.";lastM=null;return;}
  var n=both+a+b+neither,pA=(both+a)/n,pB=(both+b)/n,expected=n*pA*pB;
  var or=(a===0||b===0)?Infinity:(both*neither)/(a*b);
  var verdict=both<expected*0.5?"EXCLUSIVITY SIGNAL: observed overlap is under half the independence expectation. Same-pathway redundancy is plausible, but subtype mixing and assay sensitivity differences can fake exclusivity — stratify before claiming biology.":
   both>expected*2?"CO-OCCURRENCE SIGNAL: overlap is over twice the independence expectation. Cooperation is plausible, but a hypermutated or high-purity subgroup can manufacture co-occurrence — check TMB and purity strata.":
   "Overlap is broadly compatible with independence in this crude check. Absence of a pattern here does not rule out interaction inside a subtype.";
  lastM={kind:"mutual-exclusivity-check",at:new Date().toISOString(),both:both,aOnly:a,bOnly:b,neither:neither,total:n,prevalenceAPercent:100*pA,prevalenceBPercent:100*pB,expectedBothUnderIndependence:expected,oddsRatio:or,verdict:verdict,caveat:"Crude independence comparison, no Fisher exact p-value or multiple-testing correction. Cancer-type and subtype composition, panel coverage differences, purity, and hypermutation confound co-occurrence; use stratified exact tests on patient-level data for any claim."};
  out.textContent="Both in "+both+" of "+n+" tumours; independence expects "+expected.toFixed(1)+". Odds ratio "+(isFinite(or)?or.toFixed(2):"infinite (zero cell)")+". "+verdict;
 };
 $("#mutex31Export").onclick=function(){if(!lastM){$("#mutex31Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mutual-exclusivity-check.json",JSON.stringify(lastM,null,2));};
}
/* 2 Allele dropout in Simulator */
var d31f=[["drop31Frac","Mutant fraction among sampled molecules %",1],["drop31N","Molecules actually sampled",100]];
if(block("simulator","dropout31","<h3>Allele-dropout checker — the rogue page never entered the tube</h3>"+
 '<p class="note">Synthetic teaching model. Even a perfect assay misses a variant when sampling grabs zero mutant molecules. Depth on paper is not molecules in hand.</p>'+
 fields(d31f)+'<p><button class="btn gold" id="drop31Run" type="button">Check allele dropout</button> <button class="btn ghost" id="drop31Export" type="button">Export dropout check</button></p><div id="drop31Out" aria-live="polite"></div>')){
 var lastD=null;
 $("#drop31Run").onclick=function(){
  var frac=num("#drop31Frac"),n=num("#drop31N"),out=$("#drop31Out");
  if(![frac,n].every(isFinite)||frac<=0||frac>100||n<1){out.textContent="Enter mutant fraction above 0 and at most 100%, and at least 1 molecule sampled.";lastD=null;return;}
  var f=frac/100,miss=Math.pow(1-f,n),detect=100*(1-miss);
  var nNeeded=f>=1?1:Math.ceil(Math.log(0.05)/Math.log(1-f));
  var verdict=miss>0.05?"DROPOUT WARNING: sampling alone misses this variant "+(100*miss).toFixed(1)+"% of the time. A negative result here is mostly a statement about molecules sampled, not rogue cells absent; about "+nNeeded+" molecules are needed for 95% sampling detection.":
   "Sampling detection reaches "+detect.toFixed(1)+"%. Assay chemistry, extraction loss, and duplicates still erode this ceiling; unique molecules, not raw reads, are the honest denominator.";
  lastD={kind:"allele-dropout-check",at:new Date().toISOString(),mutantFractionPercent:frac,moleculesSampled:n,missProbabilityPercent:100*miss,detectionProbabilityPercent:detect,moleculesNeededFor95Percent:nNeeded,verdict:verdict,caveat:"Exact binomial sampling with independent molecules at constant fraction. PCR duplicates, extraction and capture losses, fragmentation bias, and spatial heterogeneity mean effective unique molecules are fewer than nominal depth."};
  out.textContent="At "+frac+"% mutant fraction with "+n+" molecules: detection "+detect.toFixed(1)+"%, dropout miss "+(100*miss).toFixed(1)+"%. Molecules needed for 95% sampling detection: "+nNeeded+". "+verdict;
 };
 $("#drop31Export").onclick=function(){if(!lastD){$("#drop31Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-allele-dropout-check.json",JSON.stringify(lastD,null,2));};
}
/* 3 Winner's curse in Paper */
var w31f=[["curse31Effect","Discovered effect size (log scale or d)",0.8],["curse31Se","Standard error of discovered effect",0.4],["curse31Tau","Plausible true-effect spread across candidates (tau)",0.2]];
if(block("paper","curse31","<h3>Winner's-curse checker — the discovery estimate is inflated</h3>"+
 '<p class="note">The hit that crossed significance first usually overstates the truth, because luck helped it win. Shrink it toward the plausible spread before powering the replication.</p>'+
 fields(w31f)+'<p><button class="btn gold" id="curse31Run" type="button">Check winner\u2019s curse</button> <button class="btn ghost" id="curse31Export" type="button">Export curse check</button></p><div id="curse31Out" aria-live="polite"></div>')){
 var lastW=null;
 $("#curse31Run").onclick=function(){
  var eff=num("#curse31Effect"),se=num("#curse31Se"),tau=num("#curse31Tau"),out=$("#curse31Out");
  if(![eff,se,tau].every(isFinite)||se<=0||tau<=0){out.textContent="Enter a finite effect, standard error above 0, and tau above 0.";lastW=null;return;}
  var shrink=(tau*tau)/(tau*tau+se*se),shrunk=eff*shrink;
  var nInflation=shrink>0?1/(shrink*shrink):Infinity;
  var verdict=shrink<0.5?"WINNER'S CURSE WARNING: only "+(100*shrink).toFixed(0)+"% of the discovered effect survives shrinkage. Powering replication on the raw estimate understates required sample size by about "+nInflation.toFixed(1)+"x; plan on the shrunk value or collect unbiased pilot data.":
   "Shrinkage is modest in this setting, but selection across many candidates still inflates the winner. Pre-register the replication analysis and report the discovery estimate as biased upward.";
  lastW={kind:"winners-curse-shrinkage-check",at:new Date().toISOString(),discoveredEffect:eff,standardError:se,tau:tau,shrinkageFactor:shrink,shrunkEffect:shrunk,replicationSampleInflationFactor:nInflation,verdict:verdict,caveat:"Normal-normal empirical-Bayes illustration with a guessed tau and zero-centred prior. Real selection depends on number of candidates screened, significance threshold, and publication bias; tau should come from the candidate distribution, not optimism."};
  out.textContent="Discovered effect "+eff.toFixed(2)+" shrinks by factor "+shrink.toFixed(2)+" to "+shrunk.toFixed(2)+". Replication sample inflation if planned naively: about "+nInflation.toFixed(1)+"x. "+verdict;
 };
 $("#curse31Export").onclick=function(){if(!lastW){$("#curse31Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-winners-curse-check.json",JSON.stringify(lastW,null,2));};
}
})();
