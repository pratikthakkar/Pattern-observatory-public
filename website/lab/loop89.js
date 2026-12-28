"use strict";
/* Loop 89: CALLY index, subdermal implant delivery, hip flexion reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 CALLY checker in Evidence */
var a89f=[["cal89Alb","Albumin g/L",32],["cal89Lym","Lymphocytes x10^9/L",1.2],["cal89Crp","CRP mg/L",25]];
if(block("evidence","cal89","<h3>CALLY index checker — stores and police over the fire alarm</h3>"+
 '<p class="note">Teaching model: albumin stores times lymphocyte police, divided by the CRP fire alarm. Thin stores, few police and a loud alarm pull the index down together.</p>'+
 fields(a89f)+'<p><button class="btn gold" id="cal89Run" type="button">Check CALLY index</button> <button class="btn ghost" id="cal89Export" type="button">Export CALLY check</button></p><div id="cal89Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#cal89Run").onclick=function(){
  var alb=num("#cal89Alb"),lym=num("#cal89Lym"),crp=num("#cal89Crp"),out=$("#cal89Out");
  if(![alb,lym,crp].every(isFinite)||alb<=0||lym<0||crp<=0){out.textContent="Enter albumin and CRP above 0, and lymphocytes at least 0.";lastA=null;return;}
  var idx=alb*lym/crp;
  var verdict=idx<3?"CALLY WARNING: stores and police are thin against a loud alarm in this model, so nutrition, immune reserve and inflammation drivers need audit together.":"Index sits at or above the chosen threshold in this model — one snapshot can still miss a falling trend.";
  lastA={kind:"cally-index-check",at:new Date().toISOString(),albuminGL:alb,lymphocytes:lym,crpMgL:crp,callyIndex:idx,verdict:verdict,caveat:"Teaching CALLY index model, not clinical classification. Real assessment needs current guideline rules, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Albumin "+alb.toFixed(0)+" times lymphocytes "+lym.toFixed(1)+" over CRP "+crp.toFixed(0)+" gives CALLY index "+idx.toFixed(2)+". "+verdict;
 };
 $("#cal89Export").onclick=function(){if(!lastA){$("#cal89Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cally-index-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Subdermal implant delivery checker in Simulator */
var b89f=[["imp89Rate","Release rate micrograms/day",50],["imp89Days","Days implanted",180],["imp89Abs","Absorbed share percent",80],["imp89Need","Delivered dose needed mg",10]];
if(block("simulator","imp89","<h3>Subdermal implant delivery checker — a tiny rod, months of drip</h3>"+
 '<p class="note">Synthetic model: a small rod under the skin leaks cargo for months. Daily rate, days implanted and absorbed share together decide arrival.</p>'+
 fields(b89f)+'<p><button class="btn gold" id="imp89Run" type="button">Check implant delivery</button> <button class="btn ghost" id="imp89Export" type="button">Export implant check</button></p><div id="imp89Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#imp89Run").onclick=function(){
  var rate=num("#imp89Rate"),days=num("#imp89Days"),abs=num("#imp89Abs"),need=num("#imp89Need"),out=$("#imp89Out");
  if(![rate,days,abs,need].every(isFinite)||rate<=0||days<=0||abs<0||abs>100||need<=0){out.textContent="Enter release rate, days and needed dose above 0, and absorbed share from 0 to at most 100 percent.";lastB=null;return;}
  var kept=rate*days*abs/100/1000,rateNeeded=need*1000*100/(days*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — encapsulation, migration and release decay can still change arrival.":"IMPLANT WARNING: the tiny rod delivers too little in this model, so release rate, duration and absorption need audit before enlarging the reservoir.";
  lastB={kind:"subdermal-implant-delivery-check",at:new Date().toISOString(),releaseMicrogramsPerDay:rate,days:days,absorbedPercent:abs,deliveredMg:kept,neededMg:need,releaseNeededMicrogramsPerDay:rateNeeded,verdict:verdict,caveat:"Synthetic subdermal implant delivery model. Real delivery depends on device, formulation, site and duration. Research model only, no medical advice."};
  out.textContent="Release "+rate.toFixed(0)+" micrograms/day for "+days.toFixed(0)+" days at "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(2)+" mg of "+need.toFixed(2)+" mg needed, release needed "+rateNeeded.toFixed(1)+" micrograms/day. "+verdict;
 };
 $("#imp89Export").onclick=function(){if(!lastB){$("#imp89Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-subdermal-implant-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Hip flexion reserve checker in Ageing */
var c89f=[["hip89Now","Current hip bend degrees",120],["hip89Floor","Low threshold degrees",90],["hip89Loss","Degrees lost per year",1]];
if(block("ageing","hip89","<h3>Hip flexion reserve checker — lifting the knee to the chest</h3>"+
 '<p class="note">Teaching model, no dataset claimed: degrees of hip bend above a low threshold are stair, chair and shoe-tying reserve.</p>'+
 fields(c89f)+'<p><button class="btn gold" id="hip89Run" type="button">Check hip reserve</button> <button class="btn ghost" id="hip89Export" type="button">Export hip check</button></p><div id="hip89Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#hip89Run").onclick=function(){
  var now=num("#hip89Now"),floor=num("#hip89Floor"),loss=num("#hip89Loss"),out=$("#hip89Out");
  if(![now,floor,loss].every(isFinite)||now<=0||floor>=now||loss<=0){out.textContent="Enter current degrees above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-floor)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, hip bend reaches the chosen low threshold within a planning horizon, so stiffness, strength and pain drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend hip bend separately.";
  lastC={kind:"hip-flexion-reserve-check",at:new Date().toISOString(),currentDegrees:now,thresholdDegrees:floor,lossPerYearDegrees:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching hip flexion reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Hip bend "+now.toFixed(0)+" to "+floor.toFixed(0)+" degrees at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#hip89Export").onclick=function(){if(!lastC){$("#hip89Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hip-flexion-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
