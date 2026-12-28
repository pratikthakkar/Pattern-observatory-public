"use strict";
/* Loop 72: exhausted T-cell share, cold-chain potency, nerve-conduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Exhausted T-cell checker in Evidence */
var a72f=[["exh72Exh","Exhausted PD-1+TIM3+ CD8 T cells counted",120],["exh72Total","Total CD8 T cells counted",300],["exh72Cut","High exhausted share threshold percent",30]];
if(block("evidence","exh72","<h3>Exhausted T-cell checker — tired police at the gate</h3>"+
 '<p class="note">Teaching model: CD8 police who carry both PD-1 and TIM3 badges may be worn down by a long siege. Counting police present is not the same as counting police still able to act.</p>'+
 fields(a72f)+'<p><button class="btn gold" id="exh72Run" type="button">Check exhausted share</button> <button class="btn ghost" id="exh72Export" type="button">Export exhausted check</button></p><div id="exh72Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#exh72Run").onclick=function(){
  var exh=num("#exh72Exh"),tot=num("#exh72Total"),cut=num("#exh72Cut"),out=$("#exh72Out");
  if(![exh,tot,cut].every(isFinite)||exh<0||tot<=0||exh>tot||cut<=0||cut>100){out.textContent="Enter exhausted count at least 0 and no more than total CD8 T cells, total above 0, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*exh/tot;
  var verdict=share>=cut?"EXHAUSTION WARNING: tired police form a high share of this CD8 sample in the model, so presence alone overstates the working force.":"Exhausted share sits below the chosen high threshold in this model — one sampled field still cannot rule out exhausted districts elsewhere.";
  lastA={kind:"exhausted-tcell-share-check",at:new Date().toISOString(),exhaustedCount:exh,totalCd8Cells:tot,exhaustedSharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching exhausted T-cell model, not clinical classification. Real assessment needs current guideline rules, validated markers, gating and pathologist review. Research model only, no medical advice."};
  out.textContent="Exhausted "+exh.toFixed(0)+" of "+tot.toFixed(0)+" CD8 T cells: exhausted share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#exh72Export").onclick=function(){if(!lastA){$("#exh72Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-exhausted-tcell-share-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Cold-chain potency checker in Simulator */
var b72f=[["cold72Keep","Potency kept per warm hour percent",98],["cold72Hours","Warm excursion hours",24],["cold72Needed","Potency needed percent",80]];
if(block("simulator","cold72","<h3>Cold-chain checker — the icebox leaks potency</h3>"+
 '<p class="note">Synthetic model: a packet that must stay cold loses a share of its remaining potency every warm hour, and losses compound. The label dose is not the dose that arrives.</p>'+
 fields(b72f)+'<p><button class="btn gold" id="cold72Run" type="button">Check arriving potency</button> <button class="btn ghost" id="cold72Export" type="button">Export cold-chain check</button></p><div id="cold72Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cold72Run").onclick=function(){
  var keep=num("#cold72Keep"),hours=num("#cold72Hours"),needed=num("#cold72Needed"),out=$("#cold72Out");
  if(![keep,hours,needed].every(isFinite)||keep<=0||keep>100||hours<0||needed<=0||needed>100){out.textContent="Enter potency kept per warm hour above 0 and at most 100, warm hours at least 0, and potency needed above 0 and at most 100.";lastB=null;return;}
  var arrive=100*Math.pow(keep/100,hours);
  var maxHours=keep>=100?"unbounded":(Math.log(needed/100)/Math.log(keep/100)).toFixed(1);
  var verdict=arrive>=needed?"Arriving potency reaches the needed level in this synthetic model — identity, sterility and real stability data still need separate audit.":"COLD-CHAIN WARNING: compounding warm-hour losses leave too little potency in this model, so the shipped dose is a misleading success signal.";
  lastB={kind:"cold-chain-potency-check",at:new Date().toISOString(),potencyKeptPercentPerWarmHour:keep,warmHours:hours,arrivingPotencyPercent:arrive,neededPotencyPercent:needed,maxWarmHours:maxHours,verdict:verdict,caveat:"Synthetic cold-chain potency model. Real products need validated stability studies and temperature monitoring. Research model only, no medical advice."};
  out.textContent="Keeping "+keep.toFixed(1)+"% potency per warm hour over "+hours.toFixed(0)+" hours arrives at "+arrive.toFixed(1)+"% of "+needed.toFixed(0)+"% needed; max warm hours "+maxHours+". "+verdict;
 };
 $("#cold72Export").onclick=function(){if(!lastB){$("#cold72Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cold-chain-potency-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Nerve-conduction reserve checker in Ageing */
var c72f=[["nerve72Now","Current conduction velocity m per second",50],["nerve72Floor","Slow conduction threshold m per second",40],["nerve72Loss","Velocity loss per year m per second",0.33]];
if(block("ageing","nerve72","<h3>Nerve-conduction reserve checker — signals slow on old wires</h3>"+
 '<p class="note">Teaching model, no dataset claimed: nerves are the city signal wires, and messages travel slower as insulation thins. Treat the gap above a slow-conduction threshold as nerve-conduction reserve.</p>'+
 fields(c72f)+'<p><button class="btn gold" id="nerve72Run" type="button">Check nerve reserve</button> <button class="btn ghost" id="nerve72Export" type="button">Export nerve check</button></p><div id="nerve72Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#nerve72Run").onclick=function(){
  var now=num("#nerve72Now"),floor=num("#nerve72Floor"),loss=num("#nerve72Loss"),out=$("#nerve72Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current velocity above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, signal wires reach the chosen slow threshold within a planning horizon, so conduction checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — diabetes, vitamin deficiency and compression can still slow wires separately.";
  lastC={kind:"nerve-conduction-reserve-check",at:new Date().toISOString(),currentVelocityMPerSecond:now,thresholdMPerSecond:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching nerve-conduction reserve model, no dataset claimed. Real assessment needs validated nerve studies and clinical examination. Research model only, no medical advice."};
  out.textContent="Velocity "+now.toFixed(1)+" to "+floor.toFixed(1)+" m per second at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#nerve72Export").onclick=function(){if(!lastC){$("#nerve72Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-nerve-conduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
