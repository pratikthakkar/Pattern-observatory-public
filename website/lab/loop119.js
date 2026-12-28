"use strict";
/* Loop 119: HbA1c-albumin ratio, metered-dose inhaler delivery, heel-to-toe walk reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 HbA1c-albumin checker in Evidence */
var a119f=[["hba119Val","HbA1c percent",8],["hba119Alb","Albumin g/L",32]];
if(block("evidence","hba119","<h3>HbA1c-albumin ratio checker — long-term sugar-tagged red cells over supply stores</h3>"+
 '<p class="note">Teaching model: HbA1c is the share of haemoglobin carrying sugar tags over the red-cell lifespan; albumin is the supply store. Heavy tagging against thin stores raises the scaled ratio (HbA1c percent times forty over albumin; scaling is arbitrary, for teaching only).</p>'+
 fields(a119f)+'<p><button class="btn gold" id="hba119Run" type="button">Check HbA1c-albumin ratio</button> <button class="btn ghost" id="hba119Export" type="button">Export ratio check</button></p><div id="hba119Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#hba119Run").onclick=function(){
  var ua=num("#hba119Val"),alb=num("#hba119Alb"),out=$("#hba119Out");
  if(![ua,alb].every(isFinite)||ua<0||alb<=0){out.textContent="Enter HbA1c at least 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*40/alb;
  var verdict=ratio>=5?"HBA1C-ALBUMIN WARNING: long-term sugar tagging is heavy against thin stores in this model, so glucose trend, red-cell lifespan, anaemia and albumin drivers need audit together.":"Ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"hba1c-albumin-ratio-check",at:new Date().toISOString(),hba1cPercent:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching HbA1c-albumin ratio model, not clinical classification. Real assessment needs current guideline rules, assay standardisation, red-cell confounders, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="HbA1c "+ua.toFixed(1)+" percent over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#hba119Export").onclick=function(){if(!lastA){$("#hba119Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-hba1c-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Metered-dose inhaler delivery checker in Simulator */
var b119f=[["mdi119Dose","Dose prepared mg",20],["mdi119Ret","Retained share percent",60],["mdi119Abs","Lung-deposited share percent",30],["mdi119Need","Delivered dose needed mg",10]];
if(block("simulator","mdi119","<h3>Metered-dose inhaler delivery checker — puffing measured cargo into the airways</h3>"+
 '<p class="note">Synthetic model: each puff must be actuated in time with inhalation, stay airborne past the throat and deposit in the lungs. Retained and deposited shares multiply, so both leaks matter. Research model only — never a dosing guide.</p>'+
 fields(b119f)+'<p><button class="btn gold" id="mdi119Run" type="button">Check metered-dose inhaler delivery</button> <button class="btn ghost" id="mdi119Export" type="button">Export delivery check</button></p><div id="mdi119Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#mdi119Run").onclick=function(){
  var dose=num("#mdi119Dose"),ret=num("#mdi119Ret"),abs=num("#mdi119Abs"),need=num("#mdi119Need"),out=$("#mdi119Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — coordination, breathing pattern and airway narrowing can still change arrival.":"METERED-DOSE-INHALER WARNING: too little cargo arrives in this model, so actuation timing, inhalation speed, spacer use and deposition need audit before raising the dose.";
  lastB={kind:"metered-dose-inhaler-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic metered-dose inhaler delivery model. Real delivery depends on actuation timing, inhalation speed, spacer use, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#mdi119Export").onclick=function(){if(!lastB){$("#mdi119Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-metered-dose-inhaler-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Heel-to-toe walk reserve checker in Ageing */
var c119f=[["tand119Now","Current heel-to-toe steps without a wobble",40],["tand119Floor","Low threshold steps",10],["tand119Loss","Heel-to-toe steps lost per year",1.0]];
if(block("ageing","tand119","<h3>Heel-to-toe walk reserve checker — walking a narrow line without wobbling</h3>"+
 '<p class="note">Teaching model, no dataset claimed: heel-to-toe steps above a low threshold are balance, ankle and inner-ear reserve; one wobble usually ends the run.</p>'+
 fields(c119f)+'<p><button class="btn gold" id="tand119Run" type="button">Check heel-to-toe walk reserve</button> <button class="btn ghost" id="tand119Export" type="button">Export heel-to-toe check</button></p><div id="tand119Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tand119Run").onclick=function(){
  var now=num("#tand119Now"),wall=num("#tand119Floor"),loss=num("#tand119Loss"),out=$("#tand119Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current heel-to-toe steps above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, heel-to-toe walking reaches the chosen low threshold within a planning horizon, so balance, ankle, vision and inner-ear drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend heel-to-toe reserve separately.";
  lastC={kind:"heel-to-toe-walk-reserve-check",at:new Date().toISOString(),currentHeelToToeSteps:now,thresholdHeelToToeSteps:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching heel-to-toe walk reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Heel-to-toe "+now.toFixed(0)+" to "+wall.toFixed(0)+" steps at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tand119Export").onclick=function(){if(!lastC){$("#tand119Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-heel-to-toe-walk-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
