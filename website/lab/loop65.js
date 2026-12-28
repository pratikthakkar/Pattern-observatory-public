"use strict";
/* Loop 65: proliferation-apoptosis balance, oncolytic virus burst, saliva-flow reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Proliferation-apoptosis balance checker in Evidence */
var a65f=[["bal65Dividing","Dividing cells counted",180],["bal65Dying","Dying (apoptotic) cells counted",30],["bal65Counted","Total cells counted",1000],["bal65Cut","High dividing-to-dying ratio threshold",3]];
if(block("evidence","bal65","<h3>Proliferation–apoptosis balance checker — births versus clean deaths</h3>"+
 '<p class="note">Teaching model: a rogue district grows when cell births outrun clean, programmed deaths. Counting only division is half the ledger; the ratio shows whether death still balances birth.</p>'+
 fields(a65f)+'<p><button class="btn gold" id="bal65Run" type="button">Check birth–death balance</button> <button class="btn ghost" id="bal65Export" type="button">Export balance check</button></p><div id="bal65Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#bal65Run").onclick=function(){
  var dividing=num("#bal65Dividing"),dying=num("#bal65Dying"),counted=num("#bal65Counted"),cut=num("#bal65Cut"),out=$("#bal65Out");
  if(![dividing,dying,counted,cut].every(isFinite)||dividing<0||dying<0||counted<=0||dividing>counted||dying>counted||Math.floor(dividing)!==dividing||Math.floor(dying)!==dying||Math.floor(counted)!==counted||cut<=0){out.textContent="Enter whole dividing and dying counts no more than the total counted, total above 0, and ratio threshold above 0.";lastA=null;return;}
  var ratio=dying>0?dividing/dying:Infinity;
  var netPct=100*(dividing-dying)/counted;
  var verdict=ratio>=cut?"NET GROWTH WARNING: births far outrun clean deaths in this model, so the district expands even if each single count looks modest; death-refusal needs its own audit.":"Births and clean deaths sit closer to balance in this model — a snapshot ratio still cannot show which rogue families are expanding.";
  lastA={kind:"proliferation-apoptosis-balance-check",at:new Date().toISOString(),dividingCells:dividing,dyingCells:dying,totalCounted:counted,dividingToDyingRatio:isFinite(ratio)?ratio:null,netPercentPoints:netPct,ratioThreshold:cut,verdict:verdict,caveat:"Teaching proliferation-apoptosis balance model, not clinical classification. Real assessment needs current guideline rules, validated markers, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Dividing "+dividing.toFixed(0)+" versus dying "+dying.toFixed(0)+" of "+counted.toFixed(0)+" counted: ratio "+(isFinite(ratio)?ratio.toFixed(1)+"x":"unbounded (no deaths counted)")+", net "+netPct.toFixed(1)+" percentage points, threshold "+cut.toFixed(1)+"x. "+verdict;
 };
 $("#bal65Export").onclick=function(){if(!lastA){$("#bal65Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-proliferation-apoptosis-balance-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Oncolytic virus burst checker in Simulator */
var b65f=[["vir65Infected","Rogue cells infected first",1000000],["vir65Burst","New virus particles per infected cell",500],["vir65Success","Particles that infect a new rogue cell percent",1],["vir65Rogue","Rogue cells",1000000000],["vir65Days","Days before immune clearance",3],["vir65Gen","Days per virus generation",1]];
if(block("simulator","vir65","<h3>Oncolytic-virus burst checker — one infected house, many sparks</h3>"+
 '<p class="note">Synthetic model: an oncolytic virus turns each infected rogue cell into a spark factory. Burst size times successful infections sets amplification, but immune clearance closes the window.</p>'+
 fields(b65f)+'<p><button class="btn gold" id="vir65Run" type="button">Check spark amplification</button> <button class="btn ghost" id="vir65Export" type="button">Export virus check</button></p><div id="vir65Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#vir65Run").onclick=function(){
  var infected=num("#vir65Infected"),burst=num("#vir65Burst"),success=num("#vir65Success"),rogue=num("#vir65Rogue"),days=num("#vir65Days"),gen=num("#vir65Gen"),out=$("#vir65Out");
  if(![infected,burst,success,rogue,days,gen].every(isFinite)||infected<=0||burst<=0||success<0||success>100||rogue<=0||infected>rogue||days<=0||gen<=0){out.textContent="Enter infected and rogue cells above 0 with infected no more than rogue, burst above 0, success percent from 0 to 100, and days and generation length above 0.";lastB=null;return;}
  var amp=burst*success/100;
  var gens=Math.floor(days/gen);
  var reached=Math.min(rogue,infected*Math.pow(amp,gens));
  var reachedPct=100*reached/rogue;
  var verdict=reachedPct>=90?"Sparks cover the rogue district inside the clearance window in this synthetic model — selectivity for rogue over good cells still needs separate audit.":"VIRUS WARNING: amplification inside the clearance window reaches only part of the rogue district in this model; burst size, infection success and time multiply together.";
  lastB={kind:"oncolytic-virus-burst-check",at:new Date().toISOString(),initiallyInfected:infected,burstSize:burst,infectionSuccessPercent:success,amplificationPerGeneration:amp,generationsInWindow:gens,rogueCells:rogue,reachedCells:reached,reachedPercent:reachedPct,verdict:verdict,caveat:"Synthetic oncolytic-virus burst model. Real spread needs receptor entry, antiviral defences, neutralising antibodies, delivery and measured replication. Research model only, no medical advice."};
  out.textContent="Amplification "+amp.toFixed(1)+"x per generation over "+gens.toFixed(0)+" generations reaches "+reachedPct.toFixed(1)+"% of rogue cells ("+Math.round(reached).toLocaleString("en-US")+" cells). "+verdict;
 };
 $("#vir65Export").onclick=function(){if(!lastB){$("#vir65Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-oncolytic-virus-burst-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Saliva-flow reserve checker in Ageing */
var c65f=[["sal65Now","Current saliva flow mL per minute",0.45],["sal65Floor","Low-flow threshold mL per minute",0.2],["sal65Loss","Flow loss per year",0.008]];
if(block("ageing","sal65","<h3>Saliva-flow reserve checker — the mouth river runs thinner</h3>"+
 '<p class="note">Teaching model, no dataset claimed: saliva is a quiet river that protects teeth, taste and swallowing. Treat the gap above a low-flow threshold as reserve for the mouth platform.</p>'+
 fields(c65f)+'<p><button class="btn gold" id="sal65Run" type="button">Check saliva reserve</button> <button class="btn ghost" id="sal65Export" type="button">Export saliva check</button></p><div id="sal65Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sal65Run").onclick=function(){
  var now=num("#sal65Now"),floor=num("#sal65Floor"),loss=num("#sal65Loss"),out=$("#sal65Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current flow above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the mouth river reaches the chosen low-flow threshold within a planning horizon, so dry-mouth checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — medicines, dehydration and gland illness can still move the reading suddenly.";
  lastC={kind:"saliva-flow-reserve-check",at:new Date().toISOString(),currentFlowMlPerMin:now,thresholdFlowMlPerMin:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching saliva-flow reserve model, no dataset claimed. Real assessment needs measured flow, medicine, hydration and gland context. Research model only, no medical advice."};
  out.textContent="Saliva flow "+now.toFixed(2)+" to "+floor.toFixed(2)+" mL/min at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sal65Export").onclick=function(){if(!lastC){$("#sal65Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-saliva-flow-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
