"use strict";
/* Loop 70: MDSC share, hyperthermia thermal dose, mitochondrial reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 MDSC share checker in Evidence */
var a70f=[["mdsc70Mdsc","Myeloid-derived suppressor cells counted",120],["mdsc70Total","Total myeloid cells counted",200],["mdsc70Cut","High MDSC share threshold percent",40]];
if(block("evidence","mdsc70","<h3>MDSC checker — peacekeepers who silence the police</h3>"+
 '<p class="note">Teaching model: myeloid-derived suppressor cells (MDSCs) are immature peacekeeper crews the rogue district recruits to mute T-cell police. When suppressors dominate the myeloid crew, even a good badge may get no response.</p>'+
 fields(a70f)+'<p><button class="btn gold" id="mdsc70Run" type="button">Check suppressor share</button> <button class="btn ghost" id="mdsc70Export" type="button">Export MDSC check</button></p><div id="mdsc70Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#mdsc70Run").onclick=function(){
  var mdsc=num("#mdsc70Mdsc"),tot=num("#mdsc70Total"),cut=num("#mdsc70Cut"),out=$("#mdsc70Out");
  if(![mdsc,tot,cut].every(isFinite)||mdsc<0||tot<=0||mdsc>tot||cut<=0||cut>100){out.textContent="Enter MDSC count at least 0 and no more than total myeloid cells, total above 0, and a threshold percent above 0 and at most 100.";lastA=null;return;}
  var share=100*mdsc/tot;
  var verdict=share>=cut?"MDSC WARNING: suppressor crews dominate this myeloid sample in the model, so T-cell silence may reflect suppression, not absent badges.":"MDSC share sits below the chosen high threshold in this model — one sampled field still cannot rule out suppressor-rich districts elsewhere.";
  lastA={kind:"mdsc-share-check",at:new Date().toISOString(),mdscCount:mdsc,totalMyeloidCells:tot,mdscSharePercent:share,thresholdPercent:cut,verdict:verdict,caveat:"Teaching MDSC-share model, not clinical classification. Real assessment needs current guideline rules, validated markers, gating and pathologist review. Research model only, no medical advice."};
  out.textContent="MDSCs "+mdsc.toFixed(0)+" of "+tot.toFixed(0)+" myeloid cells: MDSC share "+share.toFixed(1)+"%, threshold "+cut.toFixed(1)+"%. "+verdict;
 };
 $("#mdsc70Export").onclick=function(){if(!lastA){$("#mdsc70Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mdsc-share-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Hyperthermia thermal-dose checker in Simulator */
var b70f=[["heat70Temp","Tumour temperature Celsius",41.5],["heat70Minutes","Minutes at temperature",60],["heat70Needed","Thermal dose needed CEM43 minutes",30]];
if(block("simulator","heat70","<h3>Hyperthermia checker — heating the district, counting real dose</h3>"+
 '<p class="note">Synthetic model: heat dose is not minutes alone. CEM43 converts time at temperature into equivalent minutes at 43C; each degree below 43 cuts the rate sharply, so a warm district may receive little real dose.</p>'+
 fields(b70f)+'<p><button class="btn gold" id="heat70Run" type="button">Check thermal dose</button> <button class="btn ghost" id="heat70Export" type="button">Export heat check</button></p><div id="heat70Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#heat70Run").onclick=function(){
  var temp=num("#heat70Temp"),mins=num("#heat70Minutes"),needed=num("#heat70Needed"),out=$("#heat70Out");
  if(![temp,mins,needed].every(isFinite)||temp<35||temp>48||mins<=0||needed<=0){out.textContent="Enter temperature from 35 to 48 Celsius, and minutes and needed dose above 0.";lastB=null;return;}
  var rate=Math.pow(temp<43?0.25:0.5,43-temp),dose=mins*rate,minsNeeded=needed/rate;
  var verdict=dose>=needed?"Thermal dose reaches the needed CEM43 in this synthetic model — temperature mapping, perfusion cooling and normal-tissue dose still need separate audit.":"HYPERTHERMIA WARNING: the district felt warm for an hour but accumulated little equivalent dose in this model, so minutes alone are a misleading success signal.";
  lastB={kind:"hyperthermia-thermal-dose-check",at:new Date().toISOString(),temperatureCelsius:temp,minutes:mins,cem43Minutes:dose,neededCem43Minutes:needed,minutesNeededAtTemperature:minsNeeded,verdict:verdict,caveat:"Synthetic CEM43 thermal-dose model. Real treatment needs measured temperature distribution, perfusion and safety data. Research model only, no medical advice."};
  out.textContent=mins.toFixed(0)+" minutes at "+temp.toFixed(1)+"C gives CEM43 "+dose.toFixed(1)+" minutes; "+minsNeeded.toFixed(0)+" minutes needed at this temperature for "+needed.toFixed(0)+". "+verdict;
 };
 $("#heat70Export").onclick=function(){if(!lastB){$("#heat70Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hyperthermia-thermal-dose-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Mitochondrial reserve checker in Ageing */
var c70f=[["mito70Now","Current energy capacity percent",100],["mito70Floor","Low energy threshold percent",60],["mito70Loss","Capacity loss per year points",1.33]];
if(block("ageing","mito70","<h3>Mitochondrial-reserve checker — power stations lose output</h3>"+
 '<p class="note">Teaching model, no dataset claimed: mitochondria are each city power station. Treat the gap above a low-output threshold as mitochondrial reserve.</p>'+
 fields(c70f)+'<p><button class="btn gold" id="mito70Run" type="button">Check mitochondrial reserve</button> <button class="btn ghost" id="mito70Export" type="button">Export mitochondrial check</button></p><div id="mito70Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#mito70Run").onclick=function(){
  var now=num("#mito70Now"),floor=num("#mito70Floor"),loss=num("#mito70Loss"),out=$("#mito70Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor<0||floor>=now||loss<=0){out.textContent="Enter a current energy capacity above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, power output reaches the chosen low threshold within a planning horizon, so energy checks could flag platform change early.":"Reserve lasts many decades at this teaching loss rate — illness and inactivity can still cut output separately.";
  lastC={kind:"mitochondrial-reserve-check",at:new Date().toISOString(),currentCapacityPercent:now,thresholdPercent:floor,lossPerYearPoints:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching mitochondrial-reserve model, no dataset claimed. Real assessment needs validated functional measures and clinical examination. Research model only, no medical advice."};
  out.textContent="Energy capacity "+now.toFixed(0)+" to "+floor.toFixed(0)+" percent at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#mito70Export").onclick=function(){if(!lastC){$("#mito70Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-mitochondrial-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
