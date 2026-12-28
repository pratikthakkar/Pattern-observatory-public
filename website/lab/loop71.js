"use strict";
/* Loop 71: Treg share, freeze-thaw viability, wound-healing reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Treg share checker in Evidence */
var a71f=[["treg71Treg","Regulatory T cells counted",90],["treg71Total","Total CD4 T cells counted",300],["treg71Cut","High Treg share threshold percent",20]];
if(block("evidence","treg71","<h3>Treg checker — brake officers among the police</h3>"+
 '<p class="note">Teaching model: regulatory T cells (Tregs) are brake officers who stop immune police attacking good cities. A rogue district that recruits many brakes can mute a real badge response.</p>'+
 fields(a71f)+'<p><button class="btn gold" id="treg71Run" type="button">Check brake share</button> <button class="btn ghost" id="treg71Export" type="button">Export Treg check</button></p><div id="treg71Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#treg71Run").onclick=function(){
  var treg=num("#treg71Treg"),tot=num("#treg71Total"),cut=num("#treg71Cut"),out=$("#treg71Out");
  if(![treg,tot,cut].every(isFinite)||treg<0||tot<=0||treg>tot||cut<=0||cut>100){out.textContent="Enter Treg count at least 0 and no more than total CD4 T cells, total above 0, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*treg/tot;
  var verdict=share>=cut?"TREG WARNING: brake officers form a high share of this CD4 sample in the model, so weak killing may reflect braking, not missing badges.":"Treg share sits below the chosen high threshold in this model — one sampled field still cannot rule out brake-rich districts elsewhere.";
  lastA={kind:"treg-share-check",at:new Date().toISOString(),tregCount:treg,totalCd4Cells:tot,tregSharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching Treg-share model, not clinical classification. Real assessment needs current guideline rules, validated markers, gating and pathologist review. Research model only, no medical advice."};
  out.textContent="Tregs "+treg.toFixed(0)+" of "+tot.toFixed(0)+" CD4 T cells: Treg share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#treg71Export").onclick=function(){if(!lastA){$("#treg71Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-treg-share-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Freeze-thaw viability checker in Simulator */
var b71f=[["cryo71Start","Starting viable cells",1000000000],["cryo71Survive","Survival per freeze-thaw percent",85],["cryo71Cycles","Freeze-thaw cycles",3],["cryo71Needed","Viable cells needed",800000000]];
if(block("simulator","cryo71","<h3>Freeze-thaw checker — frozen couriers lose passengers</h3>"+
 '<p class="note">Synthetic model: cell packets frozen for transport lose viable passengers at every thaw, and losses compound. Counting cells before freezing can overstate the force that actually arrives.</p>'+
 fields(b71f)+'<p><button class="btn gold" id="cryo71Run" type="button">Check arriving cells</button> <button class="btn ghost" id="cryo71Export" type="button">Export freeze-thaw check</button></p><div id="cryo71Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#cryo71Run").onclick=function(){
  var start=num("#cryo71Start"),surv=num("#cryo71Survive"),cycles=num("#cryo71Cycles"),needed=num("#cryo71Needed"),out=$("#cryo71Out");
  if(![start,surv,cycles,needed].every(isFinite)||start<=0||surv<=0||surv>100||cycles<0||needed<=0){out.textContent="Enter starting and needed cells above 0, survival percent above 0 and at most 100, and cycles at least 0.";lastB=null;return;}
  var keep=Math.pow(surv/100,cycles),arrive=start*keep,startNeeded=needed/keep;
  var verdict=arrive>=needed?"Arriving viable cells reach the needed force in this synthetic model — post-thaw function, identity and sterility still need separate audit.":"FREEZE-THAW WARNING: compounding thaw losses leave too few viable couriers in this model, so the pre-freeze count is a misleading success signal.";
  lastB={kind:"freeze-thaw-viability-check",at:new Date().toISOString(),startingViableCells:start,survivalPercentPerCycle:surv,cycles:cycles,arrivingViableCells:arrive,neededViableCells:needed,startingCellsNeeded:startNeeded,verdict:verdict,caveat:"Synthetic freeze-thaw viability model. Real cell products need validated cryopreservation, post-thaw viability and potency assays. Research model only, no medical advice."};
  out.textContent=start.toExponential(2)+" viable cells at "+surv.toFixed(0)+"% survival over "+cycles.toFixed(0)+" cycles arrives as "+arrive.toExponential(2)+" of "+needed.toExponential(2)+" needed; starting cells needed "+startNeeded.toExponential(2)+". "+verdict;
 };
 $("#cryo71Export").onclick=function(){if(!lastB){$("#cryo71Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-freeze-thaw-viability-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Wound-healing reserve checker in Ageing */
var c71f=[["wound71Now","Current wound closure mm per day",1.2],["wound71Floor","Slow closure threshold mm per day",0.6],["wound71Loss","Closure loss per year mm per day",0.02]];
if(block("ageing","wound71","<h3>Wound-healing reserve checker — the repair crew slows</h3>"+
 '<p class="note">Teaching model, no dataset claimed: closing a wound is a repair crew rebuilding a breached city wall. Treat the gap above a slow-closure threshold as wound-healing reserve.</p>'+
 fields(c71f)+'<p><button class="btn gold" id="wound71Run" type="button">Check healing reserve</button> <button class="btn ghost" id="wound71Export" type="button">Export wound check</button></p><div id="wound71Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#wound71Run").onclick=function(){
  var now=num("#wound71Now"),floor=num("#wound71Floor"),loss=num("#wound71Loss"),out=$("#wound71Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current closure rate above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, wall repair reaches the chosen slow threshold within a planning horizon, so healing checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — diabetes, circulation and infection can still slow repair separately.";
  lastC={kind:"wound-healing-reserve-check",at:new Date().toISOString(),currentClosureMmPerDay:now,thresholdMmPerDay:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching wound-healing reserve model, no dataset claimed. Real assessment needs validated functional measures and clinical examination. Research model only, no medical advice."};
  out.textContent="Closure "+now.toFixed(2)+" to "+floor.toFixed(2)+" mm per day at "+loss.toFixed(3)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#wound71Export").onclick=function(){if(!lastC){$("#wound71Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-wound-healing-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
