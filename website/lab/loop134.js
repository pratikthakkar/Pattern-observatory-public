"use strict";
/* Loop 134: osteoprotegerin-albumin ratio, heated-humidifier nebuliser delivery, fingertip-to-floor reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Osteoprotegerin-albumin checker in Evidence */
var a134f=[["opg134Val","Osteoprotegerin pg/mL",32],["opg134Alb","Albumin g/L",32]];
if(block("evidence","opg134","<h3>Osteoprotegerin-albumin ratio checker — bone-decoy signal over supply stores</h3>"+
 '<p class="note">Teaching model: osteoprotegerin is a bone-decoy signal that blocks RANKL; albumin is the supply store. Osteoprotegerin x10 over albumin is an arbitrary teaching scaling only, so a strong bone-decoy signal against thin stores raises the scaled ratio.</p>'+
 fields(a134f)+'<p><button class="btn gold" id="opg134Run" type="button">Check Osteoprotegerin-albumin ratio</button> <button class="btn ghost" id="opg134Export" type="button">Export ratio check</button></p><div id="opg134Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#opg134Run").onclick=function(){
  var ua=num("#opg134Val"),alb=num("#opg134Alb"),out=$("#opg134Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter osteoprotegerin above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"OSTEOPROTEGERIN-ALBUMIN WARNING: the bone-decoy signal is strong against thin stores in this model, so RANKL balance, kidney function, assay method and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"osteoprotegerin-albumin-ratio-check",at:new Date().toISOString(),osteoprotegerinPgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching osteoprotegerin-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, assay standardisation, RANKL context, kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Osteoprotegerin "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#opg134Export").onclick=function(){if(!lastA){$("#opg134Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-osteoprotegerin-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Heated-humidifier nebuliser delivery checker in Simulator */
var b134f=[["hhn134Dose","Dose prepared mg",20],["hhn134Ret","Retained share percent",60],["hhn134Abs","Lung-deposited share percent",30],["hhn134Need","Delivered dose needed mg",10]];
if(block("simulator","hhn134","<h3>Heated-humidifier nebuliser delivery checker — mist travels through warm humidified gas before reaching the lungs</h3>"+
 '<p class="note">Synthetic model: mist travels through warm humidified gas before reaching the lungs, then cargo must deposit in the lungs. Retained and deposited shares multiply, so condensation rainout, tubing length, particle size and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b134f)+'<p><button class="btn gold" id="hhn134Run" type="button">Check heated-humidifier nebuliser delivery</button> <button class="btn ghost" id="hhn134Export" type="button">Export delivery check</button></p><div id="hhn134Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#hhn134Run").onclick=function(){
  var dose=num("#hhn134Dose"),ret=num("#hhn134Ret"),abs=num("#hhn134Abs"),need=num("#hhn134Need"),out=$("#hhn134Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — humidifier temperature, rainout and airway narrowing can still change arrival.":"HEATED-HUMIDIFIER-NEBULISER WARNING: too little cargo arrives in this model, so humidifier temperature, rainout, particle size, gas flow and deposition need audit before raising the dose.";
  lastB={kind:"heated-humidifier-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic heated-humidifier nebuliser delivery model. Real delivery depends on humidifier temperature, rainout, particle size, gas flow, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#hhn134Export").onclick=function(){if(!lastB){$("#hhn134Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-heated-humidifier-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Fingertip-to-floor reserve checker in Ageing */
var c134f=[["ff134Now","Current fingertip-to-floor cm",40],["ff134Floor","Low threshold cm",15],["ff134Loss","Centimetres lost per year",0.83]];
if(block("ageing","ff134","<h3>Fingertip-to-floor reserve checker — reaching toward the floor with straight knees</h3>"+
 '<p class="note">Teaching model, no dataset claimed: fingertip-to-floor centimetres above a low threshold are hip, trunk and shoulder reserve; stiffness or fear usually shortens the reach first.</p>'+
 fields(c134f)+'<p><button class="btn gold" id="ff134Run" type="button">Check fingertip-to-floor reserve</button> <button class="btn ghost" id="ff134Export" type="button">Export fingertip-to-floor check</button></p><div id="ff134Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#ff134Run").onclick=function(){
  var now=num("#ff134Now"),wall=num("#ff134Floor"),loss=num("#ff134Loss"),out=$("#ff134Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current fingertip-to-floor cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, fingertip-to-floor reaches the chosen low threshold within a planning horizon, so hamstring, hip and back drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend reach reserve separately.";
  lastC={kind:"fingertip-to-floor-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching fingertip-to-floor reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Fingertip-to-floor "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#ff134Export").onclick=function(){if(!lastC){$("#ff134Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-fingertip-to-floor-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
