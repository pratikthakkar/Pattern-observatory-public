"use strict";
/* Loop 43: MSI/dMMR marker share, CAR-T expansion persistence, proteostasis balance. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 MSI checker in Evidence */
var m43f=[["msi43Unstable","Unstable markers",3],["msi43Tested","Markers tested",5],["msi43Purity","Tumour purity %",60]];
if(block("evidence","msi43","<h3>MSI checker — stuttering repeats when the proofreader is missing</h3>"+
 '<p class="note">Mismatch-repair (MMR) proofreaders fix copying slips in repetitive DNA stretches called microsatellites. When proofreading is lost (dMMR), repeat lengths stutter: microsatellite instability (MSI). The unstable-marker share is the audit signal — diluted by low tumour purity.</p>'+
 fields(m43f)+'<p><button class="btn gold" id="msi43Run" type="button">Check MSI share</button> <button class="btn ghost" id="msi43Export" type="button">Export MSI check</button></p><div id="msi43Out" aria-live="polite"></div>')){
 var lastM=null;
 $("#msi43Run").onclick=function(){
  var u=num("#msi43Unstable"),t=num("#msi43Tested"),p=num("#msi43Purity"),out=$("#msi43Out");
  if(![u,t,p].every(isFinite)||u<0||t<=0||u>t||p<=0||p>100){out.textContent="Enter unstable markers between 0 and markers tested, markers tested above 0, and purity between 0 and 100%.";lastM=null;return;}
  var share=u/t*100;
  var verdict=share>=30?"MSI-H SIGNAL: at least 30% of markers stutter in this model, consistent with a missing mismatch-repair proofreader — the rogue family may carry many strange badges, but badge display still needs its own audit.":(share>=10?"Indeterminate zone in this model: some stuttering, below the 30% MSI-H line — panel size, marker choice and purity decide whether this is signal or noise.":"Microsatellite-stable pattern in this model: repeats look steady, so proofreader loss is not supported by this panel alone.");
  if(p<20&&share<30)verdict+=" LOW-PURITY WARNING: at under 20% tumour purity, good-cell DNA can dilute the stutter below detection, so a stable result cannot clear the proofreader.";
  lastM={kind:"msi-dmmr-check",at:new Date().toISOString(),unstableMarkers:u,markersTested:t,tumourPurityPercent:p,unstableSharePercent:share,verdict:verdict,caveat:"MSI cutoffs and marker panels differ by assay and cancer type; low purity dilutes signal, and MSI status alone does not prove neoantigen display or treatment benefit. Research audit only, not treatment advice."};
  out.textContent="Unstable share "+share.toFixed(1)+"% ("+u.toFixed(0)+" of "+t.toFixed(0)+" markers) at "+p.toFixed(0)+"% purity. "+verdict;
 };
 $("#msi43Export").onclick=function(){if(!lastM){$("#msi43Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-msi-check.json",JSON.stringify(lastM,null,2));};
}
/* 2 CAR-T persistence checker in Simulator */
var c43f=[["car43Infused","Infused engineered cells",100000000],["car43Expansion","Peak expansion fold",100],["car43HalfLife","Persistence half-life days",14],["car43Threshold","Effective threshold cells",1000000000]];
if(block("simulator","car43","<h3>CAR-T persistence checker — trained police that multiply then fade</h3>"+
 '<p class="note">Synthetic model: engineered T cells are infused, multiply to a peak, then fade with a half-life. What matters for observability is not the infusion number but how long the patrol stays above an effective threshold.</p>'+
 fields(c43f)+'<p><button class="btn gold" id="car43Run" type="button">Check CAR-T persistence</button> <button class="btn ghost" id="car43Export" type="button">Export CAR-T check</button></p><div id="car43Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#car43Run").onclick=function(){
  var inf=num("#car43Infused"),exp=num("#car43Expansion"),hl=num("#car43HalfLife"),thr=num("#car43Threshold"),out=$("#car43Out");
  if(![inf,exp,hl,thr].every(isFinite)||inf<=0||exp<=0||hl<=0||thr<=0){out.textContent="Enter infused cells, expansion fold, half-life days and threshold cells all above 0.";lastC=null;return;}
  var peak=inf*exp,days=peak>thr?hl*Math.log2(peak/thr):0;
  var verdict=peak<=thr?"PERSISTENCE WARNING: the peak itself never reaches the effective threshold in this model, so the patrol is too small from the start — expansion or dose, not patience, is the missing audit variable.":(days<30?"PERSISTENCE WARNING: the patrol falls below threshold within a month of peak in this model, leaving hidden rogue cells unobserved after the fade.":"The patrol stays above threshold for over a month after peak in this model — long enough to matter, but exhaustion and badge loss can still blind it before numbers fade.");
  lastC={kind:"car-t-persistence-check",at:new Date().toISOString(),infusedCells:inf,expansionFold:exp,halfLifeDays:hl,thresholdCells:thr,peakCells:peak,daysAboveThresholdAfterPeak:days,verdict:verdict,caveat:"Synthetic exponential fade after peak only. Real persistence depends on construct, exhaustion, antigen burden and host factors; cell count above a threshold does not prove rogue-cell killing. Research model only."};
  out.textContent="Peak "+peak.toExponential(2)+" cells, above threshold for "+days.toFixed(1)+" days after peak. "+verdict;
 };
 $("#car43Export").onclick=function(){if(!lastC){$("#car43Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-car-t-persistence-check.json",JSON.stringify(lastC,null,2));};
}
/* 3 Proteostasis checker in Ageing */
var p43f=[["pro43Production","Damaged-protein production units/day",100],["pro43Clearance","Clearance % per day",2],["pro43Current","Current aggregate load units",1000],["pro43Threshold","Dysfunction threshold units",4000]];
if(block("ageing","pro43","<h3>Proteostasis checker — the cleanup crew falls behind</h3>"+
 '<p class="note">Teaching model, no dataset claimed: cells constantly produce damaged proteins and clear them by chaperones, proteasomes and autophagy — proteostasis. Ageing tilts the balance: production continues while clearance slows, so aggregate load climbs toward a steady state.</p>'+
 fields(p43f)+'<p><button class="btn gold" id="pro43Run" type="button">Check proteostasis balance</button> <button class="btn ghost" id="pro43Export" type="button">Export proteostasis check</button></p><div id="pro43Out" aria-live="polite"></div>')){
 var lastP=null;
 $("#pro43Run").onclick=function(){
  var prod=num("#pro43Production"),clr=num("#pro43Clearance"),cur=num("#pro43Current"),thr=num("#pro43Threshold"),out=$("#pro43Out");
  if(![prod,clr,cur,thr].every(isFinite)||prod<=0||clr<=0||clr>100||cur<0||thr<=0){out.textContent="Enter production above 0, clearance between 0 and 100% per day, current load at least 0, and threshold above 0.";lastP=null;return;}
  var k=clr/100,ss=prod/k,days=null;
  if(cur>=thr)days=0;else if(ss>thr)days=-Math.log((ss-thr)/(ss-cur))/k;
  var verdict=days===null?"Clearance wins in this model: the steady-state load stays below the dysfunction threshold, so aggregates plateau before they poison the cell city.":(days===0?"PROTEOSTASIS WARNING: current load already sits at or above the dysfunction threshold in this model — the cleanup crew is already behind.":"PROTEOSTASIS WARNING: production outruns clearance in this model and load crosses the dysfunction threshold in about "+days.toFixed(1)+" days unless clearance is restored.");
  lastP={kind:"proteostasis-balance-check",at:new Date().toISOString(),productionPerDay:prod,clearancePercentPerDay:clr,currentLoad:cur,thresholdLoad:thr,steadyStateLoad:ss,daysToThreshold:days,verdict:verdict,caveat:"Teaching model with constant production and first-order clearance, no dataset claimed. Real proteostasis is tissue-specific and regulated; load units are illustrative, not a clinical measure."};
  out.textContent="Steady-state load "+ss.toFixed(0)+" units vs threshold "+thr.toFixed(0)+(days===null?", never crossed.":", crossed in "+days.toFixed(1)+" days.")+" "+verdict;
 };
 $("#pro43Export").onclick=function(){if(!lastP){$("#pro43Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-proteostasis-check.json",JSON.stringify(lastP,null,2));};
}
})();
