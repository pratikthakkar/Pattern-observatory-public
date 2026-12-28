"use strict";
/* Loop 17: additive interaction, verification bias, leakage gate. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
/* 1 additive interaction in Evidence */
var rfields=[["ri17R00","Risk % neither exposure",1],["ri17R10","Risk % exposure A only",3],["ri17R01","Risk % exposure B only",4],["ri17R11","Risk % both A and B",10]];
if(block("evidence","interaction17","<h3>Additive-interaction checker — together can exceed the sum of parts</h3>"+
 '<p class="note">A missing page plus a second hit may create extra rogue risk beyond adding each alone. RERI = RR11 − RR10 − RR01 + 1. RERI above 0 means super-additive joint effect; AP is the share of joint-exposure risk attributable to interaction, and synergy index S compares joint excess with summed single excesses. Multiplicative interaction can point the other way — scale is part of the claim.</p>'+
 rfields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0.01" max="100" step="0.1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="ri17Run" type="button">Check interaction</button> <button class="btn ghost" id="ri17Export" type="button">Export interaction check</button></p><div id="ri17Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#ri17Run").onclick=function(){
  var v=rfields.map(function(f){return num("#"+f[0]);}),out=$("#ri17Out");
  if(!v.every(function(x){return x>0&&x<=100;})){out.textContent="Enter every risk above 0 and at most 100%; the neither-exposure risk is the reference and cannot be 0.";lastR=null;return;}
  var rr10=v[1]/v[0],rr01=v[2]/v[0],rr11=v[3]/v[0],reri=rr11-rr10-rr01+1,ap=reri/rr11;
  var denom=(rr10-1)+(rr01-1),syn=denom>0?(rr11-1)/denom:null,mult=rr11/(rr10*rr01);
  var verdict=reri>0.001?"Super-additive: the pair creates excess risk beyond the sum of single-exposure excesses — the scale that matters for how many extra cases the combination produces.":
   reri<-0.001?"Sub-additive: joint excess is less than the sum of single excesses; do not call this synergy.":
   "Additive: joint excess equals the sum of single excesses within rounding.";
  lastR={kind:"additive-interaction-check",at:new Date().toISOString(),risksPct:{neither:v[0],aOnly:v[1],bOnly:v[2],both:v[3]},relativeRisks:{aOnly:rr10,bOnly:rr01,both:rr11},reri:reri,attributableProportionDueToInteraction:ap,synergyIndex:syn,multiplicativeInteractionRatio:mult,caveat:"Causal reading needs exchangeability for BOTH exposures, correct time order, and no selection bias. Report confidence intervals for RERI/AP/S in real work; point estimates alone do not prove interaction."};
  out.textContent="RR A only "+rr10.toFixed(2)+", B only "+rr01.toFixed(2)+", both "+rr11.toFixed(2)+". RERI "+reri.toFixed(2)+", AP "+(100*ap).toFixed(1)+"%, synergy index "+(syn==null?"not interpretable (single excesses do not sum above 0)":syn.toFixed(2))+", multiplicative ratio "+mult.toFixed(2)+". "+verdict;
 };
 $("#ri17Export").onclick=function(){if(!lastR){$("#ri17Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-additive-interaction-check.json",JSON.stringify(lastR,null,2));};
}
/* 2 verification bias in Diagnostics */
var vfields=[["vb17TP","Verified true positives",80],["vb17FP","Verified false positives",20],["vb17FN","Verified false negatives",10],["vb17TN","Verified true negatives",90],["vb17VP","Test-positive verified %",100],["vb17VN","Test-negative verified %",10]];
if(block("diagnostics","verification17","<h3>Verification-bias checker — only checking positives invents sensitivity</h3>"+
 '<p class="note">If test-positives get the gold standard but most test-negatives never do, missed rogue cases stay invisible and naive sensitivity is inflated. Begg–Greenes correction inflates each verified cell by 1 / verification probability within its test-result stratum. Research only — not a diagnosis or a clinical performance claim.</p>'+
 vfields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0" step="1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="vb17Run" type="button">Correct verification bias</button> <button class="btn ghost" id="vb17Export" type="button">Export verification check</button></p><div id="vb17Out" aria-live="polite"></div>')){
 var lastV=null;
 $("#vb17Run").onclick=function(){
  var v=vfields.map(function(f){return num("#"+f[0]);}),out=$("#vb17Out");
  var countsOk=v.slice(0,4).every(function(x){return Number.isInteger(x)&&x>=0;})&&v[0]+v[2]>0&&v[1]+v[3]>0;
  var probsOk=v[4]>0&&v[4]<=100&&v[5]>0&&v[5]<=100;
  if(!countsOk||!probsOk){out.textContent="Enter whole verified counts with at least one verified diseased and one verified non-diseased case, and verification percents above 0 to 100.";lastV=null;return;}
  var pp=v[4]/100,pn=v[5]/100,tp=v[0]/pp,fp=v[1]/pp,fn=v[2]/pn,tn=v[3]/pn;
  var naiveSe=v[0]/(v[0]+v[2]),naiveSp=v[3]/(v[3]+v[1]),se=tp/(tp+fn),sp=tn/(tn+fp);
  lastV={kind:"verification-bias-check",at:new Date().toISOString(),verifiedCounts:{tp:v[0],fp:v[1],fn:v[2],tn:v[3]},verificationPct:{testPositive:v[4],testNegative:v[5]},correctedCounts:{tp:tp,fp:fp,fn:fn,tn:tn},naiveSensitivityPct:100*naiveSe,naiveSpecificityPct:100*naiveSp,correctedSensitivityPct:100*se,correctedSpecificityPct:100*sp,caveat:"Begg-Greenes assumes verification depends only on the test result, not on true disease or symptoms within test strata. If sicker test-negatives were preferentially verified, correction remains biased; verify a random sample of negatives by design."};
  out.textContent="Naive sensitivity "+(100*naiveSe).toFixed(1)+"% and specificity "+(100*naiveSp).toFixed(1)+"% become corrected sensitivity "+(100*se).toFixed(1)+"% and specificity "+(100*sp).toFixed(1)+"% (corrected FN "+fn.toFixed(1)+", TN "+tn.toFixed(1)+"). Unverified test-negatives were hiding the misses — a blood audit that only confirms positives cannot claim it finds every rogue family.";
 };
 $("#vb17Export").onclick=function(){if(!lastV){$("#vb17Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-verification-bias-check.json",JSON.stringify(lastV,null,2));};
}
/* 3 leakage gate in Paper */
var leaks=[
 ["lk17Patient","Same patient, sample, or cell line appears in both train and test",1,"Split by patient/sample/cell line, never by row."],
 ["lk17Future","Features use information recorded after the prediction time",1,"Freeze a prediction time; drop every feature unavailable then."],
 ["lk17Label","A feature is derived from the label, outcome, or a close proxy",1,"Remove label-derived features and rebuild from raw inputs."],
 ["lk17Preprocess","Imputation, scaling, feature selection, or batch correction was fitted on all data before splitting",0,"Fit every preprocessing step inside training folds only."],
 ["lk17Duplicates","Duplicate or near-duplicate records cross the split",0,"Deduplicate before splitting; group near-duplicates together."],
 ["lk17Site","Site, batch, scanner, or time period is confounded with the label and rows were split randomly",0,"Use site/batch/time-held-out validation and report each slice."],
 ["lk17Tuning","The test set was reused for tuning, threshold choice, or model selection",0,"Lock the test set; tune by nested validation, test once."],
 ["lk17External","No external, later-time, or different-site validation exists",0,"Validate externally before transport claims; same-distribution splits flatter."]];
if(block("paper","leakage17","<h3>Data-leakage gate — accuracy the future cannot reproduce</h3>"+
 '<p class="note">Tick every leak present or not ruled out in the paper/model. Critical leaks fail the gate outright: the reported performance is not evidence about new patients. No ticks means none reported here — not proof none exist.</p>'+
 leaks.map(function(f){return '<label><input id="'+f[0]+'" type="checkbox"> '+f[1]+(f[2]?" <b>(critical)</b>":"")+"</label>";}).join("")+
 '<p><button class="btn gold" id="lk17Run" type="button">Run leakage gate</button> <button class="btn ghost" id="lk17Export" type="button">Export leakage gate</button></p><div id="lk17Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#lk17Run").onclick=function(){
  var hit=leaks.filter(function(f){return $("#"+f[0]).checked;});
  var critical=hit.filter(function(f){return f[2];}).length;
  var verdict=critical?"FAIL — critical leakage: do not trust the headline performance until the split/feature pipeline is rebuilt and revalidated.":
   hit.length>=3?"HIGH RISK — multiple leakage routes open; treat performance as optimistic until each is closed.":
   hit.length?"CAUTION — leakage route(s) open; quantify with a clean split before believing the number.":
   "PASS on reported items only — now demand the split code and feature timestamps; absence of ticks is not absence of leakage.";
  lastL={kind:"data-leakage-gate",at:new Date().toISOString(),flagged:hit.map(function(f){return{issue:f[1],critical:!!f[2],fix:f[3]};}),criticalCount:critical,flaggedCount:hit.length,verdict:verdict,caveat:"Checklist audit of reported methods; only code/data inspection and clean revalidation can prove a pipeline leak-free."};
  $("#lk17Out").textContent=hit.length+" flagged ("+critical+" critical). "+verdict+(hit.length?" Fixes: "+hit.map(function(f){return f[3];}).join(" "):"");
 };
 $("#lk17Export").onclick=function(){if(!lastL){$("#lk17Out").textContent="Run the gate first, then export.";return;}dl("pattern-observatory-data-leakage-gate.json",JSON.stringify(lastL,null,2));};
}
})();
