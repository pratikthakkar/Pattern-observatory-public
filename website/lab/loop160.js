"use strict";
/* Loop 160: cholecalciferol-albumin ratio, thermal inkjet nebuliser delivery, thumb adduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Cholecalciferol-albumin checker in Evidence */
var a160f=[["cho160Val","Cholecalciferol ng/mL",32],["cho160Alb","Albumin g/L",32]];
if(block("evidence","cho160","<h3>Cholecalciferol-albumin ratio checker — parent vitamin D3 signal over supply stores</h3>"+
 '<p class="note">Teaching model: cholecalciferol is the parent vitamin D3 form before liver conversion, so a recent dose or sun exposure can spike it while storage stays thin; albumin is the supply store. Cholecalciferol x10 over albumin is an arbitrary teaching scaling only, so a strong parent signal against thin stores raises the scaled ratio.</p>'+
 fields(a160f)+'<p><button class="btn gold" id="cho160Run" type="button">Check cholecalciferol-albumin ratio</button> <button class="btn ghost" id="cho160Export" type="button">Export ratio check</button></p><div id="cho160Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#cho160Run").onclick=function(){
  var ua=num("#cho160Val"),alb=num("#cho160Alb"),out=$("#cho160Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter cholecalciferol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"CHOLECALCIFEROL-ALBUMIN WARNING: the parent signal is strong against thin stores in this model, so dose timing, sun exposure, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"cholecalciferol-albumin-ratio-check",at:new Date().toISOString(),cholecalciferolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching cholecalciferol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, dose and sun-exposure timing, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Cholecalciferol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#cho160Export").onclick=function(){if(!lastA){$("#cho160Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-cholecalciferol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Thermal inkjet nebuliser delivery checker in Simulator */
var b160f=[["tij160Dose","Dose prepared mg",20],["tij160Ret","Retained share percent",60],["tij160Abs","Lung-deposited share percent",30],["tij160Need","Delivered dose needed mg",10]];
if(block("simulator","tij160","<h3>Thermal inkjet nebuliser delivery checker — heated nozzles eject droplets into mist</h3>"+
 '<p class="note">Synthetic model: thermal inkjet nozzles heat-eject liquid droplets, so nozzle clogging, heat sensitivity and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b160f)+'<p><button class="btn gold" id="tij160Run" type="button">Check thermal inkjet nebuliser delivery</button> <button class="btn ghost" id="tij160Export" type="button">Export delivery check</button></p><div id="tij160Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#tij160Run").onclick=function(){
  var dose=num("#tij160Dose"),ret=num("#tij160Ret"),abs=num("#tij160Abs"),need=num("#tij160Need"),out=$("#tij160Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — nozzle clogging and airway narrowing can still change arrival.":"THERMAL-INKJET-NEBULISER WARNING: too little cargo arrives in this model, so nozzle state, heat sensitivity, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"thermal-inkjet-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic thermal inkjet nebuliser delivery model. Real delivery depends on nozzle state, heat sensitivity, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#tij160Export").onclick=function(){if(!lastB){$("#tij160Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thermal-inkjet-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Thumb adduction reserve checker in Ageing */
var c160f=[["tad160Now","Current thumb adduction cm",40],["tad160Floor","Low threshold cm",15],["tad160Loss","Centimetres lost per year",0.83]];
if(block("ageing","tad160","<h3>Thumb adduction reserve checker — thumb closing toward the palm measured at the thumb joints</h3>"+
 '<p class="note">Teaching model, no dataset claimed: thumb adduction centimetres above a low threshold are thumb-closing reserve; adductor pollicis weakness or thumb-joint stiffness usually shortens the movement first.</p>'+
 fields(c160f)+'<p><button class="btn gold" id="tad160Run" type="button">Check thumb adduction reserve</button> <button class="btn ghost" id="tad160Export" type="button">Export thumb adduction check</button></p><div id="tad160Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#tad160Run").onclick=function(){
  var now=num("#tad160Now"),wall=num("#tad160Floor"),loss=num("#tad160Loss"),out=$("#tad160Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current thumb adduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, thumb adduction reaches the chosen low threshold within a planning horizon, so adductor pollicis muscles, thumb joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend thumb-closing reserve separately.";
  lastC={kind:"thumb-adduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching thumb adduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Thumb adduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#tad160Export").onclick=function(){if(!lastC){$("#tad160Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-thumb-adduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
