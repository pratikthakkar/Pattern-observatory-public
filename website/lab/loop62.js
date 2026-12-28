"use strict";
/* Loop 62: extranodal extension, receptor recycling, olfactory reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Extranodal extension checker in Evidence */
var a62f=[["ene62Ene","Positive nodes with extranodal extension",7],["ene62Positive","Positive nodes",10],["ene62Cut","High-extension threshold percent",50]];
if(block("evidence","ene62","<h3>Extranodal extension checker — rogue cells broke the node wall</h3>"+
 '<p class="note">Teaching model: a lymph node is a police station. Extranodal extension means rogue cells have broken through the station wall into the surrounding street, so count how many positive stations show that breach.</p>'+
 fields(a62f)+'<p><button class="btn gold" id="ene62Run" type="button">Check node-wall breach</button> <button class="btn ghost" id="ene62Export" type="button">Export extension check</button></p><div id="ene62Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ene62Run").onclick=function(){
  var ene=num("#ene62Ene"),positive=num("#ene62Positive"),cut=num("#ene62Cut"),out=$("#ene62Out");
  if(![ene,positive,cut].every(isFinite)||positive<=0||ene<0||ene>positive||cut<=0||cut>100){out.textContent="Enter positive nodes above 0, extension nodes from 0 to no more than positive nodes, and threshold percent above 0 and at most 100.";lastA=null;return;}
  var pct=100*ene/positive;
  var verdict=pct>=cut?"EXTRANODAL WARNING: most positive stations show a breached wall in this model, so the audit boundary must widen beyond the node capsule into the surrounding neighbourhood.":"Extension share sits below the chosen high threshold in this model — a single breached station can still matter, and unsampled nodes stay unobserved.";
  lastA={kind:"extranodal-extension-check",at:new Date().toISOString(),extensionNodes:ene,positiveNodes:positive,extensionPercent:pct,thresholdPercent:cut,verdict:verdict,caveat:"Teaching extranodal-extension model, not clinical classification. Real assessment needs current guideline rules, tumour type, extension distance, sampling and pathologist review. Research model only, no medical advice."};
  out.textContent="Extension nodes "+ene.toFixed(0)+" of "+positive.toFixed(0)+" positive nodes ("+pct.toFixed(1)+"%), threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#ene62Export").onclick=function(){if(!lastA){$("#ene62Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-extranodal-extension-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Receptor recycling checker in Simulator */
var b62f=[["rec62Receptors","Surface receptors per rogue cell",100000],["rec62Occ","Occupancy percent",80],["rec62Recycle","Recycled share per round percent",50],["rec62Rounds","Extra recycling rounds",2],["rec62Need","Packets needed inside per cell",200000]];
if(block("simulator","rec62","<h3>Receptor recycling checker — the door that comes back</h3>"+
 '<p class="note">Synthetic model: each surface receptor is a door that can carry one packet inside, then may recycle back to the surface for another round. Recycling multiplies deliveries without needing more doors.</p>'+
 fields(b62f)+'<p><button class="btn gold" id="rec62Run" type="button">Check recycling deliveries</button> <button class="btn ghost" id="rec62Export" type="button">Export recycling check</button></p><div id="rec62Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#rec62Run").onclick=function(){
  var receptors=num("#rec62Receptors"),occ=num("#rec62Occ"),recycle=num("#rec62Recycle"),rounds=num("#rec62Rounds"),need=num("#rec62Need"),out=$("#rec62Out");
  if(![receptors,occ,recycle,rounds,need].every(isFinite)||receptors<=0||occ<0||occ>100||recycle<0||recycle>100||rounds<0||rounds>20||Math.floor(rounds)!==rounds||need<=0){out.textContent="Enter receptors above 0, occupancy and recycled share from 0 to 100, whole extra rounds from 0 to 20, and packets needed above 0.";lastB=null;return;}
  var r=recycle/100,factor=0;for(var i=0;i<=rounds;i++)factor+=Math.pow(r,i);
  var deliveries=receptors*(occ/100)*factor;
  var verdict=deliveries>=need?"Deliveries clear the needed bar in this synthetic recycling model — endosomal escape, lysosomal loss and sanctuary districts still need separate audits.":"RECYCLING WARNING: doors return too slowly in this model, so receptor count alone overstates how many packets actually get inside each rogue cell.";
  lastB={kind:"receptor-recycling-check",at:new Date().toISOString(),receptorsPerCell:receptors,occupancyPercent:occ,recycledPercent:recycle,extraRounds:rounds,deliveryFactor:factor,packetsDelivered:deliveries,packetsNeeded:need,verdict:verdict,caveat:"Synthetic receptor-recycling model. Real delivery needs receptor expression, internalisation and recycling rates, occupancy over time, endosomal escape and measured intracellular amounts. Research model only, no medical advice."};
  out.textContent="Packets delivered "+Math.round(deliveries).toLocaleString("en-US")+" of "+need.toLocaleString("en-US")+" needed per cell (delivery factor "+factor.toFixed(2)+"x). "+verdict;
 };
 $("#rec62Export").onclick=function(){if(!lastB){$("#rec62Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-receptor-recycling-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Olfactory reserve checker in Ageing */
var c62f=[["olf62Now","Current smell identification score",34],["olf62Floor","Low-score threshold",25],["olf62Loss","Score loss per year",0.3]];
if(block("ageing","olf62","<h3>Olfactory reserve checker — the nose as an early sensor</h3>"+
 '<p class="note">Teaching model, no dataset claimed: smell identification is a cheap sensor reading from the nervous system. Treat the gap above a low threshold as reserve, then ask how fast yearly loss spends it.</p>'+
 fields(c62f)+'<p><button class="btn gold" id="olf62Run" type="button">Check smell reserve</button> <button class="btn ghost" id="olf62Export" type="button">Export smell check</button></p><div id="olf62Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#olf62Run").onclick=function(){
  var now=num("#olf62Now"),floor=num("#olf62Floor"),loss=num("#olf62Loss"),out=$("#olf62Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current score above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, the smell sensor reaches the chosen low threshold within a planning horizon, so a cheap repeat sensor reading could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — infection, medicines and nasal disease can still move the reading suddenly.";
  lastC={kind:"olfactory-reserve-check",at:new Date().toISOString(),currentScore:now,thresholdScore:floor,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching olfactory-reserve model, no dataset claimed. Real smell assessment needs validated testing, nasal and infection history, medicines and health context. Research model only, no medical advice."};
  out.textContent="Smell score "+now.toFixed(1)+" to "+floor.toFixed(1)+" at "+loss.toFixed(2)+" points/year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#olf62Export").onclick=function(){if(!lastC){$("#olf62Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-olfactory-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
