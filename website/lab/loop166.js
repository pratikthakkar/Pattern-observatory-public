"use strict";
/* Loop 166: lanosterol-albumin ratio, electrospray nebuliser delivery, ankle circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lanosterol-albumin checker in Evidence */
var a166f=[["lan166Val","Lanosterol ng/mL",32],["lan166Alb","Albumin g/L",32]];
if(block("evidence","lan166","<h3>Lanosterol-albumin ratio checker — cholesterol-synthesis precursor signal over supply stores</h3>"+
 '<p class="note">Teaching model: lanosterol is the first sterol built on the cholesterol-synthesis pathway, so a strong synthesis-precursor signal can sit beside thin storage when downstream conversion lags; albumin is the supply store. Lanosterol x10 over albumin is an arbitrary teaching scaling only, so a strong precursor signal against thin stores raises the scaled ratio.</p>'+
 fields(a166f)+'<p><button class="btn gold" id="lan166Run" type="button">Check lanosterol-albumin ratio</button> <button class="btn ghost" id="lan166Export" type="button">Export ratio check</button></p><div id="lan166Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lan166Run").onclick=function(){
  var ua=num("#lan166Val"),alb=num("#lan166Alb"),out=$("#lan166Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter lanosterol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"LANOSTEROL-ALBUMIN WARNING: the cholesterol-synthesis precursor signal is strong against thin stores in this model, so cholesterol synthesis rate, downstream sterol conversion, statin exposure, liver function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"lanosterol-albumin-ratio-check",at:new Date().toISOString(),lanosterolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching lanosterol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, cholesterol synthesis and downstream sterol conversion, medication exposure, liver function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Lanosterol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lan166Export").onclick=function(){if(!lastA){$("#lan166Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lanosterol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Electrospray nebuliser delivery checker in Simulator */
var b166f=[["esn166Dose","Dose prepared mg",20],["esn166Ret","Retained share percent",60],["esn166Abs","Lung-deposited share percent",30],["esn166Need","Delivered dose needed mg",10]];
if(block("simulator","esn166","<h3>Electrospray nebuliser delivery checker — a charged cone sprays droplets into mist</h3>"+
 '<p class="note">Synthetic model: a high-voltage cone sprays charged droplets into fine mist, so cone instability, charge loss and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b166f)+'<p><button class="btn gold" id="esn166Run" type="button">Check electrospray nebuliser delivery</button> <button class="btn ghost" id="esn166Export" type="button">Export delivery check</button></p><div id="esn166Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#esn166Run").onclick=function(){
  var dose=num("#esn166Dose"),ret=num("#esn166Ret"),abs=num("#esn166Abs"),need=num("#esn166Need"),out=$("#esn166Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — cone instability and airway narrowing can still change arrival.":"ELECTROSPRAY-NEBULISER WARNING: too little cargo arrives in this model, so cone stability, charge, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"electrospray-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic electrospray nebuliser delivery model. Real delivery depends on cone stability, charge, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#esn166Export").onclick=function(){if(!lastB){$("#esn166Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-electrospray-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Ankle circumduction reserve checker in Ageing */
var c166f=[["aci166Now","Current ankle circumduction cm",40],["aci166Floor","Low threshold cm",15],["aci166Loss","Centimetres lost per year",0.83]];
if(block("ageing","aci166","<h3>Ankle circumduction reserve checker — foot circling through its full arc measured at the ankle</h3>"+
 '<p class="note">Teaching model, no dataset claimed: ankle circumduction centimetres above a low threshold are foot-circling reserve; ankle-joint stiffness or calf weakness usually shortens the movement first.</p>'+
 fields(c166f)+'<p><button class="btn gold" id="aci166Run" type="button">Check ankle circumduction reserve</button> <button class="btn ghost" id="aci166Export" type="button">Export ankle circumduction check</button></p><div id="aci166Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#aci166Run").onclick=function(){
  var now=num("#aci166Now"),wall=num("#aci166Floor"),loss=num("#aci166Loss"),out=$("#aci166Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current ankle circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, ankle circumduction reaches the chosen low threshold within a planning horizon, so ankle joint capsule, calf strength and balance drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend foot-circling reserve separately.";
  lastC={kind:"ankle-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching ankle circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Ankle circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#aci166Export").onclick=function(){if(!lastC){$("#aci166Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-ankle-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
