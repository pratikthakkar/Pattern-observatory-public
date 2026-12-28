"use strict";
/* Loop 163: lumisterol-albumin ratio, standing-wave nebuliser delivery, finger circumduction reserve. Local only. */
(function(){
function $(s){return document.querySelector(s);}
function dl(n,t){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=n;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
function block(host,id,html){var h=document.getElementById(host);if(!h||document.getElementById(id))return null;var d=document.createElement("div");d.id=id;d.className="expand-block";d.innerHTML=html;h.appendChild(d);return d;}
function num(id){return Number($(id).value);}
function fields(list){return list.map(function(f){return '<label for="'+f[0]+'">'+f[1]+'</label><input id="'+f[0]+'" type="number" step="any" value="'+f[2]+'">';}).join("");}
/* 1 Lumisterol-albumin checker in Evidence */
var a163f=[["lum163Val","Lumisterol ng/mL",32],["lum163Alb","Albumin g/L",32]];
if(block("evidence","lum163","<h3>Lumisterol-albumin ratio checker — sunlight photoproduct signal over supply stores</h3>"+
 '<p class="note">Teaching model: lumisterol is a sunlight photoproduct of previtamin D3 that does not convert to vitamin D, so prolonged sun exposure can raise it while storage stays thin; albumin is the supply store. Lumisterol x10 over albumin is an arbitrary teaching scaling only, so a strong photoproduct signal against thin stores raises the scaled ratio.</p>'+
 fields(a163f)+'<p><button class="btn gold" id="lum163Run" type="button">Check lumisterol-albumin ratio</button> <button class="btn ghost" id="lum163Export" type="button">Export ratio check</button></p><div id="lum163Out" aria-live="polite"></div>')){
 var lastA=null;
 $("#lum163Run").onclick=function(){
  var ua=num("#lum163Val"),alb=num("#lum163Alb"),out=$("#lum163Out");
  if(![ua,alb].every(isFinite)||ua<=0||alb<=0){out.textContent="Enter lumisterol above 0 and albumin above 0.";lastA=null;return;}
  var ratio=ua*10/alb;
  var verdict=ratio>=5?"LUMISTEROL-ALBUMIN WARNING: the photoproduct signal is strong against thin stores in this model, so sun-exposure timing, skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function and albumin drivers need audit together.":"Scaled ratio sits below the chosen threshold in this model — one snapshot can still miss a rising trend.";
  lastA={kind:"lumisterol-albumin-ratio-check",at:new Date().toISOString(),lumisterolNgMl:ua,albuminGL:alb,scaledRatio:ratio,verdict:verdict,caveat:"Teaching lumisterol-albumin scaled-ratio model with arbitrary x10 scaling, not clinical classification. Real assessment needs current guideline rules, sun-exposure timing and skin pigmentation, total 25-hydroxyvitamin D, binding protein, calcium, PTH, liver and kidney function, units, trend and clinician review. Research model only, no medical advice."};
  out.textContent="Lumisterol "+ua.toFixed(0)+" x10 over albumin "+alb.toFixed(0)+" gives scaled ratio "+ratio.toFixed(1)+". "+verdict;
 };
 $("#lum163Export").onclick=function(){if(!lastA){$("#lum163Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-lumisterol-albumin-ratio-check.json",JSON.stringify(lastA,null,2));};
}
/* 2 Standing-wave nebuliser delivery checker in Simulator */
var b163f=[["swn163Dose","Dose prepared mg",20],["swn163Ret","Retained share percent",60],["swn163Abs","Lung-deposited share percent",30],["swn163Need","Delivered dose needed mg",10]];
if(block("simulator","swn163","<h3>Standing-wave nebuliser delivery checker — standing waves trap droplets into mist</h3>"+
 '<p class="note">Synthetic model: an acoustic standing wave traps and atomises droplets into mist, so node drift, transducer heating and breathing pattern can waste mist before only the retained share deposits in the lungs. Retained and deposited shares multiply, so droplet size, timing and deposition all matter. Research model only — never a dosing guide.</p>'+
 fields(b163f)+'<p><button class="btn gold" id="swn163Run" type="button">Check standing-wave nebuliser delivery</button> <button class="btn ghost" id="swn163Export" type="button">Export delivery check</button></p><div id="swn163Out" aria-live="polite"></div>')){
 var lastB=null;
 $("#swn163Run").onclick=function(){
  var dose=num("#swn163Dose"),ret=num("#swn163Ret"),abs=num("#swn163Abs"),need=num("#swn163Need"),out=$("#swn163Out");
  if(![dose,ret,abs,need].every(isFinite)||dose<=0||ret<0||ret>100||abs<0||abs>100||need<=0){out.textContent="Enter dose and needed dose above 0, and shares from 0 to at most 100 percent.";lastB=null;return;}
  var kept=dose*ret/100*abs/100,doseNeeded=need*10000/(ret*abs);
  var verdict=kept>=need?"Cargo can reach the needed level in this model — node drift and airway narrowing can still change arrival.":"STANDING-WAVE-NEBULISER WARNING: too little cargo arrives in this model, so node position, transducer heating, droplet size and deposition need audit before raising the dose.";
  lastB={kind:"standing-wave-nebuliser-delivery-check",at:new Date().toISOString(),doseMg:dose,retainedPercent:ret,lungDepositedPercent:abs,deliveredMg:kept,neededMg:need,doseNeededMg:doseNeeded,verdict:verdict,caveat:"Synthetic standing-wave nebuliser delivery model. Real delivery depends on node position, transducer heating, droplet size, breathing pattern, deposition, airway state and patient state, and belongs only in governed clinical settings. Research model only, no medical advice."};
  out.textContent="Dose "+dose.toFixed(0)+" mg at "+ret.toFixed(0)+" percent retained and "+abs.toFixed(0)+" percent absorbed gives "+kept.toFixed(1)+" mg of "+need.toFixed(1)+" mg needed, dose needed "+doseNeeded.toFixed(1)+" mg. "+verdict;
 };
 $("#swn163Export").onclick=function(){if(!lastB){$("#swn163Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-standing-wave-nebuliser-delivery-check.json",JSON.stringify(lastB,null,2));};
}
/* 3 Finger circumduction reserve checker in Ageing */
var c163f=[["fci163Now","Current finger circumduction cm",40],["fci163Floor","Low threshold cm",15],["fci163Loss","Centimetres lost per year",0.83]];
if(block("ageing","fci163","<h3>Finger circumduction reserve checker — finger circling through its full arc measured at the finger</h3>"+
 '<p class="note">Teaching model, no dataset claimed: finger circumduction centimetres above a low threshold are finger-circling reserve; hand-muscle weakness or finger-joint stiffness usually shortens the movement first.</p>'+
 fields(c163f)+'<p><button class="btn gold" id="fci163Run" type="button">Check finger circumduction reserve</button> <button class="btn ghost" id="fci163Export" type="button">Export finger circumduction check</button></p><div id="fci163Out" aria-live="polite"></div>')){
 var lastC=null;
 $("#fci163Run").onclick=function(){
  var now=num("#fci163Now"),wall=num("#fci163Floor"),loss=num("#fci163Loss"),out=$("#fci163Out");
  if(![now,wall,loss].every(isFinite)||now<=0||wall>=now||loss<=0){out.textContent="Enter current finger circumduction cm above 0, a threshold below the current value, and yearly loss above 0.";lastC=null;return;}
  var years=(now-wall)/loss;
  var verdict=years<=35?"RESERVE WARNING: at this teaching loss rate, finger circumduction reaches the chosen low threshold within a planning horizon, so hand muscles, finger joint capsule and tendon drivers need audit early.":"Reserve lasts many decades at this teaching loss rate — injury can still spend finger-circling reserve separately.";
  lastC={kind:"finger-circumduction-reserve-check",at:new Date().toISOString(),currentCm:now,thresholdCm:wall,lossPerYear:loss,yearsToThreshold:years,verdict:verdict,caveat:"Teaching finger circumduction reserve model, no dataset claimed. Real assessment needs examination and functional testing. Research model only, no medical advice."};
  out.textContent="Finger circumduction "+now.toFixed(0)+" to "+wall.toFixed(0)+" at "+loss.toFixed(2)+" per year gives about "+years.toFixed(1)+" years. "+verdict;
 };
 $("#fci163Export").onclick=function(){if(!lastC){$("#fci163Out").textContent="Compute first, then export.";return;}dl("pattern-observatory-finger-circumduction-reserve-check.json",JSON.stringify(lastC,null,2));};
}
})();
