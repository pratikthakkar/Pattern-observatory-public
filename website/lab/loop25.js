"use strict";
/* Loop 25: regression discontinuity, mediation decomposition, ROC threshold cost. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
/* 1 regression discontinuity in Audit */
var rdf=[["rd25Left","Outcome rate just below cutoff %",20],["rd25Right","Outcome rate just above cutoff %",14],["rd25SlopeL","Slope below cutoff (points per unit)",-1],["rd25SlopeR","Slope above cutoff (points per unit)",-1],["rd25Band","Bandwidth each side (units)",5],["rd25NBelow","People just below cutoff",480],["rd25NAbove","People just above cutoff",520]];
if(block("audit","rd25","<h3>Regression-discontinuity checker — the jump at the cutoff is the claim</h3>"+
 '<p class="note">When treatment starts at a threshold, people just either side should be near-identical, so the outcome jump at the cutoff estimates the effect. It breaks if people manipulate their score to land on one side, or if something else also changes at the same cutoff.</p>'+
 fields(rdf)+'<p><button class="btn gold" id="rd25Run" type="button">Check discontinuity</button> <button class="btn ghost" id="rd25Export" type="button">Export RD check</button></p><div id="rd25Out" aria-live="polite"></div>')){
 var lastR=null;
 $("#rd25Run").onclick=function(){
  var v=rdf.map(function(f){return num("#"+f[0]);}),out=$("#rd25Out");
  if(!v.every(isFinite)||v[0]<0||v[0]>100||v[1]<0||v[1]>100||v[4]<=0||v[5]<=0||v[6]<=0){out.textContent="Enter rates as percents 0-100, bandwidth above 0, and counts above 0.";lastR=null;return;}
  var jump=v[1]-v[0],density=v[5]/v[6],drift=Math.max(Math.abs(v[2]),Math.abs(v[3]))*v[4];
  var verdict=density<0.8||density>1.25?"MANIPULATION WARNING: counts bunch on one side of the cutoff (density ratio "+density.toFixed(2)+"). If people can sort themselves across the threshold, just-below and just-above are no longer comparable; run a density test and donut-hole sensitivity.":
   Math.abs(jump)<=drift?"The jump is no bigger than the drift the slopes produce across the bandwidth. Narrow the bandwidth, fit local linear models each side, and show the jump survives bandwidth choice before quoting it.":
   "Jump exceeds slope drift across the bandwidth and density looks balanced. Still test placebo cutoffs, covariate smoothness at the threshold, and whether any other policy switches at the same value.";
  lastR={kind:"regression-discontinuity-check",at:new Date().toISOString(),jumpPoints:jump,densityRatioBelowAbove:density,slopeDriftAcrossBandwidth:drift,verdict:verdict,caveat:"Sharp RD estimates a local effect at the cutoff, not the average effect everywhere. Use local-linear estimation with data-driven bandwidth, robust bias-corrected intervals, density/manipulation tests, placebo cutoffs and covariate balance; fuzzy RD needs the first-stage jump in treatment take-up."};
  out.textContent="Jump at cutoff "+jump.toFixed(1)+" points; density ratio below/above "+density.toFixed(2)+"; slope drift across bandwidth "+drift.toFixed(1)+" points. "+verdict;
 };
 $("#rd25Export").onclick=function(){if(!lastR){$("#rd25Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-regression-discontinuity-check.json",JSON.stringify(lastR,null,2));};
}
/* 2 mediation decomposition in Experiment */
var mdf=[["med25Total","Total effect (points)",-4],["med25Direct","Direct effect holding mediator fixed (points)",-1]];
if(block("experiment","mediation25","<h3>Mediation checker — through the pathway, or around it?</h3>"+
 '<p class="note">Splitting a total effect into direct plus indirect (through a mediator) is only as good as the no-unmeasured-confounding assumptions for exposure, mediator and outcome. Opposite signs mean the pathway hides part of the effect instead of explaining it.</p>'+
 fields(mdf)+'<p><button class="btn gold" id="med25Run" type="button">Check mediation</button> <button class="btn ghost" id="med25Export" type="button">Export mediation check</button></p><div id="med25Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#med25Run").onclick=function(){
  var total=num("#med25Total"),direct=num("#med25Direct"),out=$("#med25Out");
  if(!isFinite(total)||!isFinite(direct)||total===0){out.textContent="Enter a non-zero total effect and a direct effect.";lastM=null;return;}
  var indirect=total-direct,prop=100*indirect/total;
  var verdict=(indirect!==0&&Math.sign(indirect)!==Math.sign(total))||prop>100||prop<0?"INCONSISTENT MEDIATION: direct and indirect paths pull opposite ways, so proportion mediated ("+prop.toFixed(1)+"%) is not a share of anything. Report both paths separately and hunt for a competing pathway or mediator-outcome confounding.":
   prop>=50?"Most of the total effect runs through the mediator on these numbers. That makes mediator measurement error and mediator-outcome confounding the whole ballgame; sensitivity analysis is mandatory.":
   "Most of the effect bypasses this mediator. Either the named pathway is minor, or the mediator is measured too noisily or at the wrong time to carry its share.";
  lastM={kind:"mediation-decomposition-check",at:new Date().toISOString(),totalEffect:total,directEffect:direct,indirectEffect:indirect,proportionMediatedPercent:prop,verdict:verdict,caveat:"Causal mediation needs sequential ignorability: no unmeasured exposure-outcome, exposure-mediator or mediator-outcome confounding, and no exposure-induced mediator-outcome confounder for natural effects. Conditioning on a post-treatment mediator can open collider paths; prefer interventional effects and sensitivity bounds."};
  out.textContent="Indirect effect "+indirect.toFixed(2)+" points; proportion mediated "+prop.toFixed(1)+"%. "+verdict;
 };
 $("#med25Export").onclick=function(){if(!lastM){$("#med25Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mediation-check.json",JSON.stringify(lastM,null,2));};
}
/* 3 ROC threshold cost in Diagnostics */
if(block("diagnostics","roc25","<h3>ROC threshold checker — best cutoff depends on what a miss costs</h3>"+
 '<p class="note">Research only. One line per candidate threshold: name, sensitivity %, specificity %. Youden J treats a miss and a false alarm as equals; real costs rarely do, so the cost-weighted best threshold can differ.</p>'+
 '<label for="roc25Lines">Thresholds (name,sensitivity %,specificity % per line)</label><textarea id="roc25Lines" rows="3">low,95,60\nmedium,85,85\nhigh,60,97</textarea>'+
 fields([["roc25Prev","Prevalence in tested population %",10],["roc25Cost","Cost of one missed case vs one false alarm (x)",50]])+
 '<p><button class="btn gold" id="roc25Run" type="button">Check thresholds</button> <button class="btn ghost" id="roc25Export" type="button">Export threshold check</button></p><div id="roc25Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#roc25Run").onclick=function(){
  var out=$("#roc25Out"),rows=[],prev=num("#roc25Prev"),cost=num("#roc25Cost");
  var lines=$("#roc25Lines").value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
  for(var i=0;i<lines.length;i++){var p=lines[i].split(",").map(function(s){return s.trim();});
   if(p.length!==3||!p[0]||!isFinite(Number(p[1]))||!isFinite(Number(p[2]))||Number(p[1])<0||Number(p[1])>100||Number(p[2])<0||Number(p[2])>100){out.textContent="Each line needs name,sensitivity %,specificity % with percents 0-100, prevalence 0-100 and cost above 0.";lastC=null;return;}
   rows.push({name:p[0],sens:Number(p[1])/100,spec:Number(p[2])/100});}
  if(rows.length<2||!isFinite(prev)||prev<0||prev>100||!isFinite(cost)||cost<=0){out.textContent="Each line needs name,sensitivity %,specificity % with percents 0-100, prevalence 0-100 and cost above 0.";lastC=null;return;}
  rows.forEach(function(r){r.youden=r.sens+r.spec-1;
   r.costPer1000=(prev/100)*1000*(1-r.sens)*cost+(1-prev/100)*1000*(1-r.spec);});
  var bestJ=rows.reduce(function(a,r){return r.youden>a.youden?r:a;},rows[0]);
  var bestC=rows.reduce(function(a,r){return r.costPer1000<a.costPer1000?r:a;},rows[0]);
  var verdict=bestJ.name!==bestC.name?"Youden picks "+bestJ.name+" but cost picks "+bestC.name+": at this prevalence and miss cost, equal weighting misleads. Choose the threshold from the decision cost, then report both so readers can re-weight.":
   "Youden and cost agree on "+bestJ.name+" at these inputs. Change prevalence or miss cost and they may part; a threshold chosen in a high-prevalence clinic rarely survives screening prevalence.";
  lastC={kind:"roc-threshold-cost-check",at:new Date().toISOString(),prevalencePercent:prev,missCostRatio:cost,thresholds:rows,bestYouden:bestJ.name,bestCost:bestC.name,verdict:verdict,caveat:"Sensitivity and specificity themselves shift with spectrum, setting and verification. Pick thresholds on validation data, not the data that chose them, report the full ROC plus decision-curve net benefit across threshold probabilities, and never deploy a research cutoff as a clinical rule without prospective validation and governance."};
  out.innerHTML="Best Youden: "+esc(bestJ.name)+" (J "+bestJ.youden.toFixed(2)+"); lowest cost: "+esc(bestC.name)+" ("+bestC.costPer1000.toFixed(0)+" cost units per 1000 tested). "+esc(verdict);
 };
 $("#roc25Export").onclick=function(){if(!lastC){$("#roc25Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-roc-threshold-check.json",JSON.stringify(lastC,null,2));};
}
})();
