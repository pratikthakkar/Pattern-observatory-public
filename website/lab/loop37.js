"use strict";
/* Loop 37: CRISPR guide depletion, dormant persister regrowth, epigenetic clock acceleration. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CRISPR guide depletion in Experiment */
var c37f=[["crispr37Guides","Guides targeting the gene",4],["crispr37Pass","Guides passing depletion threshold",3],["crispr37Median","Median guide log2 fold-change",-2],["crispr37Ctrl","Control-guide median log2 fold-change",-0.1],["crispr37Sd","Control-guide standard deviation",0.3]];
if(block("experiment","crispr37","<h3>CRISPR depletion checker — guides that vanish mark a needed page</h3>"+
 '<p class="note">If knocking out a page kills rogue cells, guides targeting it disappear from the pool. One vanishing guide can be an off-target accident; several guides vanishing together, far beyond control drift, is the essentiality pattern.</p>'+
 fields(c37f)+'<p><button class="btn gold" id="crispr37Run" type="button">Check guide depletion</button> <button class="btn ghost" id="crispr37Export" type="button">Export depletion check</button></p><div id="crispr37Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#crispr37Run").onclick=function(){
  var g=num("#crispr37Guides"),p=num("#crispr37Pass"),m=num("#crispr37Median"),c=num("#crispr37Ctrl"),sd=num("#crispr37Sd"),out=$("#crispr37Out");
  if(![g,p,m,c,sd].every(isFinite)||g<1||Math.floor(g)!==g||p<0||p>g||Math.floor(p)!==p||sd<=0){out.textContent="Enter a whole number of guides at least 1, passing guides no greater than total guides, and a control standard deviation above 0.";lastC=null;return;}
  var corrected=m-c,z=(m-c)/sd,concordance=100*p/g;
  var verdict=(corrected<=-1&&concordance>=50)?"ESSENTIALITY SIGNAL: corrected depletion "+corrected.toFixed(2)+" log2 with "+concordance.toFixed(0)+"% of guides agreeing. This page may be a needed bridge — but only rogue-selective if good cells tolerate losing it, which this screen alone cannot show.":(concordance<50?"GUIDE DISCORDANCE WARNING: fewer than half the guides agree, so one guide may be an off-target accident. Do not call this page essential on a minority of guides.":"No clear essentiality: depletion is within or near control drift, so rogue cells may not need this page, or a third bridge already covers it.");
  lastC={kind:"crispr-guide-depletion-check",at:new Date().toISOString(),guides:g,guidesPassing:p,medianLog2FoldChange:m,controlMedian:c,controlSd:sd,correctedLog2FoldChange:corrected,zScore:z,guideConcordancePercent:concordance,verdict:verdict,caveat:"Guide depletion mixes on-target essentiality with off-target cutting, copy-number cutting toxicity, and growth-rate differences. Confirm with individual guides, rescue by restoring the page, and a good-cell counter-screen before claiming a rogue-only bridge."};
  out.textContent="Corrected depletion "+corrected.toFixed(2)+" log2, z-score "+z.toFixed(2)+" versus controls, guide concordance "+concordance.toFixed(0)+"%. "+verdict;
 };
 $("#crispr37Export").onclick=function(){if(!lastC){$("#crispr37Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-crispr-depletion-check.json",JSON.stringify(lastC,null,2));};
}
/* 2 Dormant persister regrowth in Simulator */
var p37f=[["persist37Residual","Residual rogue cells after treatment",1000000],["persist37Frac","Dormant persister fraction %",0.1],["persist37Double","Doubling time after waking, days",30],["persist37Detect","Detection threshold, cells",1000000000]];
if(block("simulator","persist37","<h3>Dormant persister checker — sleeping cells set the relapse clock</h3>"+
 '<p class="note">Synthetic model: treatment kills awake rogue cells, but a dormant fraction sleeps through it. When sleepers wake and double, the time back to a detectable family is set by how many slept, not by how many died.</p>'+
 fields(p37f)+'<p><button class="btn gold" id="persist37Run" type="button">Check persister regrowth</button> <button class="btn ghost" id="persist37Export" type="button">Export persister check</button></p><div id="persist37Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#persist37Run").onclick=function(){
  var r=num("#persist37Residual"),f=num("#persist37Frac"),d=num("#persist37Double"),t=num("#persist37Detect"),out=$("#persist37Out");
  if(![r,f,d,t].every(isFinite)||r<1||f<=0||f>100||d<=0||t<=r*f/100){out.textContent="Enter residual cells at least 1, a dormant fraction above 0 and at most 100%, a doubling time above 0 days, and a detection threshold above the dormant seed.";lastP=null;return;}
  var seed=r*f/100,doublings=Math.log2(t/seed),days=doublings*d,months=days/30.44;
  var verdict=seed>=100?"PERSISTER WARNING: about "+Math.round(seed).toLocaleString("en-IN")+" dormant cells survive in this model, enough seed for relapse in roughly "+months.toFixed(1)+" months if they wake together. A zero blood signal during sleep does not prove the seed is gone.":"Dormant seed is small in this model; relapse would take longer and may fail by chance, but a single surviving stamp cell can still restart the family.";
  lastP={kind:"dormant-persister-regrowth-check",at:new Date().toISOString(),residualCells:r,dormantFractionPercent:f,dormantSeedCells:seed,doublingDays:d,detectionThresholdCells:t,doublingsToDetection:doublings,daysToDetection:days,monthsToDetection:months,verdict:verdict,caveat:"Synthetic exponential model with synchronous waking. Real persisters wake stochastically, face immune police and neighbourhood limits, and may die or stay dormant; treat the clock as an order-of-magnitude audit, not a relapse prediction for any person."};
  out.textContent="Dormant seed about "+Math.round(seed).toLocaleString("en-IN")+" cells, "+doublings.toFixed(1)+" doublings to detection, roughly "+Math.round(days).toLocaleString("en-IN")+" days ("+months.toFixed(1)+" months). "+verdict;
 };
 $("#persist37Export").onclick=function(){if(!lastP){$("#persist37Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-persister-check.json",JSON.stringify(lastP,null,2));};
}
/* 3 Epigenetic clock acceleration in Ageing */
var e37f=[["clock37Chrono","Chronological age, years",50],["clock37Pred","Clock-predicted age, years",58],["clock37Sd","Reference residual standard deviation, years",4]];
if(block("ageing","clock37","<h3>Epigenetic clock checker — bookmark age is not platform age</h3>"+
 '<p class="note">Teaching model, no dataset claimed: a methylation clock reads bookmark patterns and predicts age. Prediction above chronological age is acceleration on paper; whether the platform truly aged faster needs outcome data, not just a bigger number.</p>'+
 fields(e37f)+'<p><button class="btn gold" id="clock37Run" type="button">Check clock acceleration</button> <button class="btn ghost" id="clock37Export" type="button">Export clock check</button></p><div id="clock37Out" aria-live="polite"></div>')){
 var lastE=null;
 $("#clock37Run").onclick=function(){
  var a=num("#clock37Chrono"),p=num("#clock37Pred"),sd=num("#clock37Sd"),out=$("#clock37Out");
  if(![a,p,sd].every(isFinite)||a<=0||p<0||sd<=0){out.textContent="Enter chronological age above 0, predicted age at least 0, and a reference standard deviation above 0 years.";lastE=null;return;}
  var accel=p-a,z=accel/sd;
  var verdict=Math.abs(z)>=2?"CLOCK ACCELERATION WARNING: predicted age is "+accel.toFixed(1)+" years from chronological age, "+Math.abs(z).toFixed(2)+" reference standard deviations away. That is unusual for the reference group, but a clock can be moved by cell-mixture shifts and batch effects without the platform ageing faster.":"Within reference noise: acceleration of "+accel.toFixed(1)+" years is under two reference standard deviations, so this reading alone cannot claim faster ageing.";
  lastE={kind:"epigenetic-clock-acceleration-check",at:new Date().toISOString(),chronologicalAge:a,predictedAge:p,referenceSdYears:sd,accelerationYears:accel,zScore:z,verdict:verdict,caveat:"Teaching arithmetic only, no ageing dataset loaded. Clock acceleration must be validated against hard outcomes, adjusted for blood cell composition, and replicated across batches before it can audit any ageing intervention."};
  out.textContent="Acceleration "+accel.toFixed(1)+" years, z-score "+z.toFixed(2)+" versus the reference spread. "+verdict;
 };
 $("#clock37Export").onclick=function(){if(!lastE){$("#clock37Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-clock-check.json",JSON.stringify(lastE,null,2));};
}
})();
