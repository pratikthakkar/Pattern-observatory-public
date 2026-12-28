"use strict";
/* Loop 146: fetuin-A-albumin ratio, air-driven nebuliser delivery, shoulder abduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Fetuin-A-albumin checker in Evidence */
var a146f=[["fet146Val","Fetuin-A ng/mL",32],["fet146Alb","Albumin g/L",32]];
if(block("evidence","fet146","<h3>Fetuin-A-albumin ratio checker — calcification-guard signal over supply stores</h3>"+
 '<p class="note">Teaching model: fetuin-A (fetuin-A) is a calcification-guard signal; albumin is the supply store. Fetuin-A x10 over albumin is an arbitrary teaching scaling only, so a strong calcification-guard signal against thin stores raises the scaled ratio.</p>'+
 fields(a146f)+'<p><button class="btn gold" id="fet146Run" type="button">Check fetuin-A-albumin ratio</button> <button class="btn ghost" id="fet146Export" type="button">Export ratio check</button></p><div id="fet146Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#fet146Run").onclick=function(){
  var ua=num("#fet146Val"),alb=num("#fet146Alb"),out=$("#fet146Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter fetuin-A above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"FETUIN-A-ALBUMIN WARNING: the calcification-guard signal is strong against thin stores in this model, so calcification, metabolic state, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"fetuin-a-albumin-ratio-check",at:new Date().toISOString(),fetuinANgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching fetuin-A-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcification and metabolic context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Fetuin-A "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#fet146Export").onclick=function(){if(!lastA){$("#fet146Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fetuin-a-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Air-driven nebuliser delivery checker in Simulator */
var b146f=[["adn146Dose","Dose prepared mg",20],["adn146Ret","Retained share percent",60],["adn146Abs","Lung-deposited share percent",30],["adn146Need","Delivered dose needed mg",10]];
if(block("simulator","adn146","<h3>Air-driven nebuliser delivery checker — compressed air drives the mist</h3>"+
 '<p class="note">Synthetic model: compressed air drives mist through the circuit, so excess flow can carry it past the airway opening and only the retained share can deposit in the lungs. Retained and deposited shares multiply, so air flow rate, timing, humidification and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b146f)+'<p><button class="btn gold" id="adn146Run" type="button">Check air-driven nebuliser delivery</button> <button class="btn ghost" id="adn146Export" type="button">Export delivery check</button></p><div id="adn146Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#adn146Run").onclick=function(){
  var dose=num("#adn146Dose"),ret=num("#adn146Ret"),abs=num("#adn146Abs"),need=num("#adn146Need"),out=$("#adn146Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"AIR-DRIVEN-NEBULISER WARNING: too little cargo arrives in this model, so air flow rate, timing, humidification, particle size and deposition need audit before raising the dose.";
  lastB={kind:"air-driven-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic air-driven nebuliser delivery model. Real delivery depends on air flow rate, timing, humidification, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#adn146Export").onclick=function(){if(!lastB){$("#adn146Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-air-driven-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder abduction reserve checker in Ageing */
var c146f=[["sab146Now","Current shoulder abduction cm",40],["sab146Floor","Low threshold cm",15],["sab146Loss","Centimetres lost per year",0.83]];
if(block("ageing","sab146","<h3>Shoulder abduction reserve checker — arm lifting sideways measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder abduction centimetres above a low threshold are sideways arm-lift reserve; shoulder stiffness or pain usually shortens the lift first.</p>'+
 fields(c146f)+'<p><button class="btn gold" id="sab146Run" type="button">Check shoulder abduction reserve</button> <button class="btn ghost" id="sab146Export" type="button">Export shoulder abduction check</button></p><div id="sab146Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#sab146Run").onclick=function(){
  var now=num("#sab146Now"),wall=num("#sab146Floor"),loss=num("#sab146Loss"),out=$("#sab146Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder abduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder abduction reaches the chosen low threshold within a planning horizon, so shoulder, capsule and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-abduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder abduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder abduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#sab146Export").onclick=function(){if(!lastC){$("#sab146Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-abduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
