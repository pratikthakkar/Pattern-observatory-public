"use strict";
/* Loop 74: neutrophil-to-lymphocyte ratio, intratumoural retention, haemoglobin reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Neutrophil-to-lymphocyte ratio checker in Evidence */
var a74f=[["nlr74Neu","Neutrophils x10^9 per litre",6],["nlr74Lym","Lymphocytes x10^9 per litre",1.5],["nlr74Cut","High ratio threshold",3]];
if(block("evidence","nlr74","<h3>Neutrophil-to-lymphocyte checker — alarm bells versus trained police</h3>"+
 '<p class="note">Teaching model: neutrophils are fast alarm responders and lymphocytes include trained police. A high ratio can signal alarm-heavy blood, but infection, steroids and stress can move it without any rogue district changing.</p>'+
 fields(a74f)+'<p><button class="btn gold" id="nlr74Run" type="button">Check ratio</button> <button class="btn ghost" id="nlr74Export" type="button">Export ratio check</button></p><div id="nlr74Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#nlr74Run").onclick=function(){
  var neu=num("#nlr74Neu"),lym=num("#nlr74Lym"),cut=num("#nlr74Cut"),out=$("#nlr74Out");
  if(![neu,lym,cut].every(isFinite)||neu<0||lym<=0||cut<=0){out.textContent="Enter neutrophils at least 0, lymphocytes above 0, and a ratio threshold above 0.";lastA=null;return;}
  var ratio=neu/lym;
  var verdict=ratio>=cut?"NLR WARNING: alarm cells dominate trained police in this model — audit infection, steroids, stress and timing before reading it as a rogue-district signal.":"Ratio sits below the chosen high threshold in this model — a calm ratio still cannot rule out hidden rogue cells.";
  lastA={kind:"neutrophil-lymphocyte-ratio-check",at:new Date().toISOString(),neutrophils:neu,lymphocytes:lym,ratio:ratio,threshold:cut,verdict:verdict,caveat:"Teaching neutrophil-to-lymphocyte ratio model, not clinical classification. Real assessment needs current guideline rules, full blood count context and clinician review. Research model only, no medical advice."};
  out.textContent="Neutrophils "+neu.toFixed(1)+" / lymphocytes "+lym.toFixed(1)+": ratio "+ratio.toFixed(1)+", threshold "+cut.toFixed(1)+". "+verdict;
 };
 $("#nlr74Export").onclick=function(){if(!lastA){$("#nlr74Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-neutrophil-lymphocyte-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Intratumoural retention checker in Simulator */
var b74f=[["ret74Dose","Injected dose mg",10],["ret74Keep","Share retained at injection percent",40],["ret74Wash","Share kept per hour percent",90],["ret74Hours","Hours after injection",12],["ret74Needed","Amount needed at target mg",2]];
if(block("simulator","ret74","<h3>Intratumoural retention checker — injected is not the same as staying</h3>"+
 '<p class="note">Synthetic model: a packet injected into the district can leak out at once and then wash away hour by hour. What matters is what remains when the audit question must act.</p>'+
 fields(b74f)+'<p><button class="btn gold" id="ret74Run" type="button">Check retention</button> <button class="btn ghost" id="ret74Export" type="button">Export retention check</button></p><div id="ret74Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#ret74Run").onclick=function(){
  var dose=num("#ret74Dose"),keep=num("#ret74Keep"),wash=num("#ret74Wash"),hours=num("#ret74Hours"),needed=num("#ret74Needed"),out=$("#ret74Out");
  if(![dose,keep,wash,hours,needed].every(isFinite)||dose<=0||keep<=0||keep>100||wash<=0||wash>100||hours<0||needed<=0){out.textContent="Enter dose and needed amount above 0, hours at least 0, and retained and kept shares above 0 and at most 100.";lastB=null;return;}
  var frac=(keep/100)*Math.pow(wash/100,hours);
  var remaining=dose*frac;
  var doseNeeded=needed/frac;
  var verdict=remaining>=needed?"Remaining amount reaches the needed level in this synthetic model — spread through the district and real clearance still need separate audit.":"RETENTION WARNING: leak plus washout compound in this model, so the injected dose overstates what stays to act.";
  lastB={kind:"intratumoural-retention-check",at:new Date().toISOString(),injectedDoseMg:dose,retainedPercent:keep,keptPerHourPercent:wash,hours:hours,remainingMg:remaining,neededMg:needed,injectedDoseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic intratumoural retention model. Real delivery needs validated imaging and biodistribution studies. Research model only, no medical advice."};
  out.textContent="Injected "+dose.toFixed(0)+" mg, "+keep.toFixed(0)+"% retained, keeping "+wash.toFixed(0)+"% per hour for "+hours.toFixed(0)+" hours leaves "+remaining.toFixed(1)+" mg of "+needed.toFixed(0)+" mg needed; injected dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#ret74Export").onclick=function(){if(!lastB){$("#ret74Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-intratumoural-retention-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Haemoglobin reserve checker in Ageing */
var c74f=[["hb74Now","Current haemoglobin g per dL",14.5],["hb74Floor","Low haemoglobin threshold g per dL",12.2],["hb74Loss","Haemoglobin loss per year",0.075]];
if(block("ageing","hb74","<h3>Haemoglobin-reserve checker — oxygen couriers thin out</h3>"+
 '<p class="note">Teaching model, no dataset claimed: haemoglobin couriers carry oxygen to every district. Treat the gap above a low threshold as oxygen-delivery reserve.</p>'+
 fields(c74f)+'<p><button class="btn gold" id="hb74Run" type="button">Check haemoglobin reserve</button> <button class="btn ghost" id="hb74Export" type="button">Export haemoglobin check</button></p><div id="hb74Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hb74Run").onclick=function(){
  var now=num("#hb74Now"),floor=num("#hb74Floor"),loss=num("#hb74Loss"),out=$("#hb74Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current haemoglobin above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, oxygen couriers reach the chosen low threshold within a planning horizon, so the cause of loss needs audit early.":"Reserve lasts many decades at this teaching loss rate — bleeding, kidney change and nutrition can still thin the couriers separately.";
  lastC={kind:"haemoglobin-reserve-check",at:new Date().toISOString(),currentGPerDl:now,thresholdGPerDl:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching haemoglobin reserve model, no dataset claimed. Real assessment needs validated laboratory testing and clinical examination. Research model only, no medical advice."};
  out.textContent="Haemoglobin "+now.toFixed(1)+" to "+floor.toFixed(1)+" g/dL at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hb74Export").onclick=function(){if(!lastC){$("#hb74Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-haemoglobin-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
