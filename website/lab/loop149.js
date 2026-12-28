"use strict";
/* Loop 149: calcitriol-albumin ratio, battery-powered nebuliser delivery, shoulder horizontal abduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Calcitriol-albumin checker in Evidence */
var a149f=[["ctr149Val","Calcitriol pg/mL",32],["ctr149Alb","Albumin g/L",32]];
if(block("evidence","ctr149","<h3>Calcitriol-albumin ratio checker — active vitamin D signal over supply stores</h3>"+
 '<p class="note">Teaching model: Calcitriol is the active vitamin D calcium-raising signal; albumin is the supply store. Calcitriol x10 over albumin is an arbitrary teaching scaling only, so a strong calcitriol signal against thin stores raises the scaled ratio.</p>'+
 fields(a149f)+'<p><button class="btn gold" id="ctr149Run" type="button">Check calcitriol-albumin ratio</button> <button class="btn ghost" id="ctr149Export" type="button">Export ratio check</button></p><div id="ctr149Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#ctr149Run").onclick=function(){
  var ua=num("#ctr149Val"),alb=num("#ctr149Alb"),out=$("#ctr149Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter calcitriol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CALCITRIOL-ALBUMIN WARNING: the active vitamin D signal is strong against thin stores in this model, so calcium, phosphate, PTH, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"calcitriol-albumin-ratio-check",at:new Date().toISOString(),calcitriolPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching calcitriol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, calcium, phosphate, PTH, kidney and vitamin D context, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Calcitriol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#ctr149Export").onclick=function(){if(!lastA){$("#ctr149Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-calcitriol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Battery-powered nebuliser delivery checker in Simulator */
var b149f=[["bat149Dose","Dose prepared mg",20],["bat149Ret","Retained share percent",60],["bat149Abs","Lung-deposited share percent",30],["bat149Need","Delivered dose needed mg",10]];
if(block("simulator","bat149","<h3>Battery-powered nebuliser delivery checker — battery charge drives the mist</h3>"+
 '<p class="note">Synthetic model: battery charge drives the mist, so charge level, voltage sag and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so battery, charge level, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b149f)+'<p><button class="btn gold" id="bat149Run" type="button">Check battery-powered nebuliser delivery</button> <button class="btn ghost" id="bat149Export" type="button">Export delivery check</button></p><div id="bat149Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#bat149Run").onclick=function(){
  var dose=num("#bat149Dose"),ret=num("#bat149Ret"),abs=num("#bat149Abs"),need=num("#bat149Need"),out=$("#bat149Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — circuit leak and airway narrowing can still change arrival.":"BATTERY-POWERED-NEBULISER WARNING: too little cargo arrives in this model, so battery, charge level, timing, particle size and deposition need audit before raising the dose.";
  lastB={kind:"battery-powered-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic battery-powered nebuliser delivery model. Real delivery depends on battery charge, voltage sag, timing, particle size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#bat149Export").onclick=function(){if(!lastB){$("#bat149Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-battery-powered-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Shoulder horizontal abduction reserve checker in Ageing */
var c149f=[["shb149Now","Current shoulder horizontal abduction cm",40],["shb149Floor","Low threshold cm",15],["shb149Loss","Centimetres lost per year",0.83]];
if(block("ageing","shb149","<h3>Shoulder horizontal abduction reserve checker — arm opening away from the chest measured at the shoulder</h3>"+
 '<p class="note">Teaching model, no dataset claimed: shoulder horizontal abduction centimetres above a low threshold are arm-opening reserve; posterior shoulder stiffness or pain usually shortens the movement first.</p>'+
 fields(c149f)+'<p><button class="btn gold" id="shb149Run" type="button">Check shoulder horizontal abduction reserve</button> <button class="btn ghost" id="shb149Export" type="button">Export shoulder horizontal abduction check</button></p><div id="shb149Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#shb149Run").onclick=function(){
  var now=num("#shb149Now"),wall=num("#shb149Floor"),loss=num("#shb149Loss"),out=$("#shb149Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current shoulder horizontal abduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, shoulder horizontal abduction reaches the chosen low threshold within a planning horizon, so posterior shoulder, capsule and scapular drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend shoulder reserve separately.";
  lastC={kind:"shoulder-horizontal-abduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching shoulder horizontal abduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Shoulder horizontal abduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#shb149Export").onclick=function(){if(!lastC){$("#shb149Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-shoulder-horizontal-abduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
