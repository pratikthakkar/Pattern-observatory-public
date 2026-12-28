"use strict";
/* Loop 59: perineural invasion, prodrug activation, balance reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Perineural invasion checker in Evidence */
var a59f=[["pni59Examined","Nerves examined",20],["pni59Invaded","Nerves invaded",6],["pni59Cut","High-invasion threshold percent",10]];
if(block("evidence","pni59","<h3>Perineural invasion checker — rogue cells use the nerve road</h3>"+
 '<p class="note">Teaching model: count how many examined nerves contain rogue cells. A nerve can be both a road out of the neighbourhood and a hiding place beside the main mass, so presence and share both matter.</p>'+
 fields(a59f)+'<p><button class="btn gold" id="pni59Run" type="button">Check perineural invasion</button> <button class="btn ghost" id="pni59Export" type="button">Export invasion check</button></p><div id="pni59Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#pni59Run").onclick=function(){
  var examined=num("#pni59Examined"),invaded=num("#pni59Invaded"),cut=num("#pni59Cut"),out=$("#pni59Out");
  if(![examined,invaded,cut].every(isFinite)||examined<=0||invaded<0||invaded>examined||cut<=0||cut>100){out.textContent="Enter nerves examined above 0, invaded nerves from 0 to no more than examined, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*invaded/examined;
  var verdict=pct>=cut?"PERINEURAL WARNING: a substantial share of examined nerves contain rogue cells in this model, so the visible mass may not mark the full edge of the rogue neighbourhood.":"Invaded-nerve share sits below the chosen high threshold in this model — one involved nerve can still matter, and sampling decides which roads were inspected.";
  lastA={kind:"perineural-invasion-check",at:new Date().toISOString(),nervesExamined:examined,nervesInvaded:invaded,invadedPercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching invaded-nerve share model, not clinical classification. Real assessment needs current guideline rules, tumour type, nerve calibre, distance, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Invaded nerves "+invaded.toFixed(0)+" of "+examined.toFixed(0)+" ("+pct.toFixed(1)+"%), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#pni59Export").onclick=function(){if(!lastA){$("#pni59Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-perineural-invasion-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Prodrug activation checker in Simulator */
var b59f=[["pro59Dose","Inactive packet dose mg",100],["pro59Tumour","Tumour activation percent",30],["pro59Normal","Normal-tissue activation percent",5],["pro59Need","Active amount needed in tumour mg",40]];
if(block("simulator","pro59","<h3>Prodrug activation checker — the packet wakes only at the address</h3>"+
 '<p class="note">Synthetic model: send a sleeping packet everywhere, then let a rogue-neighbourhood enzyme wake it. Selectivity is the ratio of waking rates, but the tumour still needs enough active packet in absolute amount.</p>'+
 fields(b59f)+'<p><button class="btn gold" id="pro59Run" type="button">Check activation</button> <button class="btn ghost" id="pro59Export" type="button">Export activation check</button></p><div id="pro59Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#pro59Run").onclick=function(){
  var dose=num("#pro59Dose"),tumour=num("#pro59Tumour"),normal=num("#pro59Normal"),need=num("#pro59Need"),out=$("#pro59Out");
  if(![dose,tumour,normal,need].every(isFinite)||dose<=0||need<=0||tumour<=0||tumour>100||normal<=0||normal>100){out.textContent="Enter dose and needed active amount above 0, with tumour and normal activation percents above 0 and at most 100.";lastB=null;return;}
  var activeTumour=dose*tumour/100,activeNormal=dose*normal/100,selectivity=tumour/normal,doseNeeded=need/(tumour/100);
  var verdict=activeTumour<need?"ACTIVATION WARNING: the waking ratio may look selective, yet too little packet wakes inside the rogue neighbourhood in this model to clear the needed bar.":"Active tumour amount clears the needed bar in this model — normal-tissue waking, enzyme variation and packet delivery still decide safety and coverage.";
  lastB={kind:"prodrug-activation-check",at:new Date().toISOString(),doseMg:dose,tumourActivationPercent:tumour,normalActivationPercent:normal,activeTumourMg:activeTumour,activeNormalMg:activeNormal,selectivityRatio:selectivity,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic activation-ratio model. Real prodrug behaviour needs enzyme distribution, transport, clearance, bystander spread and toxicity. Research model only, no treatment advice."};
  out.textContent="Active packet "+activeTumour.toFixed(1)+" mg in tumour of "+need.toFixed(0)+" mg needed, "+activeNormal.toFixed(1)+" mg in normal tissue, selectivity "+selectivity.toFixed(1)+"x, dose needed "+doseNeeded.toFixed(0)+" mg at this activation rate. "+verdict;
 };
 $("#pro59Export").onclick=function(){if(!lastB){$("#pro59Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-prodrug-activation-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Balance reserve checker in Ageing */
var c59f=[["bal59Now","Single-leg stance now seconds",20],["bal59Floor","Concern threshold seconds",5],["bal59Loss","Yearly loss seconds",0.5]];
if(block("ageing","bal59","<h3>Balance reserve checker — standing on one leg is a system test</h3>"+
 '<p class="note">Teaching model, no dataset claimed: single-leg stance time falls by a fixed amount each year. Muscle, joints, vision, inner ear and nerves all report into this one simple timer.</p>'+
 fields(c59f)+'<p><button class="btn gold" id="bal59Run" type="button">Check balance reserve</button> <button class="btn ghost" id="bal59Export" type="button">Export balance check</button></p><div id="bal59Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#bal59Run").onclick=function(){
  var now=num("#bal59Now"),floor=num("#bal59Floor"),loss=num("#bal59Loss"),out=$("#bal59Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter current stance seconds above 0, threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: balance reaches the concern line within about three decades in this model, so strength, practice and vision checks are fall protection, not extras.":"Reserve lasts many decades at this loss rate in this model — illness, injury or inactivity can spend years of reserve at once.";
  lastC={kind:"balance-reserve-check",at:new Date().toISOString(),stanceSecondsNow:now,thresholdSeconds:floor,yearlyLossSeconds:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching linear-loss model, no ageing dataset claimed. Real assessment needs strength, joints, vision, vestibular function, medicines and fall history. Research model only, no medical advice."};
  out.textContent="Single-leg stance "+now.toFixed(1)+" to "+floor.toFixed(1)+" seconds in about "+years.toFixed(1)+" years at this loss rate. "+verdict;
 };
 $("#bal59Export").onclick=function(){if(!lastC){$("#bal59Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-balance-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
