"use strict";
/* Loop 61: lymphovascular invasion, transporter uptake, sleep-efficiency reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lymphovascular invasion checker in Evidence */
var a61f=[["lvi61Invaded","Invaded vessels",8],["lvi61Examined","Examined vessels",20],["lvi61Cut","High-invasion threshold percent",20]];
if(block("evidence","lvi61","<h3>Lymphovascular invasion checker — rogue cells found the river gates</h3>"+
 '<p class="note">Teaching model: count vessels with rogue cells inside against vessels examined. A high share means many gates into blood and lymph roads are already breached, so hidden travellers deserve as much attention as the home district.</p>'+
 fields(a61f)+'<p><button class="btn gold" id="lvi61Run" type="button">Check vessel invasion</button> <button class="btn ghost" id="lvi61Export" type="button">Export vessel check</button></p><div id="lvi61Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lvi61Run").onclick=function(){
  var invaded=num("#lvi61Invaded"),examined=num("#lvi61Examined"),cut=num("#lvi61Cut"),out=$("#lvi61Out");
  if(![invaded,examined,cut].every(isFinite)||examined<=0||invaded<0||invaded>examined||cut<=0||cut>100){out.textContent="Enter examined vessels above 0, invaded vessels from 0 to no more than examined, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*invaded/examined;
  var verdict=pct>=cut?"VESSEL-INVASION WARNING: many river gates are breached in this model, so an audit that only clears the home district may miss rogue travellers already on blood or lymph roads.":"Invaded share sits below the chosen high threshold in this model — one sampled district can still miss a breached gate elsewhere in the neighbourhood.";
  lastA={kind:"lymphovascular-invasion-check",at:new Date().toISOString(),invadedVessels:invaded,examinedVessels:examined,invadedPercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching vessel-invasion model, not clinical classification. Real assessment needs current guideline rules, tumour type, sampling, vessel identification and pathologist review. Research model only, no medical advice."};
  out.textContent="Invaded vessels "+invaded.toFixed(0)+" of "+examined.toFixed(0)+" ("+pct.toFixed(1)+"%), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#lvi61Export").onclick=function(){if(!lastA){$("#lvi61Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lymphovascular-invasion-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Transporter uptake checker in Simulator */
var b61f=[["upt61Outside","Outside packet concentration nM",100],["upt61In","Uptake transporter rate",2],["upt61OutRate","Efflux transporter rate",6],["upt61Met","Inside breakdown rate",2],["upt61Need","Inside concentration needed nM",50]];
if(block("simulator","upt61","<h3>Transporter uptake checker — the gate crew decides who enters</h3>"+
 '<p class="note">Synthetic model: uptake transporters pull packets into the rogue cell while efflux gates and breakdown remove them. Outside concentration alone can look generous while the inside room stays almost empty.</p>'+
 fields(b61f)+'<p><button class="btn gold" id="upt61Run" type="button">Check transporter balance</button> <button class="btn ghost" id="upt61Export" type="button">Export transporter check</button></p><div id="upt61Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#upt61Run").onclick=function(){
  var outside=num("#upt61Outside"),inn=num("#upt61In"),outRate=num("#upt61OutRate"),met=num("#upt61Met"),need=num("#upt61Need"),out=$("#upt61Out");
  if(![outside,inn,outRate,met,need].every(isFinite)||outside<0||inn<=0||outRate<0||met<0||need<=0){out.textContent="Enter outside concentration at least 0, uptake rate above 0, efflux and breakdown rates at least 0, and needed inside concentration above 0.";lastB=null;return;}
  var inside=outside*inn/(inn+outRate+met),outsideNeeded=need*(inn+outRate+met)/inn;
  var verdict=inside>=need?"Inside concentration clears the needed bar in this synthetic gate-crew model — free fraction, target binding and sanctuary districts still need separate audits.":"TRANSPORTER WARNING: efflux and breakdown outvote uptake in this model, so raising outside dose may mostly feed the gates rather than fill the rogue room.";
  lastB={kind:"transporter-uptake-check",at:new Date().toISOString(),outsideNm:outside,uptakeRate:inn,effluxRate:outRate,breakdownRate:met,insideNm:inside,neededInsideNm:need,outsideNeededNm:outsideNeeded,verdict:verdict,caveat:"Synthetic transporter-balance model. Real intracellular exposure needs transporter expression, saturation, free fraction, metabolism, tissue delivery and measured concentrations. Research model only, no medical advice."};
  out.textContent="Inside concentration "+inside.toFixed(1)+" nM of "+need.toFixed(1)+" nM needed; outside needed "+outsideNeeded.toFixed(0)+" nM. "+verdict;
 };
 $("#upt61Export").onclick=function(){if(!lastB){$("#upt61Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-transporter-uptake-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Sleep-efficiency reserve checker in Ageing */
var c61f=[["sle61Now","Current sleep efficiency percent",88],["sle61Floor","Low-efficiency threshold percent",80],["sle61Loss","Efficiency loss points per year",0.25]];
if(block("ageing","sle61","<h3>Sleep-efficiency reserve checker — the night repair shift</h3>"+
 '<p class="note">Teaching model, no dataset claimed: sleep efficiency is the share of time in bed actually spent asleep. Treat the gap above a low threshold as reserve for the night repair shift, then ask how fast yearly loss spends it.</p>'+
 fields(c61f)+'<p><button class="btn gold" id="sle61Run" type="button">Check sleep reserve</button> <button class="btn ghost" id="sle61Export" type="button">Export sleep check</button></p><div id="sle61Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sle61Run").onclick=function(){
  var now=num("#sle61Now"),floor=num("#sle61Floor"),loss=num("#sle61Loss"),out=$("#sle61Out");
  if(![now,floor,loss].every(isFinite)||now<=0||now>100||floor<0||floor>=now||loss<=0){out.textContent="Enter current efficiency above 0 and at most 100, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the night repair shift reaches the chosen low threshold within a planning horizon, so protecting sleep quality is protecting platform maintenance.":"Reserve lasts many decades at this teaching loss rate — illness, pain, medicines and schedule can still change the slope.";
  lastC={kind:"sleep-efficiency-reserve-check",at:new Date().toISOString(),currentPercent:now,thresholdPercent:floor,lossPointsPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching sleep-reserve model, no dataset claimed. Real sleep assessment needs duration, timing, disorders, medicines, health context and validated measurement. Research model only, no medical advice."};
  out.textContent="Sleep efficiency "+now.toFixed(1)+"% to "+floor.toFixed(1)+"% at "+loss.toFixed(2)+" points/year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sle61Export").onclick=function(){if(!lastC){$("#sle61Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-sleep-efficiency-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
