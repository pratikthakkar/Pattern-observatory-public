"use strict";
/* Loop 18: capture-recapture, positivity overlap, lead-time bias. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
/* 1 capture-recapture in Evidence */
var cfields=[["cr18N1","Found by audit A (count)",120],["cr18N2","Found by audit B (count)",100],["cr18M","Found by both A and B (overlap)",30]];
if(block("evidence","capture18","<h3>Capture–recapture checker — how many rogue cases did both audits miss?</h3>"+
 '<p class="note">Two independent audits finding overlapping cases can estimate the unseen remainder: Lincoln–Petersen N = n1×n2/m, with the Chapman small-sample correction. Zero blood pages never proves zero rogue cells — this prices the hidden remainder instead of assuming it away.</p>'+
 cfields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0" step="1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="cr18Run" type="button">Estimate hidden remainder</button> <button class="btn ghost" id="cr18Export" type="button">Export capture check</button></p><div id="cr18Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#cr18Run").onclick=function(){
  var v=cfields.map(function(f){return num("#"+f[0]);}),out=$("#cr18Out");
  if(!v.every(function(x){return Number.isInteger(x)&&x>0;})||v[2]>Math.min(v[0],v[1])){out.textContent="Enter whole counts above 0, with overlap at most the smaller audit count. Zero overlap gives no finite estimate — widen or link the audits first.";lastC=null;return;}
  var n1=v[0],n2=v[1],m=v[2],lp=n1*n2/m,chap=((n1+1)*(n2+1)/(m+1))-1;
  var variance=((n1+1)*(n2+1)*(n1-m)*(n2-m))/(Math.pow(m+1,2)*(m+2)),se=Math.sqrt(variance);
  var seen=n1+n2-m,unseen=Math.max(0,chap-seen),lo=Math.max(seen,chap-1.96*se),hi=chap+1.96*se;
  lastC={kind:"capture-recapture-check",at:new Date().toISOString(),auditA:n1,auditB:n2,overlap:m,seenUnion:seen,lincolnPetersen:lp,chapmanEstimate:chap,approx95CI:[lo,hi],estimatedUnseen:unseen,caveat:"Assumes a closed population, independent audits, equal catchability, and perfect matching. Positive dependence (both audits miss the same hidden cells) underestimates N; heterogeneity needs stratified or log-linear models. An estimate is not proof any specific case exists."};
  out.textContent="Seen by at least one audit: "+seen+". Lincoln–Petersen N "+lp.toFixed(1)+"; Chapman estimate "+chap.toFixed(1)+" (approx 95% CI "+lo.toFixed(1)+"–"+hi.toFixed(1)+"), so about "+unseen.toFixed(1)+" unseen. If both audits share the same blind spot, the true hidden remainder is larger.";
 };
 $("#cr18Export").onclick=function(){if(!lastC){$("#cr18Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-capture-recapture-check.json",JSON.stringify(lastC,null,2));};
}
/* 2 positivity / overlap in Audit */
if(block("audit","positivity18","<h3>Positivity checker — no comparison where one arm never appears</h3>"+
 '<p class="note">One line per propensity stratum: treated,control counts. A stratum with only one arm has no observed counterfactual — weighting or modelling there is extrapolation, not evidence. Effective sample size (ESS) shows how few people the weights really rest on.</p>'+
 '<label for="po18Lines">Strata counts (treated,control per line)</label><textarea id="po18Lines" rows="4">90,10\n70,30\n30,70\n10,90</textarea>'+
 '<p><button class="btn gold" id="po18Run" type="button">Check overlap</button> <button class="btn ghost" id="po18Export" type="button">Export overlap check</button></p><div id="po18Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#po18Run").onclick=function(){
  var out=$("#po18Out"),lines=$("#po18Lines").value.split(/\n+/).map(function(s){return s.trim();}).filter(Boolean);
  var strata=[],ok=lines.length>=2;
  lines.forEach(function(s){var p=s.split(",").map(function(x){return Number(x.trim());});
   if(p.length!==2||!p.every(function(x){return Number.isInteger(x)&&x>=0;})||p[0]+p[1]===0)ok=false;else strata.push(p);});
  if(!ok){out.textContent="Enter at least two lines, each treated,control as whole counts at least 0 with a non-zero stratum total.";lastP=null;return;}
  var violations=0,people=0,sumW=0,sumW2=0,maxW=0,es=[];
  strata.forEach(function(p){var e=p[0]/(p[0]+p[1]);es.push(e);people+=p[0]+p[1];
   if(p[0]===0||p[1]===0){violations++;return;}
   var wt=1/e,wc=1/(1-e);sumW+=p[0]*wt+p[1]*wc;sumW2+=p[0]*wt*wt+p[1]*wc*wc;maxW=Math.max(maxW,wt,wc);});
  var ess=sumW2>0?(sumW*sumW)/sumW2:0;
  var verdict=violations?"POSITIVITY VIOLATION in "+violations+" stratum/strata: restrict the claim to the overlap population or redesign — do not weight through a structural zero.":
   maxW>=10?"Overlap exists but is thin: extreme weights mean a few people carry the estimate; report trimming/overlap weights and the changed target population.":
   "Overlap looks workable in these strata; still show the full propensity distribution, not only means.";
  lastP={kind:"positivity-overlap-check",at:new Date().toISOString(),strata:strata,propensities:es,people:people,violatingStrata:violations,maxWeight:maxW,effectiveSampleSize:ess,verdict:verdict,caveat:"Stratum check only. Positivity must hold for the full covariate pattern, and trimming changes who the estimate is about. Balance after weighting does not prove no unmeasured confounding."};
  out.textContent=people+" people in "+strata.length+" strata; propensities "+es.map(function(e){return e.toFixed(2);}).join(", ")+". Violating strata "+violations+", max weight "+maxW.toFixed(1)+", effective sample size "+ess.toFixed(1)+" of "+people+". "+verdict;
 };
 $("#po18Export").onclick=function(){if(!lastP){$("#po18Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-positivity-check.json",JSON.stringify(lastP,null,2));};
}
/* 3 lead-time bias in Diagnostics */
var lfields=[["lt18Lead","Earlier diagnosis from screening (months)",12],["lt18Scr","Survival from diagnosis, screen-detected (months)",60],["lt18Clin","Survival from diagnosis, clinically detected (months)",48],["lt18MortS","Mortality, screened group (per 1000)",8],["lt18MortC","Mortality, comparison group (per 1000)",8]];
if(block("diagnostics","leadtime18","<h3>Lead-time checker — earlier labels are not longer lives</h3>"+
 '<p class="note">Screening moves the diagnosis date earlier, so survival-from-diagnosis grows even if nobody lives a day longer. Subtract lead time, then demand the hard endpoint: mortality in the whole screened group. Research only — not screening advice.</p>'+
 lfields.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" min="0" step="0.1" value="'+f[2]+'">';}).join("")+
 '<p><button class="btn gold" id="lt18Run" type="button">Check lead time</button> <button class="btn ghost" id="lt18Export" type="button">Export lead-time check</button></p><div id="lt18Out" aria-live="polite"></div>')){
 var lastL=null;
 $("#lt18Run").onclick=function(){
  var v=lfields.map(function(f){return num("#"+f[0]);}),out=$("#lt18Out");
  if(!v.every(function(x){return isFinite(x)&&x>=0;})||v[1]===0||v[2]===0){out.textContent="Enter values at least 0, with both survival times above 0.";lastL=null;return;}
  var apparent=v[1]-v[2],adjusted=(v[1]-v[0])-v[2],mortDiff=v[3]-v[4];
  var verdict=adjusted<=0&&mortDiff>=0?"No survival gain survives lead-time subtraction and mortality is not lower — earlier detection alone has shown no benefit here.":
   adjusted>0&&mortDiff<0?"Gain remains after lead-time subtraction and mortality is lower — consistent with benefit, still check length bias, overdiagnosis, and harms.":
   "Mixed signals: survival and mortality disagree — trust mortality, and audit length bias and overdiagnosis before claiming benefit.";
  lastL={kind:"lead-time-bias-check",at:new Date().toISOString(),leadMonths:v[0],survivalScreenMonths:v[1],survivalClinicalMonths:v[2],mortalityPer1000:{screened:v[3],comparison:v[4]},apparentGainMonths:apparent,leadAdjustedGainMonths:adjusted,mortalityDifferencePer1000:mortDiff,verdict:verdict,caveat:"Lead time is an average and varies by tumour; length bias (slow cases over-detected) and overdiagnosis can still flatter screening. Mortality in the invited/screened population is the decisive endpoint, with harms counted."};
  out.textContent="Apparent survival gain "+apparent.toFixed(1)+" months; after subtracting "+v[0].toFixed(1)+" months lead time, adjusted gain "+adjusted.toFixed(1)+" months. Mortality difference "+mortDiff.toFixed(1)+" per 1000. "+verdict;
 };
 $("#lt18Export").onclick=function(){if(!lastL){$("#lt18Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lead-time-check.json",JSON.stringify(lastL,null,2));};
}
})();
